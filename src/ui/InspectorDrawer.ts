/**
 * ============================================================================
 * MODULE: src/ui/InspectorDrawer.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Renders the slim collapsible bottom Inspector (`#inspector-drawer`).
 * Because Mechanism Lab now owns the spacious Main Workspace (`MainLabView`),
 * the Inspector focuses cleanly on 6 rich engineering inspection tabs:
 *   1. `Payload`               -> Wire payload + OS/Backend callouts
 *   2. `OS & Backend`          -> Cumulative syscalls & DB/OTel logs
 *   3. `Tokens & Cache`        -> Per-owner context breakdown & cache stats
 *   4. `Arch Narrative`        -> Visual System Thesis, Trade-Offs & Alternatives
 *   5. `Code Walkthrough`      -> Visual 4-node Runtime Call Chain + Code Snippet
 *   6. `Trace JSON`            -> Visual Schema Health Bar + Active-Step/Full Editor
 * ============================================================================
 */

import { annotateConceptsInHtml, escapeHtml } from '../core/glossary';
import type { PlaybackSnapshot } from '../core/playbackFsm';
import type { AgentTrace, MicroSimId } from '../core/types';
import { validateAgentTrace } from '../core/validator';
import { ARCHETYPE_NARRATIVES } from '../narratives/architectureNarratives';

export type InspectorTab = 'payload' | 'os' | 'tokens' | 'narrative' | 'code' | 'json';

export interface InspectorCallbacks {
  onApplyCustomTrace: (trace: AgentTrace, rawJson: string) => void;
  onResetPreset: () => void;
  onToggleOpen: () => void;
  onOpenMainLab: (simId: MicroSimId) => void;
  onOpenCompare: () => void;
}

interface CodeWalkthroughSpec {
  stageIdx: number;
  file: string;
  fn: string;
  purpose: string;
  snippet: string;
}

const CODE_WALKTHROUGH: Record<string, CodeWalkthroughSpec> = {
  computeStateAtStep: {
    stageIdx: 1,
    file: 'src/core/stateReducer.ts',
    fn: 'computeStateAtStep(trace, stepIndex)',
    purpose: 'Replays steps[0..stepIndex] into isolated context maps so forward/backward scrubbing never drifts.',
    snippet: [
      'const owners = new Map<string, MutableOwnerContext>();',
      'for (let i = 0; i <= clamped; i++) {',
      '  for (const mut of trace.steps[i].memory_mutations ?? []) {',
      '    applyMutation(owners, inFlight, skills, mut, i);',
      '  }',
      '}'
    ].join('\n')
  },
  packetAnimator: {
    stageIdx: 2,
    file: 'src/swimlane/packetAnimator.ts',
    fn: 'PacketAnimator.flyPacket() + busRouter',
    purpose: 'Samples routed Top/Bottom/Gutter Bezier curves in Anime.js v4 and pulses target Processor stages.',
    snippet: [
      'const route = computeInterLayerRoute(fromPorts, toPorts, topBusY, botBusY);',
      'tl.add(proxy, {',
      '  progress: 1, duration: 740 / speed,',
      '  onUpdate: () => setOrbAt(pathEl.getPointAtLength(proxy.progress * len))',
      '});'
    ].join('\n')
  },
  'PlaybackFSM.approveGate': {
    stageIdx: 0,
    file: 'src/core/playbackFsm.ts',
    fn: 'PlaybackFSM.approveGate()',
    purpose: 'Pauses deterministic autoplay at WAIT_APPROVAL gates until explicit human confirmation arrives.',
    snippet: [
      'approveGate(): void {',
      '  this.approvedSteps.add(this.stepIndex);',
      '  this.stepIndex += 1;',
      '  this.transitionTo("PLAYING", "Gate approved");',
      '}'
    ].join('\n')
  }
};

export class InspectorDrawer {
  private container: HTMLElement;
  private callbacks: InspectorCallbacks;
  private open = false;
  private activeTab: InspectorTab = 'payload';
  private activeSimId: MicroSimId = 'KV_CACHE';
  private jsonViewScope: 'full' | 'step' = 'full';
  private lastSnapshot: PlaybackSnapshot | null = null;
  private jsonDraftError: string | null = null;

  constructor(container: HTMLElement, callbacks: InspectorCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
  }

  isOpen(): boolean {
    return this.open;
  }

  setOpen(next: boolean): void {
    this.open = next;
    this.container.classList.toggle('collapsed', !next);
    this.container.classList.toggle('expanded', next);
    if (this.lastSnapshot) {
      this.render(this.lastSnapshot);
    }
  }

