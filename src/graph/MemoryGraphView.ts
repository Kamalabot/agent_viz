/**
 * ============================================================================
 * MODULE: src/graph/MemoryGraphView.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Renders Pane 2 (right 42% of workspace) using HiDPI PixiJS v8:
 *   1. Left **Ingress Source Bus** (`MemoryIngressAnimator`) showing live data
 *      packets streaming directly from `L1..L7` ports into newly allocated
 *      memory blocks!
 *   2. Crisp Retina-sharp Context Window Frame(s) (`makeCrispText`/`makeCrispMono`)
 *      with single-context view or Multi-Card Swarm Isolation view.
 *   3. Interactive **Click-to-Explore Block & Port Popovers** with purpose,
 *      entry mechanics, and 1-click links into the SVG Component Library.
 * ============================================================================
 */

import { Application, Container, Graphics } from 'pixi.js';
import { escapeHtml } from '../core/glossary';
import type { PlaybackSnapshot } from '../core/playbackFsm';
import { SYSTEM_LAYERS, type MemoryBlockState, type MemoryZone, type OwnerContextState, type SystemLayer } from '../core/types';
import { PACKET_HEX_NUM, ZONE_HEX_NUM } from '../shapes/colorTokens';
import {
  createHiDpiPixiApp,
  makeCrispMono,
  makeCrispText,
  spawnPixiBurst,
  stepPixiParticles,
  type ActiveParticle
} from '../shapes/pixiHelpers';
import { MemoryIngressAnimator, type IngressTarget } from './memoryIngressAnimator';

interface SlidingContainer {
  container: Container;
  targetX: number;
}

const ZONE_LABELS: Record<MemoryZone, string> = {
  pinned: 'PINNED PREFIX (KV Cache Anchor)',
  tools: 'TOOL SCHEMAS & SKILLS',
  working: 'WORKING (AST / Files / FTS5 Recall)',
  stream: 'STREAM (Turns & Stdout)',
  evicted: 'EVICTED / COMPACTED'
};

const ZONE_PURPOSES: Record<MemoryZone, { purpose: string; entryMethod: string; comp: string }> = {
  pinned: {
    purpose: 'Anchored at byte 0 so SGLang RadixAttention / KV prefix trees match 100% across turns.',
    entryMethod: 'Loaded by Harness Prompt Packer from AGENTS.md / MEMORY.md before inference.',
    comp: 'prompt-prefix-packer'
  },
  tools: {
    purpose: 'Declares JSON tool contracts & Hermes self-authored skills.',
    entryMethod: 'Pinned statically at boot or appended dynamically via AUTHOR_SKILL.',
    comp: 'mcp-protocol-lifecycle'
  },
  working: {
    purpose: 'Holds active code files, Tree-sitter AST maps, or SQLite FTS5 session_search snippets.',
    entryMethod: 'Streamed in from Local FS, Sandbox, MCP, or FTS5 recall after Policy Gate check.',
    comp: 'sqlite-wal-fts5'
  },
  stream: {
    purpose: 'Captures live prompts, SSE deltas, test stdout, or compacted summaries.',
    entryMethod: 'Appended incrementally each turn; pruned at 80% threshold.',
    comp: 'context-compactor'
  },
  evicted: {
    purpose: 'Old raw logs moved outside active token billing to prevent context bloat.',
    entryMethod: 'Drained by Context Compactor or retired when Swarm worker branches merge.',
    comp: 'context-compactor'
  }
};

export interface MemoryGraphCallbacks {
  onOpenComponent?: (compId: string) => void;
  onExpandLayer?: (layer: SystemLayer) => void;
}

export class MemoryGraphView {
  private container: HTMLElement;
  private callbacks: MemoryGraphCallbacks;
  private hostEl!: HTMLElement;
  private headerEl!: HTMLElement;
  private tooltipEl!: HTMLElement;
  private popoverEl!: HTMLElement;
  private fallbackEl!: HTMLElement;

