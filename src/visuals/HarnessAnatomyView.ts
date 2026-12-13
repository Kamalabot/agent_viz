/**
 * ============================================================================
 * MODULE: src/visuals/HarnessAnatomyView.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Addresses the crucial architectural insight:
 *   "An LLM alone is stateless text-in -> text-out. The AGENT HARNESS is the
 *    enabler wrapping that stateless model with memory, tools, safety, OS I/O,
 *    and persistence."
 *
 * This interactive modal breaks the harness down into its **6 fundamental
 * engineering parts**, lets the learner inspect each part + launch its
 * Micro-Simulation, and features an **"Assemble Cohesive Loop"** animation
 * showing all 6 parts snapping around the LLM Core into one unified agent!
 * ============================================================================
 */

import { animate } from 'animejs';
import { escapeHtml } from '../core/glossary';
import type { HarnessPartId, MicroSimId } from '../core/types';

export interface HarnessPartSpec {
  id: HarnessPartId;
  title: string;
  problemSolved: string;
  howItInterfacesWithLLM: string;
  microSim?: MicroSimId;
  accent: string;
}

export const HARNESS_PARTS: HarnessPartSpec[] = [
  {
    id: 'PROMPT_ASSEMBLER',
    title: '1. Prompt & Rules Assembler',
    problemSolved: 'Raw LLMs have zero project awareness across turns.',
    howItInterfacesWithLLM: 'Pins AGENTS.md / MEMORY.md + tool schemas at byte 0 for KV Cache hits, then appends active files & user prompt.',
    microSim: 'KV_CACHE',
    accent: '#818cf8'
  },
  {
    id: 'TOOL_DECODER',
    title: '2. Tool Schema & SSE Decoder',
    problemSolved: 'LLMs only emit tokens—they cannot touch files or APIs.',
    howItInterfacesWithLLM: 'Parses SSE deltas until stop_reason=tool_use, validates JSON arguments, and feeds tool_result back as next turn.',
    microSim: 'MCP_JSONRPC',
    accent: '#c084fc'
  },
  {
    id: 'POLICY_GATE',
    title: '3. Permission & Policy Gate',
    problemSolved: 'Probabilistic models can propose destructive shell/file mutations.',
    howItInterfacesWithLLM: 'Intercepts every tool_use call before OS execution: auto-allows reads/sandboxes or pauses in GATE_WAITING for human review.',
    accent: '#fb7185'
  },
  {
    id: 'OS_SANDBOX_BRIDGE',
    title: '4. OS, ConPTY & Sandbox Bridge',
    problemSolved: 'Bridges abstract JSON tool calls to real OS pipes, worktrees, & containers.',
    howItInterfacesWithLLM: 'Spawns ConPTY shells, Docker/MicroVMs, MCP stdio processes, and injects OS Keychain secrets strictly outside model prompts.',
    microSim: 'CONPTY_SANDBOX',
    accent: '#f59e0b'
  },
  {
    id: 'CONTEXT_COMPACTOR',
    title: '5. Context Budgeter & Compactor',
    problemSolved: 'Verbose stdout & multi-file reads rapidly overflow token limits.',
    howItInterfacesWithLLM: 'Monitors utilization (~80% ceiling), evicts stale raw turns, and asks the LLM to summarize them cleanly.',
    microSim: 'COMPACTION',
    accent: '#facc15'
  },
  {
    id: 'PERSISTENT_STORE',
    title: '6. Persistent State & Trajectory Store',
    problemSolved: 'Stateless sessions forget everything once a process exits.',
    howItInterfacesWithLLM: 'Commits transcripts to SQLite FTS5, durable Postgres/Redis queues, Git checkpoints, skills, and ShareGPT/OTel logs.',
    microSim: 'HERMES_MEMORY_SKILL',
    accent: '#60a5fa'
  }
];

export class HarnessAnatomyView {
  private overlayEl: HTMLElement;
  private onLaunchSim: (simId: MicroSimId) => void;
  private assembled = false;

  constructor(overlayEl: HTMLElement, onLaunchSim: (simId: MicroSimId) => void) {
    this.overlayEl = overlayEl;
    this.onLaunchSim = onLaunchSim;
  }

  open(focusPart?: HarnessPartId): void {
    this.assembled = false;
    this.overlayEl.innerHTML = `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Agent Harness Anatomy">
        <div class="modal-card anatomy-modal">
          <div class="modal-header">
            <div>
              <h2>Harness Anatomy: How 6 Subsystems Turn a Stateless LLM into an Agent</h2>
              <p class="modal-sub">Click any subsystem to inspect its boundary, or assemble all 6 parts around the LLM Core.</p>
            </div>
            <div class="modal-actions">
              <button class="btn-primary assemble-btn" type="button">⚡ Assemble Cohesive Loop</button>
              <button class="btn-ghost close-modal-btn" type="button">✕ Close</button>
            </div>
          </div>

          <div class="anatomy-stage">
            <div class="anatomy-llm-core">
              <div class="llm-core-title">Stateless LLM Core</div>
              <div class="llm-core-sub">Text + Schemas In → SSE Tokens / tool_use Out</div>
            </div>
            <div class="anatomy-parts-grid">
              ${HARNESS_PARTS.map(
                (p) => `
                <div class="anatomy-part ${focusPart === p.id ? 'is-focused' : ''}" data-part="${p.id}" style="--part-accent:${p.accent}">
                  <div class="part-title">${escapeHtml(p.title)}</div>
                  <div class="part-prob"><strong>Problem:</strong> ${escapeHtml(p.problemSolved)}</div>
                  <div class="part-how"><strong>Interface:</strong> ${escapeHtml(p.howItInterfacesWithLLM)}</div>
                  ${
                    p.microSim
                      ? `<button class="part-sim-btn" data-sim="${p.microSim}" type="button">▶ Watch ${escapeHtml(p.microSim.replace(/_/g, ' '))}</button>`
                      : ''
                  }
                </div>`
              ).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    this.overlayEl.querySelector('.close-modal-btn')?.addEventListener('click', () => this.close());
    this.overlayEl.querySelector('.modal-backdrop')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this.close();
    });

    this.overlayEl.querySelectorAll('.part-sim-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const simId = (e.currentTarget as HTMLElement).dataset.sim as MicroSimId;
        this.close();
        this.onLaunchSim(simId);
      });
    });

    const assembleBtn = this.overlayEl.querySelector('.assemble-btn') as HTMLButtonElement;
    assembleBtn.addEventListener('click', () => {
      this.assembled = !this.assembled;
      const parts = this.overlayEl.querySelectorAll('.anatomy-part');
      const core = this.overlayEl.querySelector('.anatomy-llm-core');
      const stage = this.overlayEl.querySelector('.anatomy-stage');
      stage?.classList.toggle('is-assembled', this.assembled);
      assembleBtn.textContent = this.assembled ? '↺ Disassemble Parts' : '⚡ Assemble Cohesive Loop';

      animate(parts, {
        scale: this.assembled ? [0.95, 1.02, 1] : [1.02, 0.98, 1],
        duration: 520,
        ease: 'outBack'
      });
      if (core) {
        animate(core, {
          scale: this.assembled ? [1, 1.08, 1.03] : [1.03, 1],
          duration: 520,
          ease: 'outCubic'
        });
      }
    });
  }

  close(): void {
    this.overlayEl.innerHTML = '';
  }
}
