/**
 * ============================================================================
 * MODULE: src/ui/ComparePanel.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Interactive **Side-by-Side Live Architecture Comparator** mounted directly
 * inside the main workspace (`#main-compare-pane`) so users can:
 *   1. Pick any two architectures (**System A** vs **System B**) from the 5
 *      deep-dive traces (`agentic-ide`, `agent-coder`, `automation-app`,
 *      `hermes-harness`, `agent-swarm`).
 *   2. Scrub both real JSON execution traces simultaneously (`0% -> 100%`)
 *      and watch live **Token Budget**, **KV Cache Reuse**, **7-Layer Activity
 *      Heatmaps**, **OS/Security Gates**, and **Step Actions** update in sync!
 *   3. Launch either architecture straight into the full Flow+Memory view.
 * ============================================================================
 */

import { annotateConceptsInHtml, escapeHtml } from '../core/glossary';
import { computeStateAtStep } from '../core/stateReducer';
import { PACKET_COLORS, SYSTEM_LAYERS, type AgentTrace, type ArchetypeId, type SystemLayer } from '../core/types';
import { validateAgentTrace } from '../core/validator';
import { ARCHETYPE_NARRATIVES } from '../narratives/architectureNarratives';

const PRESET_PATHS: Record<ArchetypeId, string> = {
  'agentic-ide': './traces/agentic-ide.json',
  'agent-coder': './traces/agent-coder.json',
  'automation-app': './traces/automation-app.json',
  'hermes-harness': './traces/hermes-harness.json',
  'agent-swarm': './traces/agent-swarm.json'
};

const LABELS: Record<ArchetypeId, string> = {
  'agentic-ide': '1. Agentic IDE (Zed / Cline)',
  'agent-coder': '2. Agent Coder (OpenCode / OpenHands)',
  'automation-app': '3. Automation App (Activepieces / Trigger.dev)',
  'hermes-harness': '4. Hermes Agent Harness (NousResearch)',
  'agent-swarm': '5. Multi-Agent Swarm (LangGraph / CrewAI)'
};

export class ComparePanel {
  private container: HTMLElement;
  private onJumpArchetype: (id: ArchetypeId, stepIdx: number) => void;
  private onBackToFlow: () => void;

  private systemA: ArchetypeId = 'agentic-ide';
  private systemB: ArchetypeId = 'hermes-harness';
  private progressPct = 40;
  private traceCache = new Map<ArchetypeId, AgentTrace>();

  constructor(
    container: HTMLElement,
    onJumpArchetype: (id: ArchetypeId, stepIdx: number) => void,
    onBackToFlow: () => void
  ) {
    this.container = container;
    this.onJumpArchetype = onJumpArchetype;
    this.onBackToFlow = onBackToFlow;
  }

  async open(activeArchetype: ArchetypeId): Promise<void> {
    this.systemA = activeArchetype;
    this.systemB = activeArchetype === 'hermes-harness' ? 'agent-swarm' : 'hermes-harness';
    await Promise.all([this.ensureLoaded(this.systemA), this.ensureLoaded(this.systemB)]);
    this.render();
  }

  private async ensureLoaded(id: ArchetypeId): Promise<AgentTrace | null> {
    if (this.traceCache.has(id)) return this.traceCache.get(id)!;
    try {
      const resp = await fetch(PRESET_PATHS[id]);
      const json = await resp.json();
      const val = validateAgentTrace(json);
      if (val.valid && val.trace) {
        this.traceCache.set(id, val.trace);
        return val.trace;
      }
    } catch {
      return null;
    }
    return null;
  }

  private computeLayerHits(trace: AgentTrace, upToIdx: number): Set<SystemLayer> {
    const hitLayers = new Set<SystemLayer>();
    for (let i = 0; i <= upToIdx && i < trace.steps.length; i++) {
      const s = trace.steps[i];
      const fn = trace.nodes.find((n) => n.id === s.from_node);
      const tn = trace.nodes.find((n) => n.id === s.to_node);
      if (fn) hitLayers.add(fn.layer);
      if (tn) hitLayers.add(tn.layer);
    }
    return hitLayers;
  }