  private app: Application | null = null;
  private worldLayer = new Container();
  private particleLayer = new Container();
  private ingress = new MemoryIngressAnimator();
  private particles: ActiveParticle[] = [];
  private sliders: SlidingContainer[] = [];
  private blockYCoords = new Map<string, number>();
  private pixiReady = false;
  private lastSnapshot: PlaybackSnapshot | null = null;
  private lastStepRendered = -999;
  private dpr = 2;

  constructor(container: HTMLElement, callbacks: MemoryGraphCallbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.buildShell();
    void this.initPixi();
  }

  private buildShell(): void {
    this.container.innerHTML = `
      <div class="memory-root">
        <div class="memory-header"></div>
        <div class="memory-canvas-host">
          <div class="memory-tooltip" hidden></div>
          <div class="memory-popover" hidden></div>
          <div class="memory-fallback" hidden></div>
        </div>
      </div>
    `;
    this.headerEl = this.container.querySelector('.memory-header')!;
    this.hostEl = this.container.querySelector('.memory-canvas-host')!;
    this.tooltipEl = this.container.querySelector('.memory-tooltip')!;
    this.popoverEl = this.container.querySelector('.memory-popover')!;
    this.fallbackEl = this.container.querySelector('.memory-fallback')!;
  }

  private async initPixi(): Promise<void> {
    try {
      const { app, dpr } = await createHiDpiPixiApp(this.hostEl);
      this.app = app;
      this.dpr = dpr;
      this.hostEl.prepend(app.canvas);

      this.ingress.attachTo(app.stage);
      app.stage.addChild(this.worldLayer);
      app.stage.addChild(this.particleLayer);

      app.ticker.add((ticker) => {
        const dt = Math.min(0.05, ticker.deltaMS / 1000);
        stepPixiParticles(this.particleLayer, this.particles, dt);
        this.ingress.tick(dt);
        this.updateSliders(dt);
      });

      this.pixiReady = true;
      if (this.lastSnapshot) {
        this.render(this.lastSnapshot);
      }
    } catch (err) {
      console.warn('[AgentViz:Pixi] WebGL unavailable; activating DOM fallback:', err);
      this.pixiReady = false;
      this.fallbackEl.hidden = false;
      if (this.lastSnapshot) {
        this.renderDomFallback(this.lastSnapshot);
      }
    }
  }