  render(snapshot: PlaybackSnapshot): void {
    this.lastSnapshot = snapshot;
    const { trace, derived } = snapshot;
    const step = derived?.currentStep ?? null;

    if (step?.micro_sim) {
      this.activeSimId = step.micro_sim;
    }

    const osChip = step?.os_event ? step.os_event.slice(0, 46) : 'No OS syscall this hop';
    const beChip = step?.backend_effect ? step.backend_effect.slice(0, 46) : 'No backend write this hop';
    const latChip = step?.latency_ms !== undefined ? `${step.latency_ms} ms` : '—';

    const stripHtml = `
      <div class="insp-strip">
        <button class="insp-toggle-btn" type="button" title="Expand/Collapse Inspector (I)">
          ${this.open ? '▼ Inspector' : '▲ Inspector'}
        </button>
        <div class="insp-strip-metrics">
          <span><b>Packet:</b> ${step ? escapeHtml(step.packet_type) : 'IDLE'}</span>
          <span class="sep">|</span>
          <span><b>OS:</b> ${escapeHtml(osChip)}</span>
          <span class="sep">|</span>
          <span><b>Backend:</b> ${escapeHtml(beChip)}</span>
          <span class="sep">|</span>
          <span><b>Hop:</b> ${latChip} (Total ${derived?.totalLatencyMs ?? 0} ms)</span>
        </div>
        <button class="insp-lab-quick" type="button">🧪 Open Mechanism Lab</button>
      </div>
    `;

    if (!this.open) {
      this.container.innerHTML = stripHtml;
      this.wireStripEvents();
      return;
    }

    const tabs: Array<{ id: InspectorTab; label: string }> = [
      { id: 'payload', label: 'Payload' },
      { id: 'os', label: `OS & Backend (${(derived?.osLog.length ?? 0) + (derived?.backendLog.length ?? 0)})` },
      { id: 'tokens', label: 'Tokens & Cache' },
      { id: 'narrative', label: 'Arch Alternatives & Thesis' },
      { id: 'code', label: 'Code Walkthrough' },
      { id: 'json', label: 'Trace JSON' }
    ];

    this.container.innerHTML = `
      ${stripHtml}
      <div class="insp-tabs">
        ${tabs
          .map(
            (t) =>
              `<button class="insp-tab ${this.activeTab === t.id ? 'is-active' : ''}" data-tab="${t.id}" type="button">${escapeHtml(t.label)}</button>`
          )
          .join('')}
      </div>
      <div class="insp-body">${this.renderTabBody(trace, snapshot)}</div>
    `;

    this.wireStripEvents();
    this.wireTabEvents(trace);
  }