  private renderColumn(id: ArchetypeId, slot: 'A' | 'B'): string {
    const trace = this.traceCache.get(id);
    if (!trace) return `<div class="cmp-col"><div class="muted">Loading ${escapeHtml(id)}...</div></div>`;

    const stepIdx = Math.min(
      trace.steps.length - 1,
      Math.max(0, Math.round((this.progressPct / 100) * (trace.steps.length - 1)))
    );
    const derived = computeStateAtStep(trace, stepIdx);
    const step = derived.currentStep!;
    const hitLayers = this.computeLayerHits(trace, stepIdx);
    const nar = ARCHETYPE_NARRATIVES[id];
    const cachePct = derived.totalTokens > 0 ? Math.round((derived.cachedTokens / derived.totalTokens) * 100) : 0;
    const pCol = PACKET_COLORS[step.packet_type];

    const options = (Object.keys(LABELS) as ArchetypeId[])
      .map((aid) => `<option value="${aid}" ${aid === id ? 'selected' : ''}>${escapeHtml(LABELS[aid])}</option>`)
      .join('');

    const layerHeatmap = SYSTEM_LAYERS.map((l) => {
      const isCurrent =
        trace.nodes.find((n) => n.id === step.from_node)?.layer === l.id ||
        trace.nodes.find((n) => n.id === step.to_node)?.layer === l.id;
      const visited = hitLayers.has(l.id);
      return `<div class="cmp-heat-cell ${isCurrent ? 'is-hot' : visited ? 'is-warm' : ''}" style="--la:${l.accentColor}" title="${escapeHtml(l.title)}">${escapeHtml(l.shortLabel.split(' ')[0])}</div>`;
    }).join('');

    return `
      <div class="cmp-col">
        <div class="cmp-col-head">
          <span class="cmp-badge">SYSTEM ${slot}</span>
          <select class="cmp-select" data-slot="${slot}" aria-label="Select System ${slot}">${options}</select>
          <button class="btn-primary cmp-launch" data-arch="${id}" data-step="${stepIdx}" type="button">Open in Flow →</button>
        </div>

        <div class="cmp-thesis">${escapeHtml(nar.headline)}</div>

        <div class="cmp-metrics-grid">
          <div class="cmp-metric">
            <span>Context Used</span>
            <strong>${derived.totalTokens.toLocaleString()} tok (${derived.utilizationPct}%)</strong>
            <div class="cmp-bar"><div style="width:${Math.min(100, derived.utilizationPct)}%;background:#818cf8"></div></div>
          </div>
          <div class="cmp-metric">
            <span>KV Cache Reuse</span>
            <strong>${derived.cachedTokens.toLocaleString()} tok (${cachePct}%)</strong>
            <div class="cmp-bar"><div style="width:${cachePct}%;background:#34d399"></div></div>
          </div>
          <div class="cmp-metric">
            <span>Contexts / Latency</span>
            <strong>${derived.contexts.length} card(s) · ${derived.totalLatencyMs} ms</strong>
          </div>
        </div>

        <div class="insp-label" style="margin-top:8px">7-Layer Engagement Up to Step ${stepIdx + 1}/${trace.steps.length}</div>
        <div class="cmp-heat-row">${layerHeatmap}</div>

        <div class="cmp-step-card" style="border-left:3px solid ${pCol}">
          <div class="cmp-step-meta">
            <span class="step-pill" style="background:${pCol}22;color:${pCol};border-color:${pCol}66">STEP ${step.id}/${trace.steps.length} · ${escapeHtml(step.packet_type)}</span>
            <span class="step-proto">${escapeHtml(step.protocol)}</span>
          </div>
          <div class="cmp-step-title">${escapeHtml(step.title)}</div>
          <div class="cmp-step-detail">${annotateConceptsInHtml(step.detail)}</div>
          ${step.os_event ? `<div class="insp-callout os"><b>OS:</b> ${annotateConceptsInHtml(step.os_event)}</div>` : ''}
          ${step.backend_effect ? `<div class="insp-callout be"><b>Backend:</b> ${annotateConceptsInHtml(step.backend_effect)}</div>` : ''}
        </div>
      </div>
    `;
  }

  render(): void {
    this.container.innerHTML = `
      <div class="cmp-main-shell">
        <div class="cmp-top-bar">
          <div>
            <strong style="font-size:14px;color:var(--accent)">⇄ Live Dual-Architecture Comparator</strong>
            <span class="modal-sub" style="margin-left:8px">Scrub both architectures side-by-side to compare triggers, OS boundaries, KV cache, and persistence.</span>
          </div>
          <div class="cmp-scrub-control">
            <label for="cmp-range">Timeline Sync (${this.progressPct}%)</label>
            <input id="cmp-range" type="range" min="0" max="100" step="5" value="${this.progressPct}" />
            <button class="btn-ghost cmp-back-btn" type="button">← Back to Flow &amp; Memory</button>
          </div>
        </div>

        <div class="cmp-dual-grid">
          ${this.renderColumn(this.systemA, 'A')}
          ${this.renderColumn(this.systemB, 'B')}
        </div>
      </div>
    `;

    this.container.querySelector('.cmp-back-btn')?.addEventListener('click', this.onBackToFlow);

    this.container.querySelector('#cmp-range')?.addEventListener('input', (e) => {
      this.progressPct = Number.parseInt((e.currentTarget as HTMLInputElement).value, 10);
      this.render();
    });

    this.container.querySelectorAll('.cmp-select').forEach((sel) => {
      sel.addEventListener('change', async (e) => {
        const el = e.currentTarget as HTMLSelectElement;
        const val = el.value as ArchetypeId;
        if (el.dataset.slot === 'A') this.systemA = val;
        else this.systemB = val;
        await this.ensureLoaded(val);
        this.render();
      });
    });

    this.container.querySelectorAll('.cmp-launch').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const el = e.currentTarget as HTMLElement;
        const arch = el.dataset.arch as ArchetypeId;
        const step = Number.parseInt(el.dataset.step ?? '0', 10);
        this.onJumpArchetype(arch, step);
      });
    });
  }
}