  render(snapshot: PlaybackSnapshot): void {
    this.lastSnapshot = snapshot;
    this.renderHeaderMeter(snapshot);

    if (!this.pixiReady || !this.app) {
      if (!this.fallbackEl.hidden) {
        this.renderDomFallback(snapshot);
      }
      return;
    }

    const { trace, derived, stepIndex } = snapshot;
    if (!trace || !derived) return;

    const currentStep = derived.currentStep;
    const srcNode = currentStep ? trace.nodes.find((n) => n.id === currentStep.from_node) : null;
    const sourceLayer: SystemLayer | null = srcNode?.layer ?? (currentStep ? 'harness' : null);

    const railReserve = 96;
    const hostH = Math.max(240, Math.round(this.hostEl.clientHeight));

    this.ingress.drawIngressRail(hostH, sourceLayer, this.dpr, (layer) => {
      this.openPortPopover(layer);
    });

    this.drawPixiScene(trace.context_limit_tokens, derived.contexts, stepIndex, railReserve);

    // Emit visible flying streams from active source layer straight into fresh/updated/cached blocks!
    if (sourceLayer && currentStep) {
      const targets: IngressTarget[] = [];
      const streamColor = PACKET_HEX_NUM[currentStep.packet_type] ?? 0x38bdf8;
      const muts = currentStep.memory_mutations ?? [];

      for (const m of muts) {
        if (m.block_id && this.blockYCoords.has(m.block_id)) {
          targets.push({
            targetY: this.blockYCoords.get(m.block_id)!,
            label: m.tokens ? `+${m.tokens.toLocaleString()}t` : m.op,
            color: streamColor
          });
        } else if (m.op === 'CACHE_PREFIX' && m.target_ids) {
          for (const tid of m.target_ids) {
            if (this.blockYCoords.has(tid)) {
              targets.push({
                targetY: this.blockYCoords.get(tid)!,
                label: 'KV SCAN',
                color: 0x34d399,
                isCacheScan: true
              });
            }
          }
        }
      }

      if (targets.length > 0) {
        this.ingress.emitStreams(sourceLayer, railReserve, targets, this.dpr);
      } else {
        this.ingress.clearStreams();
      }
    } else {
      this.ingress.clearStreams();
    }

    if (stepIndex !== this.lastStepRendered && currentStep) {
      this.lastStepRendered = stepIndex;
      const pType = currentStep.packet_type;
      if (pType === 'COMPACT') {
        spawnPixiBurst(this.particleLayer, this.particles, this.hostEl.clientWidth * 0.55, 32, 0xfacc15, 22);
      } else if (pType === 'SKILL_WRITE') {
        spawnPixiBurst(this.particleLayer, this.particles, this.hostEl.clientWidth * 0.55, 32, 0xa3e635, 18);
      } else if (pType === 'SWARM_MSG' || pType === 'BACKEND_WRITE') {
        spawnPixiBurst(this.particleLayer, this.particles, this.hostEl.clientWidth * 0.55, 32, 0x60a5fa, 14);
      } else if ((currentStep.cached_tokens ?? 0) > 0) {
        spawnPixiBurst(this.particleLayer, this.particles, this.hostEl.clientWidth * 0.55, 32, 0x34d399, 10);
      }
    }
  }

  private renderHeaderMeter(snapshot: PlaybackSnapshot): void {
    const { trace, derived } = snapshot;
    if (!trace || !derived) {
      this.headerEl.innerHTML = `<span class="pane-badge">WORKING MEMORY</span>`;
      return;
    }

    const total = derived.totalTokens;
    const cached = derived.cachedTokens;
    const uncached = Math.max(0, total - cached);
    const limit = trace.context_limit_tokens;
    const cachedPct = Math.min(100, (cached / limit) * 100);
    const uncachedPct = Math.min(100 - cachedPct, (uncached / limit) * 100);
    const isNearCeiling = derived.utilizationPct >= 75;

    const skillsBadge =
      derived.authoredSkills.length > 0
        ? `<span class="skill-pill">${derived.authoredSkills.length} Skill(s)</span>`
        : '';

    const muts = derived.currentStep?.memory_mutations ?? [];
    const flowNote =
      muts.length > 0
        ? `Streaming In: ${Array.from(new Set(muts.map((m) => m.op))).join(' + ')}`
        : 'Hover/Click Ingress Ports or Memory Blocks';

    this.headerEl.innerHTML = `
      <div class="mem-top-row">
        <span class="pane-badge">WORKING MEMORY &amp; INGRESS</span>
        <span class="mem-stats ${isNearCeiling ? 'is-hot' : ''}">
          ${total.toLocaleString()} / ${limit.toLocaleString()} tok (${derived.utilizationPct}%)
          · <span class="concept-chip" data-concept="KV_CACHE">Cached ${cached.toLocaleString()}</span>
        </span>
        ${skillsBadge}
      </div>
      <div class="ctx-meter-track" title="80% line marks automatic context compaction trigger">
        <div class="ctx-meter-cached" style="width:${cachedPct.toFixed(1)}%"></div>
        <div class="ctx-meter-uncached" style="width:${uncachedPct.toFixed(1)}%"></div>
        <div class="ctx-meter-threshold" style="left:80%"></div>
      </div>
      <div class="mem-entry-strip">
        <span class="entry-flow-pill">${escapeHtml(flowNote)}</span>
        <span class="entry-ceiling-note">▲ 80% Compaction · Click any port/block</span>
      </div>
    `;
  }