  private renderTabBody(trace: AgentTrace | null, snapshot: PlaybackSnapshot): string {
    const derived = snapshot.derived;
    const step = derived?.currentStep ?? null;

    switch (this.activeTab) {
      case 'payload': {
        const payloadStr = step?.payload_preview
          ? JSON.stringify(step.payload_preview, null, 2)
          : '// No structured wire payload on this step.';
        return `
          <div class="insp-split-2">
            <div>
              <div class="insp-label">Wire Payload Preview (${step ? escapeHtml(step.protocol) : '—'})</div>
              <pre class="insp-pre"><code>${escapeHtml(payloadStr)}</code></pre>
            </div>
            <div>
              <div class="insp-label">Step Context &amp; Hover Concepts</div>
              <div class="insp-prose">${step ? annotateConceptsInHtml(step.detail) : 'Select or step through a trace.'}</div>
              ${
                step?.os_event
                  ? `<div class="insp-callout os"><strong>OS Event:</strong> ${annotateConceptsInHtml(step.os_event)}</div>`
                  : ''
              }
              ${
                step?.backend_effect
                  ? `<div class="insp-callout be"><strong>Backend Write:</strong> ${annotateConceptsInHtml(step.backend_effect)}</div>`
                  : ''
              }
            </div>
          </div>
        `;
      }

      case 'os': {
        const osItems = (derived?.osLog ?? [])
          .slice()
          .reverse()
          .map((o) => `<li><span class="log-step">S${o.stepId}</span> ${annotateConceptsInHtml(o.event)}</li>`)
          .join('');
        const beItems = (derived?.backendLog ?? [])
          .slice()
          .reverse()
          .map((b) => `<li><span class="log-step">S${b.stepId}</span> ${annotateConceptsInHtml(b.effect)}</li>`)
          .join('');
        return `
          <div class="insp-split-2">
            <div>
              <div class="insp-label">Cumulative OS &amp; Kernel Events</div>
              <ul class="insp-log-list">${osItems || '<li class="muted">No OS events recorded yet.</li>'}</ul>
            </div>
            <div>
              <div class="insp-label">Cumulative Backend DB / Git / OTel Writes</div>
              <ul class="insp-log-list">${beItems || '<li class="muted">No backend persistence events recorded yet.</li>'}</ul>
            </div>
          </div>
        `;
      }

      case 'tokens': {
        const ctxRows = (derived?.contexts ?? [])
          .map(
            (c) => `
            <div class="tok-card">
              <div><strong>${escapeHtml(c.roleLabel)}</strong> (${c.merged ? 'Merged' : 'Active'})</div>
              <div>Active: <b>${c.totalTokens.toLocaleString()}</b> tok · Cached: <b>${c.cachedTokens.toLocaleString()}</b> tok · Utilization: <b>${c.utilizationPct}%</b></div>
            </div>`
          )
          .join('');
        return `
          <div class="insp-split-2">
            <div>
              <div class="insp-label">Per-Owner Context Windows</div>
              ${ctxRows}
            </div>
            <div>
              <div class="insp-label">Summary Metrics</div>
              <div class="tok-card">
                <div>Compactions Triggered: <b>${derived?.compactionCount ?? 0}</b></div>
                <div>In-Flight Tool Calls: <b>${derived?.inFlightCalls.length ?? 0}</b></div>
                <div>Self-Authored Skills: <b>${derived?.authoredSkills.join(', ') || 'None'}</b></div>
                <div>Cumulative Latency: <b>${derived?.totalLatencyMs ?? 0} ms</b></div>
              </div>
            </div>
          </div>
        `;
      }

      case 'narrative': {
        const nar = trace ? ARCHETYPE_NARRATIVES[trace.archetype] : null;
        if (!nar || !trace) return '<div class="muted">No trace loaded.</div>';
        return `
          <div class="vis-narrative-wrap">
            <div class="vis-arch-banner">
              <div>
                <span class="vis-pill-tag">${escapeHtml(trace.archetype.toUpperCase())}</span>
                <strong>${escapeHtml(nar.headline)}</strong>
              </div>
              <button class="btn-primary nar-compare-btn" type="button">⇄ Compare Side-by-Side</button>
            </div>
            <div class="insp-split-2">
              <div class="vis-card-panel">
                <div class="insp-label">Architectural Thesis &amp; Data Movements</div>
                <p class="vis-thesis">${escapeHtml(nar.realityThesis)}</p>
                <div class="vis-flow-list">
                  ${nar.keyDataMovements
                    .map((k, i) => `<div class="vis-flow-item"><span class="vis-idx">${i + 1}</span><div>${annotateConceptsInHtml(k)}</div></div>`)
                    .join('')}
                </div>
              </div>
              <div class="vis-card-panel">
                <div class="insp-label">Hardware, OS &amp; Trade-Off Guarantees</div>
                <div class="vis-flow-list">
                  ${nar.hardwareAndOsNotes
                    .map((h) => `<div class="vis-flow-item"><span class="vis-idx os">⚙</span><div>${annotateConceptsInHtml(h)}</div></div>`)
                    .join('')}
                </div>
                <div class="insp-callout be" style="margin-top:8px">
                  <strong>OSS Reference:</strong> ${escapeHtml(trace.oss_reference)}
                </div>
              </div>
            </div>
          </div>
        `;
      }

      case 'code': {
        const key = step?.code_focus && CODE_WALKTHROUGH[step.code_focus] ? step.code_focus : 'computeStateAtStep';
        const info = CODE_WALKTHROUGH[key];
        const nodes = ['1. PlaybackFSM', '2. computeStateAtStep()', '3. Swimlane + Anime.js', '4. PixiJS Memory + Ingress'];
        return `
          <div class="vis-code-wrap">
            <div class="vis-pipeline-chain">
              ${nodes
                .map(
                  (n, idx) =>
                    `<span class="vis-chain-node ${idx === info.stageIdx ? 'is-active' : ''}">${escapeHtml(n)}</span>${idx < 3 ? '<span class="rail-link">➔</span>' : ''}`
                )
                .join('')}
            </div>
            <div class="insp-split-2" style="margin-top:8px">
              <div class="vis-card-panel">
                <div class="insp-label">${escapeHtml(info.file)} · ${escapeHtml(info.fn)}</div>
                <p class="vis-thesis">${escapeHtml(info.purpose)}</p>
                <pre class="insp-pre code-hl"><code>${escapeHtml(info.snippet)}</code></pre>
              </div>
              <div class="vis-card-panel">
                <div class="insp-label">Live State Transformation (Step ${step?.id ?? 0})</div>
                <pre class="insp-pre"><code>${escapeHtml(
                  JSON.stringify(
                    {
                      fsm_status: snapshot.status,
                      active_tokens: derived?.totalTokens ?? 0,
                      cached_tokens: derived?.cachedTokens ?? 0,
                      mutations_applied: step?.memory_mutations ?? []
                    },
                    null,
                    2
                  )
                )}</code></pre>
              </div>
            </div>
          </div>
        `;
      }

      case 'json': {
        const displayObj = this.jsonViewScope === 'step' && step ? step : trace;
        const jsonVal = displayObj ? JSON.stringify(displayObj, null, 2) : '';
        return `
          <div class="json-editor-wrap">
            <div class="json-visual-bar">
              <span class="schema-ok-pill">✓ Schema v2.0 Valid</span>
              <span class="schema-stat">${trace?.nodes.length ?? 0} Nodes · ${trace?.edges.length ?? 0} Edges · ${trace?.steps.length ?? 0} Steps</span>
              <div class="json-scope-pills">
                <button class="sim-select-pill ${this.jsonViewScope === 'full' ? 'is-active' : ''}" data-jscope="full" type="button">Editable Full Trace</button>
                <button class="sim-select-pill ${this.jsonViewScope === 'step' ? 'is-active' : ''}" data-jscope="step" type="button">Inspect Current Step #${step?.id ?? 1}</button>
              </div>
            </div>
            <div class="json-toolbar">
              <button class="btn-primary json-apply" type="button" ${this.jsonViewScope === 'step' ? 'disabled title="Switch to Full Trace to save"' : ''}>Apply &amp; Save to localStorage</button>
              <button class="btn-ghost json-reset" type="button">↺ Reset Built-In Preset</button>
              <label class="btn-ghost json-upload-lbl">📂 Load .json<input type="file" accept=".json" class="json-file-input" hidden /></label>
              <button class="btn-ghost json-export" type="button">⬇ Export JSON</button>
              ${this.jsonDraftError ? `<span class="json-err">${escapeHtml(this.jsonDraftError)}</span>` : ''}
            </div>
            <textarea class="json-textarea" spellcheck="false" ${this.jsonViewScope === 'step' ? 'readonly' : ''}>${escapeHtml(jsonVal)}</textarea>
          </div>
        `;
      }
    }
  }

