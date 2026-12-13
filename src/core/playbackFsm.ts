/**
 * ============================================================================
 * MODULE: src/core/playbackFsm.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Explicit Finite State Machine (FSM) governing trace playback, scrubbing,
 * speed multipliers, and security permission gates (`WAIT_APPROVAL`).
 *
 * STATE GRAPH:
 *
 *      reset / loadTrace
 *   ┌─────────────────────┐
 *   ▼                     │
 * [IDLE] ──play──► [PLAYING] ──step has WAIT_APPROVAL──► [GATE_WAITING]
 *   ▲                 │  ▲                                     │
 *   │           pause │  └────────── approveGate() ────────────┘
 *   │                 ▼
 *   └──scrub────── [PAUSED] ◄──scrubFinish── [SCRUBBING]
 *
 * WHY AN FSM INSTEAD OF BOOLEAN FLAGS (`isPlaying`, `isPaused`, `isWaiting`)?
 * Boolean combinations allow impossible states (`isPlaying && isWaitingForGate`).
 * An explicit FSM guarantees single-state validity, centralizes `onEnter`/`onExit`
 * timer cleanup, and logs deterministic `[AgentViz:FSM]` transitions.
 * ============================================================================
 */

import { computeStateAtStep } from './stateReducer';
import type { AgentTrace, DerivedVizState, PlaybackStatus } from './types';

export interface PlaybackSnapshot {
  status: PlaybackStatus;
  trace: AgentTrace | null;
  stepIndex: number;
  speed: 0.5 | 1 | 2;
  derived: DerivedVizState | null;
  errorMessage: string | null;
  /** Gates explicitly approved by the user during this run (by step index). */
  approvedSteps: Set<number>;
}

export type PlaybackListener = (snapshot: PlaybackSnapshot) => void;

/**
 * URL parameters supported for external tutors / shareable deep links.
 * Example: `?trace=hermes-harness&step=6&tour=1&concept=KV_CACHE`
 */
export interface DeepLinkParams {
  trace?: string;
  step?: number;
  tour?: boolean;
  concept?: string;
}

/**
 * Parses URL query parameters safely for deep-linked Guided Tours and tutorials.
 */
export function parseDeepLinkParams(search: string = window.location.search): DeepLinkParams {
  const params = new URLSearchParams(search);
  const rawStep = params.get('step');
  const parsedStep = rawStep !== null ? Number.parseInt(rawStep, 10) : undefined;
  return {
    trace: params.get('trace') ?? undefined,
    step: Number.isFinite(parsedStep) ? parsedStep : undefined,
    tour: params.get('tour') === '1' || params.get('tour') === 'true',
    concept: params.get('concept') ?? undefined
  };
}

/**
 * Finite State Machine controller coordinating step transitions and autoplay.
 */
export class PlaybackFSM {
  private status: PlaybackStatus = 'IDLE';
  private trace: AgentTrace | null = null;
  private stepIndex = -1;
  private speed: 0.5 | 1 | 2 = 1;
  private errorMessage: string | null = null;
  private approvedSteps = new Set<number>();
  private autoplayHandle: number | null = null;
  private listeners = new Set<PlaybackListener>();

  /** Subscribes a UI or canvas renderer to state updates. Returns unsubscribe fn. */
  subscribe(listener: PlaybackListener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => this.listeners.delete(listener);
  }

  /** Returns an immutable snapshot of current FSM & derived visualization state. */
  getSnapshot(): PlaybackSnapshot {
    return {
      status: this.status,
      trace: this.trace,
      stepIndex: this.stepIndex,
      speed: this.speed,
      derived: this.trace ? computeStateAtStep(this.trace, this.stepIndex) : null,
      errorMessage: this.errorMessage,
      approvedSteps: new Set(this.approvedSteps)
    };
  }

  /** Loads a validated trace and resets to `initialStep` (default `0`). */
  loadTrace(trace: AgentTrace, initialStep = 0): void {
    this.clearAutoplayTimer();
    this.trace = trace;
    this.approvedSteps.clear();
    this.errorMessage = null;
    const clamped = Math.max(-1, Math.min(initialStep, trace.steps.length - 1));
    this.stepIndex = clamped;
    this.transitionTo(clamped >= 0 ? 'PAUSED' : 'IDLE', `Loaded "${trace.id}" at step ${clamped + 1}`);
  }

  /** Transitions to `ERROR` state without destroying the UI shell. */
  reportError(message: string): void {
    this.clearAutoplayTimer();
    this.errorMessage = message;
    this.transitionTo('ERROR', message);
  }

  /** Starts or resumes autoplay; if paused at a gate, requires approval first. */
  play(): void {
    if (!this.trace) return;
    if (this.status === 'GATE_WAITING') {
      console.info('[AgentViz:FSM] Cannot autoplay past unapproved gate; awaiting user approval.');
      return;
    }
    // If already at the final step, rewind cleanly to step 0 before replaying.
    if (this.stepIndex >= this.trace.steps.length - 1) {
      this.stepIndex = 0;
    } else if (this.stepIndex < 0) {
      this.stepIndex = 0;
    }
    this.transitionTo('PLAYING', `Play from step ${this.stepIndex + 1}`);
    this.scheduleNextTick();
  }

  /** Pauses autoplay cleanly. */
  pause(): void {
    this.clearAutoplayTimer();
    if (this.status === 'PLAYING') {
      this.transitionTo('PAUSED', 'Paused by user');
    }
  }

