/**
 * ============================================================================
 * MODULE: src/execution/ExecutionFlowModal.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Interactive **Call-Stack, Tool, Skill & Sandbox VM Execution Visualizer**
 * showing step-by-step function execution depth, timing flame-bars, input
 * args, and return envelopes across real subsystems.
 * ============================================================================
 */

import { animate } from 'animejs';
import { escapeHtml } from '../core/glossary';
import type { ExecutionFlowId, ExecutionFlowTrace } from './execModels';
import { mcpToolCallTraceFlow } from './mcpToolCallTrace';
import { sandboxExecTraceFlow } from './sandboxExecTrace';
import { skillExecutionTraceFlow } from './skillExecutionTrace';
import { toolCallLifecycleFlow } from './toolCallLifecycle';

export const EXECUTION_FLOWS: ExecutionFlowTrace[] = [
  toolCallLifecycleFlow,
  sandboxExecTraceFlow,
  skillExecutionTraceFlow,
  mcpToolCallTraceFlow
];

export const EXECUTION_FLOW_MAP: Record<ExecutionFlowId, ExecutionFlowTrace> = Object.fromEntries(
  EXECUTION_FLOWS.map((f) => [f.id, f])
) as Record<ExecutionFlowId, ExecutionFlowTrace>;

export class ExecutionFlowModal {
  private overlayEl: HTMLElement;
  private onOpenComponent: (compId: string) => void;
  private activeId: ExecutionFlowId = 'tool-patch';
  private activeFrameIdx = 0;

  constructor(overlayEl: HTMLElement, onOpenComponent: (compId: string) => void) {
    this.overlayEl = overlayEl;
    this.onOpenComponent = onOpenComponent;
  }

  open(flowId?: ExecutionFlowId): void {
    if (flowId && EXECUTION_FLOW_MAP[flowId]) {
      this.activeId = flowId;
    }
    this.activeFrameIdx = 0;
    this.render();
  }

  close(): void {
    this.overlayEl.innerHTML = '';
  }

  private render(): void {
    const flow = EXECUTION_FLOW_MAP[this.activeId];
    const selected = flow.frames[this.activeFrameIdx] ?? flow.frames[0];

    const pills = EXECUTION_FLOWS.map(
      (f) =>
        `<button class="ld-layer-pill ${f.id === flow.id ? 'is-active' : ''}" data-fid="${f.id}" style="--la:${f.accent}" type="button">${escapeHtml(f.title.split('->')[0].split('(')[0].trim())}</button>`
    ).join('');

    this.overlayEl.innerHTML = `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Function, Skill, and Sandbox Execution Visualizer">
        <div class="modal-card systems-modal">
          <div class="modal-header">
            <div>
              <div class="ld-pills-row">${pills}</div>
              <h2 style="margin-top:6px;color:${flow.accent}">${escapeHtml(flow.title)}</h2>
              <p class="modal-sub">${escapeHtml(flow.subtitle)}</p>
            </div>
            <div class="modal-actions">
              <button class="btn-primary exec-play-seq" type="button">▶ Step Execution Stack</button>
              <button class="btn-ghost exec-close" type="button">✕ Close</button>
            </div>
          </div>

          <div class="sys-grid">
            <div class="sys-stack-col">
              ${flow.frames
                .map(
                  (fr, idx) => `
                <button class="exec-frame-row ${idx === this.activeFrameIdx ? 'is-active' : ''}" data-fidx="${idx}" style="--fa:${fr.accent};margin-left:${fr.depth * 14}px" type="button">
                  <div class="exec-frame-head">
                    <span class="exec-fn">${escapeHtml(fr.fnName)}</span>
                    <span class="exec-ms">${fr.durationMs} ms</span>
                  </div>
                  <div class="exec-sub">${escapeHtml(fr.subsystem)} · ${escapeHtml(fr.purpose)}</div>
                </button>`
                )
                .join('')}
            </div>

            <div class="sys-detail-col">
              <div class="ld-info-badge" style="color:${selected.accent}">CALL DEPTH ${selected.depth} · ${escapeHtml(selected.subsystem)}</div>
              <h3 style="margin:4px 0 8px;font-family:var(--font-mono);font-size:12.5px">${escapeHtml(selected.fnName)}</h3>
              <p class="ld-purpose"><strong>Execution Action:</strong> ${escapeHtml(selected.purpose)}</p>
              <div class="ld-io-box">
                <div><strong>Arguments In:</strong> <code>${escapeHtml(selected.inputArgs)}</code></div>
                <div><strong>Return / Side Effect:</strong> <code>${escapeHtml(selected.returnVal)}</code></div>
                <div><strong>Timing:</strong> <code>${selected.durationMs} ms</code></div>
              </div>
              <button class="btn-primary exec-open-comp" data-cid="${flow.linkedComponentId}" type="button">🧩 Inspect Visual Component &amp; Export SVG</button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.overlayEl.querySelector('.exec-close')?.addEventListener('click', () => this.close());
    this.overlayEl.querySelector('.modal-backdrop')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this.close();
    });
    this.overlayEl.querySelectorAll('[data-fid]').forEach((b) => {
      b.addEventListener('click', (e) => {
        this.activeId = (e.currentTarget as HTMLElement).dataset.fid as ExecutionFlowId;
        this.activeFrameIdx = 0;
        this.render();
      });
    });
    this.overlayEl.querySelectorAll('.exec-frame-row').forEach((row) => {
      row.addEventListener('click', (e) => {
        this.activeFrameIdx = Number.parseInt((e.currentTarget as HTMLElement).dataset.fidx ?? '0', 10);
        this.render();
      });
    });
    this.overlayEl.querySelector('.exec-open-comp')?.addEventListener('click', (e) => {
      const cid = (e.currentTarget as HTMLElement).dataset.cid;
      if (cid) {
        this.close();
        this.onOpenComponent(cid);
      }
    });
    this.overlayEl.querySelector('.exec-play-seq')?.addEventListener('click', () => {
      flow.frames.forEach((_f, idx) => {
        window.setTimeout(() => {
          const rows = this.overlayEl.querySelectorAll('.exec-frame-row');
          if (rows.length === 0) return;
          rows.forEach((r, i) => r.classList.toggle('is-pulsing', i === idx));
          if (rows[idx]) animate(rows[idx], { translateX: [6, 0], duration: 240, ease: 'outCubic' });
        }, idx * 280);
      });
    });
  }
}