  private wireStripEvents(): void {
    this.container.querySelector('.insp-toggle-btn')?.addEventListener('click', this.callbacks.onToggleOpen);
    this.container.querySelector('.insp-lab-quick')?.addEventListener('click', () => {
      this.callbacks.onOpenMainLab(this.activeSimId);
    });
  }

  private wireTabEvents(trace: AgentTrace | null): void {
    this.container.querySelectorAll('.insp-tab').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        this.activeTab = (e.currentTarget as HTMLElement).dataset.tab as InspectorTab;
        if (this.lastSnapshot) this.render(this.lastSnapshot);
      });
    });

    this.container.querySelector('.nar-compare-btn')?.addEventListener('click', this.callbacks.onOpenCompare);

    if (this.activeTab === 'json') {
      this.container.querySelectorAll('[data-jscope]').forEach((b) => {
        b.addEventListener('click', (e) => {
          this.jsonViewScope = (e.currentTarget as HTMLElement).dataset.jscope as 'full' | 'step';
          if (this.lastSnapshot) this.render(this.lastSnapshot);
        });
      });

      const textarea = this.container.querySelector('.json-textarea') as HTMLTextAreaElement | null;
      this.container.querySelector('.json-apply')?.addEventListener('click', () => {
        if (!textarea || this.jsonViewScope !== 'full') return;
        this.applyRawJson(textarea.value);
      });
      this.container.querySelector('.json-reset')?.addEventListener('click', () => {
        this.jsonDraftError = null;
        this.callbacks.onResetPreset();
      });
      this.container.querySelector('.json-export')?.addEventListener('click', () => {
        if (!trace) return;
        const blob = new Blob([JSON.stringify(trace, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${trace.id}.json`;
        a.click();
        URL.revokeObjectURL(url);
      });
      this.container.querySelector('.json-file-input')?.addEventListener('change', (e) => {
        const file = (e.currentTarget as HTMLInputElement).files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            this.jsonViewScope = 'full';
            this.applyRawJson(reader.result);
          }
        };
        reader.readAsText(file);
      });
    }
  }

  private applyRawJson(raw: string): void {
    try {
      const parsed = JSON.parse(raw);
      const res = validateAgentTrace(parsed);
      if (!res.valid || !res.trace) {
        this.jsonDraftError = res.errors[0] ?? 'Schema validation failed.';
        if (this.lastSnapshot) this.render(this.lastSnapshot);
        return;
      }
      this.jsonDraftError = null;
      this.callbacks.onApplyCustomTrace(res.trace, raw);
    } catch (err) {
      this.jsonDraftError = err instanceof Error ? err.message : 'Invalid JSON syntax.';
      if (this.lastSnapshot) this.render(this.lastSnapshot);
    }
  }
}