  /** Toggles between `PLAYING` and `PAUSED` (or approves gate if waiting). */
  togglePlayPause(): void {
    if (this.status === 'PLAYING') {
      this.pause();
    } else if (this.status === 'GATE_WAITING') {
      this.approveGate();
    } else {
      this.play();
    }
  }

  /** Advances exactly one step; enforces `GATE_WAITING` if the landing step is gated. */
  stepForward(): void {
    if (!this.trace) return;
    this.clearAutoplayTimer();
    if (this.status === 'GATE_WAITING') {
      this.approveGate();
      return;
    }
    if (this.stepIndex < this.trace.steps.length - 1) {
      this.stepIndex += 1;
      const step = this.trace.steps[this.stepIndex];
      const gated = step.gate_status === 'WAIT_APPROVAL' && !this.approvedSteps.has(this.stepIndex);
      this.transitionTo(gated ? 'GATE_WAITING' : 'PAUSED', `Step forward -> ${this.stepIndex + 1}`);
    }
  }

  /** Steps backward deterministically without touching timers. */
  stepBackward(): void {
    if (!this.trace) return;
    this.clearAutoplayTimer();
    if (this.stepIndex > 0) {
      this.stepIndex -= 1;
      this.transitionTo('PAUSED', `Step backward -> ${this.stepIndex + 1}`);
    } else {
      this.stepIndex = 0;
      this.transitionTo('PAUSED', 'At start step');
    }
  }

  /** Jumps directly to any step index (used by the interactive scrubber & tour links). */
  scrubTo(targetIndex: number): void {
    if (!this.trace) return;
    this.clearAutoplayTimer();
    this.transitionTo('SCRUBBING', `Scrubbing -> ${targetIndex + 1}`);
    this.stepIndex = Math.max(0, Math.min(targetIndex, this.trace.steps.length - 1));
    const step = this.trace.steps[this.stepIndex];
    const gated = step.gate_status === 'WAIT_APPROVAL' && !this.approvedSteps.has(this.stepIndex);
    this.transitionTo(gated ? 'GATE_WAITING' : 'PAUSED', `Scrubbed to step ${this.stepIndex + 1}`);
  }

  /** Grants human approval on the current `WAIT_APPROVAL` gate and advances. */
  approveGate(): void {
    if (!this.trace) return;
    this.approvedSteps.add(this.stepIndex);
    console.info(`[AgentViz:FSM] Security gate approved at step ${this.stepIndex + 1}.`);
    if (this.stepIndex < this.trace.steps.length - 1) {
      this.stepIndex += 1;
      this.transitionTo('PLAYING', `Gate approved -> advancing to step ${this.stepIndex + 1}`);
      this.scheduleNextTick();
    } else {
      this.transitionTo('PAUSED', 'Gate approved at final step');
    }
  }

  /** Cycles playback speed (`0.5x` -> `1x` -> `2x` -> `0.5x`). */
  cycleSpeed(): void {
    const order: Array<0.5 | 1 | 2> = [0.5, 1, 2];
    const next = order[(order.indexOf(this.speed) + 1) % order.length];
    this.speed = next;
    console.info(`[AgentViz:FSM] Speed set to ${this.speed}x`);
    this.emit();
    if (this.status === 'PLAYING') {
      this.clearAutoplayTimer();
      this.scheduleNextTick();
    }
  }

  /** Resets cleanly to step 0 in `PAUSED` state. */
  reset(): void {
    if (!this.trace) return;
    this.clearAutoplayTimer();
    this.approvedSteps.clear();
    this.stepIndex = 0;
    this.transitionTo('PAUSED', 'Reset to step 1');
  }

  /**
   * Central transition hook (`onExit` old state -> `onEnter` new state).
   * Guarantees every state change logs cleanly and notifies all subscribers.
   */
  private transitionTo(next: PlaybackStatus, reason: string): void {
    const prev = this.status;
    this.status = next;
    if (prev !== next) {
      console.info(`[AgentViz:FSM] ${prev} -> ${next} (${reason})`);
    }
    this.emit();
  }

  /** Schedules the next deterministic autoplay step based on `this.speed`. */
  private scheduleNextTick(): void {
    this.clearAutoplayTimer();
    if (!this.trace || this.status !== 'PLAYING') return;

    const current = this.trace.steps[this.stepIndex];
    if (current?.gate_status === 'WAIT_APPROVAL' && !this.approvedSteps.has(this.stepIndex)) {
      this.transitionTo('GATE_WAITING', `Paused at permission gate (step ${this.stepIndex + 1})`);
      return;
    }

    if (this.stepIndex >= this.trace.steps.length - 1) {
      this.transitionTo('PAUSED', 'Reached end of trace');
      return;
    }

    const baseDelayMs = 2100;
    const delay = Math.round(baseDelayMs / this.speed);
    this.autoplayHandle = window.setTimeout(() => {
      if (!this.trace || this.status !== 'PLAYING') return;
      this.stepIndex += 1;
      const landed = this.trace.steps[this.stepIndex];
      if (landed?.gate_status === 'WAIT_APPROVAL' && !this.approvedSteps.has(this.stepIndex)) {
        this.transitionTo('GATE_WAITING', `Arrived at permission gate (step ${this.stepIndex + 1})`);
        return;
      }
      this.emit();
      this.scheduleNextTick();
    }, delay);
  }

  private clearAutoplayTimer(): void {
    if (this.autoplayHandle !== null) {
      window.clearTimeout(this.autoplayHandle);
      this.autoplayHandle = null;
    }
  }

  private emit(): void {
    const snap = this.getSnapshot();
    for (const listener of this.listeners) {
      listener(snap);
    }
  }
}