  private drawPixiScene(
    limitTokens: number,
    contexts: OwnerContextState[],
    stepIndex: number,
    leftOffset: number
  ): void {
    if (!this.app) return;
    this.worldLayer.removeChildren();
    this.sliders = [];
    this.blockYCoords.clear();

    const width = Math.max(200, Math.round(this.hostEl.clientWidth - leftOffset));
    const height = Math.max(240, Math.round(this.hostEl.clientHeight));
    const pad = 10;

    if (contexts.length > 1) {
      const cols = 2;
      const cardW = Math.round((width - pad * (cols + 1)) / cols);
      const rows = Math.ceil(contexts.length / cols);
      const cardH = Math.max(120, Math.round((height - pad * (rows + 1)) / rows));

      contexts.forEach((ctx, idx) => {
        const col = idx % cols;
        const row = Math.floor(idx / cols);
        const x = leftOffset + pad + col * (cardW + pad);
        const y = pad + row * (cardH + pad);
        this.drawOwnerCard(ctx, limitTokens, x, y, cardW, cardH, stepIndex, true);
      });
    } else if (contexts[0]) {
      this.drawOwnerCard(contexts[0], limitTokens, leftOffset + pad, pad, width - pad * 2, height - pad * 2, stepIndex, false);
    }
  }

