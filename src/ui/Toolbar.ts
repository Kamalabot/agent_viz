/**
 * ============================================================================
 * MODULE: src/ui/Toolbar.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Renders the single 44px ultra-compact top Command & Transport HUD (`#top-hud`).
 * Unifies:
 *   - 5 Archetype Pills (`1 IDE` .. `5 Swarm`)
 *   - Ergonomic Transport Controls + Gate Approval + Step Scrubber
 *   - Main Workspace View Switcher (`Flow` | `🧪 Lab` | `⇄ Compare`)
 *   - Deep-Dive Modals (`⚙ Anatomy`, `🌐 Systems`, `⚡ Exec`, `🧩 Parts`, `? Tour`)
 * ============================================================================
 */

import { escapeHtml } from '../core/glossary';
import type { PlaybackSnapshot } from '../core/playbackFsm';
import type { ArchetypeId } from '../core/types';
import type { WorkspaceMode } from './GuidedTour';

export interface ToolbarCallbacks {
  onSelectArchetype: (id: ArchetypeId) => void;
  onSwitchMode: (mode: WorkspaceMode) => void;
  onPlayPause: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  onReset: () => void;
  onJumpEnd: () => void;
  onScrub: (index: number) => void;
  onCycleSpeed: () => void;
  onApproveGate: () => void;
  onOpenAnatomy: () => void;
  onOpenLibrary: () => void;
  onOpenSystems: () => void;
  onOpenExecFlows: () => void;
  onStartTour: () => void;
  onToggleTheme: () => void;
  onToggleInspector: () => void;
}

const ARCHETYPES: Array<{ id: ArchetypeId; label: string; hint: string }> = [
  { id: 'agentic-ide', label: '1 IDE', hint: 'Agentic IDE (Zed / Cline)' },
  { id: 'agent-coder', label: '2 Coder', hint: 'Agent Coder (OpenCode / OpenHands)' },
  { id: 'automation-app', label: '3 Auto', hint: 'Automation App (Activepieces / Trigger.dev)' },
  { id: 'hermes-harness', label: '4 Hermes', hint: 'Hermes Agent Harness Deep Dive' },
  { id: 'agent-swarm', label: '5 Swarm', hint: 'Multi-Agent Swarm Board' }
];

export class Toolbar {
  private container: HTMLElement;
  private callbacks: ToolbarCallbacks;
  private activeArchetype: ArchetypeId = 'agentic-ide';
  private activeMode: WorkspaceMode = 'flow';

  constructor(container: HTMLElement, callbacks: ToolbarCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
  }

  setActiveArchetype(id: ArchetypeId): void {
    this.activeArchetype = id;
  }

  setActiveMode(mode: WorkspaceMode): void {
    this.activeMode = mode;
  }