  private drawOwnerCard(
    ctx: OwnerContextState,
    limitTokens: number,
    x: number,
    y: number,
    w: number,
    h: number,
    stepIndex: number,
    compactMode: boolean
  ): void {
    const card = new Container();
    card.x = Math.round(x);
    card.y = Math.round(y);

    const frame = new Graphics();
    const borderColor = ctx.merged ? 0x475569 : ctx.active ? 0x38bdf8 : 0x64748b;
    frame
      .roundRect(0, 0, w, h, 8)
      .fill({ color: 0x0b1220, alpha: ctx.merged ? 0.45 : 0.9 })
      .stroke({ width: 1.5, color: borderColor, alpha: ctx.merged ? 0.35 : 0.75 });
    card.addChild(frame);

    const statusTag = ctx.merged
      ? 'MERGED'
      : `${ctx.totalTokens.toLocaleString()}t (${ctx.utilizationPct}%)`;

    const titleText = makeCrispText(
      `${ctx.roleLabel} · ${statusTag}`,
      ctx.merged ? 0x94a3b8 : 0xf1f5f9,
      compactMode ? 10.5 : 12,
      this.dpr,
      true
    );
    titleText.x = 10;
    titleText.y = 8;
    card.addChild(titleText);

    const barW = Math.max(36, w - 20);
    const barGfx = new Graphics();
    barGfx.roundRect(10, 27, barW, 4, 2).fill({ color: 0x1e293b, alpha: 1 });
    const fillW = Math.max(2, Math.round((Math.min(ctx.totalTokens, limitTokens) / limitTokens) * barW));
    barGfx.roundRect(10, 27, fillW, 4, 2).fill({ color: ctx.merged ? 0x64748b : 0x34d399, alpha: 1 });
    card.addChild(barGfx);

    const zonesOrder: MemoryZone[] = ['pinned', 'tools', 'working', 'stream', 'evicted'];
    let cursorY = 38;

    for (const zone of zonesOrder) {
      const blocksInZone = ctx.blocks.filter((b) => b.zone === zone);
      if (blocksInZone.length === 0) continue;
      if (cursorY > h - 24) break;

      if (!compactMode) {
        const zLabel = makeCrispMono(ZONE_LABELS[zone], ZONE_HEX_NUM[zone], 9.5, this.dpr, true);
        zLabel.x = 10;
        zLabel.y = Math.round(cursorY);
        card.addChild(zLabel);
        cursorY += 14;
      }

      for (const blk of blocksInZone) {
        if (cursorY > h - 22) break;
        const blockH = compactMode ? 21 : 27;
        const isFresh = blk.updatedAtStep === stepIndex;

        // Record absolute Y coordinate so `MemoryIngressAnimator` targets exact block center!
        this.blockYCoords.set(blk.id, Math.round(y + cursorY + blockH / 2));

        const blockWrap = new Container();
        blockWrap.y = Math.round(cursorY);
        blockWrap.x = isFresh ? -16 : 10;
        if (isFresh) {
          this.sliders.push({ container: blockWrap, targetX: 10 });
        }

        const bw = Math.max(40, w - 20);
        const blockGfx = new Graphics();
        const baseColor = ZONE_HEX_NUM[blk.zone];
        blockGfx
          .roundRect(0, 0, bw, blockH, 5)
          .fill({ color: baseColor, alpha: blk.zone === 'evicted' ? 0.1 : isFresh ? 0.32 : 0.16 })
          .stroke({
            width: isFresh ? 2 : 1,
            color: blk.cached ? 0x34d399 : baseColor,
            alpha: blk.zone === 'evicted' ? 0.35 : isFresh ? 0.98 : 0.62
          });

        const densityRatio = Math.min(1, Math.max(0.06, blk.tokens / Math.max(8000, limitTokens * 0.25)));
        blockGfx
          .roundRect(2, blockH - 4, Math.round((bw - 4) * densityRatio), 2.5, 1)
          .fill({ color: blk.cached ? 0x34d399 : baseColor, alpha: 0.78 });

        blockGfx.eventMode = 'static';
        blockGfx.cursor = 'pointer';
        blockGfx.on('pointerover', (ev) => this.showBlockTooltip(blk, ev.global.x, ev.global.y));
        blockGfx.on('pointerout', () => this.hideBlockTooltip());
        blockGfx.on('pointertap', () => this.openBlockPopover(blk));
        blockWrap.addChild(blockGfx);

        const dot = new Graphics();
        dot.circle(9, Math.round(blockH / 2), 3.2).fill({ color: blk.cached ? 0x34d399 : baseColor, alpha: 0.95 });
        blockWrap.addChild(dot);

        const cacheTag = blk.cached ? ' [KV]' : isFresh ? ' [IN]' : '';
        const tokTag = `${blk.tokens.toLocaleString()}t`;
        const maxChars = Math.max(10, Math.floor((bw - 94) / 6.7));
        const clippedLabel = blk.label.length > maxChars ? `${blk.label.slice(0, maxChars - 1)}…` : blk.label;

        const lbl = makeCrispMono(
          `${clippedLabel}${cacheTag}`,
          blk.zone === 'evicted' ? 0x94a3b8 : 0xf8fafc,
          compactMode ? 9.5 : 10.5,
          this.dpr,
          isFresh
        );
        lbl.x = 18;
        lbl.y = Math.round((blockH - 12) / 2);
        blockWrap.addChild(lbl);

        const tokTxt = makeCrispMono(
          tokTag,
          blk.cached ? 0x34d399 : 0xcbd5e1,
          compactMode ? 9.5 : 10.5,
          this.dpr,
          true
        );
        tokTxt.anchor.set(1, 0);
        tokTxt.x = bw - 6;
        tokTxt.y = Math.round((blockH - 12) / 2);
        blockWrap.addChild(tokTxt);

        card.addChild(blockWrap);
        cursorY += blockH + 5;
      }
      cursorY += compactMode ? 2 : 4;
    }

    this.worldLayer.addChild(card);
  }

  private updateSliders(dt: number): void {
    const rate = Math.min(1, dt * 14);
    for (const s of this.sliders) {
      s.container.x += (s.targetX - s.container.x) * rate;
      if (Math.abs(s.targetX - s.container.x) < 0.4) {
        s.container.x = s.targetX;
      }
    }
  }