  render(snapshot: PlaybackSnapshot, theme: 'dark' | 'light', inspectorOpen: boolean): void {
    const { trace, stepIndex, status, speed, derived, errorMessage } = snapshot;
    const totalSteps = trace?.steps.length ?? 0;
    const displayStep = Math.max(0, stepIndex + 1);
    const isPlaying = status === 'PLAYING';
    const isGate = status === 'GATE_WAITING';

    const pct = totalSteps > 1 ? ((Math.max(0, stepIndex) / (totalSteps - 1)) * 100).toFixed(1) : '0';

    const ticksHtml = (trace?.steps ?? [])
      .map((s, idx) => {
        const left = totalSteps > 1 ? (idx / (totalSteps - 1)) * 100 : 0;
        const isCurrent = idx === stepIndex;
        const isGateTick = s.gate_status === 'WAIT_APPROVAL';
        return `<button class="scrub-tick ${isCurrent ? 'is-current' : ''} ${isGateTick ? 'is-gate' : ''}"
                  data-idx="${idx}" style="left:${left}%" type="button"
                  title="Step ${s.id}: ${escapeHtml(s.title)}${isGateTick ? ' [Approval Gate]' : ''}"></button>`;
      })
      .join('');

    const tokenSummary = derived
      ? `${(derived.totalTokens / 1000).toFixed(1)}k/${Math.round((trace?.context_limit_tokens ?? 0) / 1000)}k`
      : '0k';

    this.container.innerHTML = `
      <div class="hud-left">
        <span class="brand-mark" title="AgentViz 7-Layer Visualizer">◈ AgentViz</span>
        <div class="arch-pills" role="tablist" aria-label="Agent Archetypes">
          ${ARCHETYPES.map(
            (a) =>
              `<button class="arch-pill ${this.activeArchetype === a.id ? 'is-active' : ''}" data-arch="${a.id}" title="${a.hint}" type="button">${a.label}</button>`
          ).join('')}
        </div>
        <div class="arch-pills mode-pills" aria-label="Main Workspace View">
          <button class="arch-pill ${this.activeMode === 'flow' ? 'is-active' : ''}" data-mode="flow" title="7-Layer Flow + PixiJS Memory" type="button">Flow</button>
          <button class="arch-pill ${this.activeMode === 'lab' ? 'is-active' : ''}" data-mode="lab" title="Full-Stage Mechanism Lab (L)" type="button">🧪 Lab</button>
          <button class="arch-pill ${this.activeMode === 'compare' ? 'is-active' : ''}" data-mode="compare" title="Live Side-by-Side Architecture Compare (C)" type="button">⇄ Compare</button>
        </div>
      </div>

      <div class="hud-transport" aria-label="Playback Controls">
        <button class="tp-btn" data-cmd="reset" title="Reset to Step 1" type="button">|&lt;</button>
        <button class="tp-btn" data-cmd="back" title="Step Backward (Left Arrow)" type="button">&lt;</button>
        <button class="tp-btn tp-play ${isPlaying ? 'is-playing' : ''}" data-cmd="play" title="Play / Pause (Space)" type="button">
          ${isPlaying ? '❚❚' : '▶'}
        </button>
        <button class="tp-btn" data-cmd="next" title="Step Forward (Right Arrow)" type="button">&gt;</button>
        <button class="tp-btn" data-cmd="end" title="Jump to Last Step" type="button">&gt;|</button>

        <div class="scrubber-wrap" title="Click any step tick to scrub deterministically">
          <div class="scrubber-track">
            <div class="scrubber-fill" style="width:${pct}%"></div>
          </div>
          ${ticksHtml}
        </div>

        <button class="tp-speed" data-cmd="speed" title="Cycle Playback Speed" type="button">${speed}x</button>
        ${
          isGate
            ? `<button class="tp-approve" data-cmd="approve" title="Approve Security Gate (Enter)" type="button">✓ Approve</button>`
            : ''
        }
      </div>

      <div class="hud-right">
        <span class="hud-stat" title="Step and Active Context Tokens">${displayStep}/${totalSteps} · ${tokenSummary}</span>
        <button class="hud-util" data-action="anatomy" title="Harness 6-Part Anatomy" type="button">⚙ Anatomy</button>
        <button class="hud-util" data-action="systems" title="External Systems & Hardware Multi-Layer Atlas (S)" type="button">🌐 Systems</button>
        <button class="hud-util" data-action="exec" title="Function, Skill & Sandbox Call-Stack Visualizer (E)" type="button">⚡ Exec</button>
        <button class="hud-util" data-action="library" title="25 Standalone Visual Components & SVG Export (P)" type="button">🧩 Parts</button>
        <button class="hud-util" data-action="tour" title="Start Interactive Guided Tour" type="button">? Tour</button>
        <button class="hud-util" data-action="theme" title="Toggle Dark/Light Theme" type="button">${theme === 'dark' ? '☀' : '☾'}</button>
        <button class="hud-util ${inspectorOpen ? 'is-active' : ''}" data-action="inspector" title="Toggle Inspector Drawer (I)" type="button">Inspector</button>
      </div>
      ${errorMessage ? `<div class="hud-error-toast">${escapeHtml(errorMessage)}</div>` : ''}
    `;

    this.container.querySelectorAll('[data-arch]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const id = (e.currentTarget as HTMLElement).dataset.arch as ArchetypeId;
        this.callbacks.onSelectArchetype(id);
      });
    });

    this.container.querySelectorAll('[data-mode]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const mode = (e.currentTarget as HTMLElement).dataset.mode as WorkspaceMode;
        this.callbacks.onSwitchMode(mode);
      });
    });

    this.container.querySelector('[data-cmd="reset"]')?.addEventListener('click', this.callbacks.onReset);
    this.container.querySelector('[data-cmd="back"]')?.addEventListener('click', this.callbacks.onStepBack);
    this.container.querySelector('[data-cmd="play"]')?.addEventListener('click', this.callbacks.onPlayPause);
    this.container.querySelector('[data-cmd="next"]')?.addEventListener('click', this.callbacks.onStepForward);
    this.container.querySelector('[data-cmd="end"]')?.addEventListener('click', this.callbacks.onJumpEnd);
    this.container.querySelector('[data-cmd="speed"]')?.addEventListener('click', this.callbacks.onCycleSpeed);
    this.container.querySelector('[data-cmd="approve"]')?.addEventListener('click', this.callbacks.onApproveGate);

    this.container.querySelectorAll('.scrub-tick').forEach((tick) => {
      tick.addEventListener('click', (e) => {
        const idx = Number.parseInt((e.currentTarget as HTMLElement).dataset.idx ?? '0', 10);
        this.callbacks.onScrub(idx);
      });
    });

    this.container.querySelector('[data-action="anatomy"]')?.addEventListener('click', this.callbacks.onOpenAnatomy);
    this.container.querySelector('[data-action="systems"]')?.addEventListener('click', this.callbacks.onOpenSystems);
    this.container.querySelector('[data-action="exec"]')?.addEventListener('click', this.callbacks.onOpenExecFlows);
    this.container.querySelector('[data-action="library"]')?.addEventListener('click', this.callbacks.onOpenLibrary);
    this.container.querySelector('[data-action="tour"]')?.addEventListener('click', this.callbacks.onStartTour);
    this.container.querySelector('[data-action="theme"]')?.addEventListener('click', this.callbacks.onToggleTheme);
    this.container.querySelector('[data-action="inspector"]')?.addEventListener('click', this.callbacks.onToggleInspector);
  }
}