  private showBlockTooltip(blk: MemoryBlockState, px: number, py: number): void {
    this.tooltipEl.hidden = false;
    this.tooltipEl.style.left = `${Math.min(this.hostEl.clientWidth - 230, Math.max(8, Math.round(px + 10)))}px`;
    this.tooltipEl.style.top = `${Math.max(8, Math.round(py - 12))}px`;
    this.tooltipEl.innerHTML = `
      <strong>${escapeHtml(blk.label)}</strong><br/>
      Zone: <code>${escapeHtml(blk.zone)}</code> · Tokens: <b>${blk.tokens.toLocaleString()}</b><br/>
      KV Cache: <b>${blk.cached ? 'HIT (Prefix Reused)' : 'Uncached'}</b><br/>
      <span class="muted">Click block for purpose &amp; entry details</span>
    `;
  }

  private hideBlockTooltip(): void {
    this.tooltipEl.hidden = true;
  }

  private openPortPopover(layer: SystemLayer): void {
    const meta = SYSTEM_LAYERS.find((l) => l.id === layer)!;
    this.popoverEl.hidden = false;
    this.popoverEl.innerHTML = `
      <div class="mp-head">
        <span class="mp-zone">INGRESS SOURCE PORT</span>
        <button class="mp-close" type="button">✕</button>
      </div>
      <div class="mp-title">${escapeHtml(meta.shortLabel)} — ${escapeHtml(meta.title)}</div>
      <div class="mp-row">Data streams from this layer's Sender Port along the conduit rail directly into Context Window blocks.</div>
      <button class="btn-primary mp-sim-btn" type="button">⤢ Expand ${escapeHtml(meta.shortLabel)} Internals</button>
    `;
    this.popoverEl.querySelector('.mp-close')?.addEventListener('click', () => {
      this.popoverEl.hidden = true;
    });
    this.popoverEl.querySelector('.mp-sim-btn')?.addEventListener('click', () => {
      this.popoverEl.hidden = true;
      this.callbacks.onExpandLayer?.(layer);
    });
  }

  private openBlockPopover(blk: MemoryBlockState): void {
    const info = ZONE_PURPOSES[blk.zone];
    this.popoverEl.hidden = false;
    this.popoverEl.innerHTML = `
      <div class="mp-head">
        <span class="mp-zone">${escapeHtml(blk.zone.toUpperCase())} BLOCK</span>
        <button class="mp-close" type="button">✕</button>
      </div>
      <div class="mp-title">${escapeHtml(blk.label)}</div>
      <div class="mp-row"><strong>Purpose:</strong> ${escapeHtml(info.purpose)}</div>
      <div class="mp-row"><strong>Entry Pipeline:</strong> ${escapeHtml(info.entryMethod)}</div>
      <div class="mp-row"><strong>Stats:</strong> ${blk.tokens.toLocaleString()} tokens · Owner: <code>${escapeHtml(blk.owner)}</code> · KV: <b>${blk.cached ? 'Cached' : 'Active'}</b></div>
      <button class="btn-primary mp-sim-btn" type="button">🧩 Inspect Visual Component</button>
    `;
    this.popoverEl.querySelector('.mp-close')?.addEventListener('click', () => {
      this.popoverEl.hidden = true;
    });
    this.popoverEl.querySelector('.mp-sim-btn')?.addEventListener('click', () => {
      this.popoverEl.hidden = true;
      this.callbacks.onOpenComponent?.(info.comp);
    });
  }

  private renderDomFallback(snapshot: PlaybackSnapshot): void {
    const contexts = snapshot.derived?.contexts ?? [];
    this.fallbackEl.innerHTML = contexts
      .map(
        (ctx) => `
      <div class="mem-fb-card">
        <div class="mem-fb-title">${escapeHtml(ctx.roleLabel)} (${ctx.totalTokens.toLocaleString()} tok)</div>
        ${ctx.blocks
          .map(
            (b) =>
              `<div class="mem-fb-block zone-${b.zone}">${escapeHtml(b.label)} <span>${b.tokens}t${b.cached ? ' KV' : ''}</span></div>`
          )
          .join('')}
      </div>`
      )
      .join('');
  }

  destroy(): void {
    this.app?.destroy(true);
    this.app = null;
  }
}
