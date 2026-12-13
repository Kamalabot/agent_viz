/**
 * ============================================================================
 * MODULE: src/swimlane/SwimlaneView.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Renders the 7-Layer System Data-Flow Stage with:
 *   1. **AUTO-FOCUS FLOW COLLAPSE (Toggleable):** Automatically collapses layers
 *      not participating in the current step into sleek vertical 34px rails,
 *      giving active Source, Harness, and Destination layers generous breathing
 *      room (`gap: 18px`) so animated packets glide cleanly across open space!
 *   2. **ALL 7 LAYERS INDIVIDUALLY COLLAPSIBLE/EXPANDABLE:** Click `-` / `+` on
 *      any column, click `[Auto-Focus]` vs `[Show All 7]`, or click any layer
 *      header to launch its deep-dive internal simulator.
 *   3. **EXPLICIT RECEIVER / PROCESSOR / SENDER COMPARTMENTS:** Every expanded
 *      card shows what enters, how it transforms, and what emits out.
 * ============================================================================
 */

import { animate } from 'animejs';
import { annotateConceptsInHtml, escapeHtml } from '../core/glossary';
import type { PlaybackSnapshot } from '../core/playbackFsm';
import {
  PACKET_COLORS,
  SYSTEM_LAYERS,
  type AgentTrace,
  type HarnessPartId,
  type MicroSimId,
  type SystemLayer,
  type TraceNode
} from '../core/types';
import { computeInterLayerRoute, type NodePortCoords } from '../shapes/busRouter';
import type { ExternalSystemId } from '../systems/systemModels';
import { LAYER_COMPARTMENTS } from './layerInternals';
import { PacketAnimator } from './packetAnimator';

export interface SwimlaneCallbacks {
  onOpenMicroSim: (simId: MicroSimId) => void;
  onOpenHarnessPart: (partId: HarnessPartId) => void;
  onExpandLayer: (layer: SystemLayer) => void;
  onOpenExternalSystem: (sysId: ExternalSystemId) => void;
  onSelectNode: (node: TraceNode) => void;
}

export class SwimlaneView {
  private container: HTMLElement;
  private callbacks: SwimlaneCallbacks;
  private animator = new PacketAnimator();
  private autoFocusMode = true;
  private manualCollapsed = new Set<SystemLayer>();
  private manualPinnedOpen = new Set<SystemLayer>();
  private renderedTraceId: string | null = null;
  private lastTrace: AgentTrace | null = null;
  private lastAnimatedStepKey = '';
  private lastCollapseSignature = '';

  private columnsEl!: HTMLElement;
  private focusToggleBtn!: HTMLButtonElement;
  private svgEl!: SVGSVGElement;
  private edgesLayer!: SVGGElement;
  private packetGroup!: SVGGElement;
  private packetGlow!: SVGCircleElement;
  private packetOrb!: SVGCircleElement;
  private packetLabel!: SVGTextElement;
  private targetPulseRing!: SVGCircleElement;
  private stepBannerEl!: HTMLElement;
  private stagePopoverEl!: HTMLElement;
  private colElements = new Map<SystemLayer, HTMLElement>();
  private nodeElements = new Map<string, HTMLElement>();
  private edgePaths = new Map<string, SVGPathElement>();
  private resizeObserver: ResizeObserver | null = null;

  constructor(container: HTMLElement, callbacks: SwimlaneCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.buildShell();
    this.observeResize();
  }

  private buildShell(): void {
    this.container.innerHTML = `
      <div class="swimlane-root">
        <div class="swimlane-legend" aria-label="Packet Type Legend">
          <div class="legend-left-group">
            <span class="pane-badge">7-LAYER DATA FLOW</span>
            <button class="focus-toggle-btn is-active" type="button" title="Automatically collapse inactive layers so active flow paths have wide breathing room">
              ⌖ Auto-Focus: ON
            </button>
          </div>
          <div class="legend-chips">
            <span class="leg-chip" style="--c:#38bdf8">Input</span>
            <span class="leg-chip" style="--c:#f59e0b">OS/IPC</span>
            <span class="leg-chip" style="--c:#818cf8">Context</span>
            <span class="leg-chip" style="--c:#c084fc">SSE</span>
            <span class="leg-chip" style="--c:#34d399">Exec</span>
            <span class="leg-chip" style="--c:#2dd4bf">MCP</span>
            <span class="leg-chip" style="--c:#fb7185">Gate</span>
            <span class="leg-chip" style="--c:#60a5fa">Backend</span>
          </div>
        </div>
        <div class="swimlane-stage">
          <div class="bus-gutter bus-gutter-top"><span>FORWARD BUS CHANNEL ──►</span></div>
          <div class="swimlane-columns"></div>
          <div class="bus-gutter bus-gutter-bottom"><span>◄── RETURN STREAM / PERSISTENCE BUS</span></div>
          <svg class="swimlane-svg" aria-hidden="true">
            <defs>
              <filter id="packet-glow-filter" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <g class="edges-layer"></g>
            <circle class="arrival-ripple" r="0" cx="0" cy="0" fill="none" stroke="#38bdf8" stroke-width="2.5" opacity="0" />
            <g class="packet-group" opacity="0">
              <circle class="packet-glow" r="12" opacity="0.34" filter="url(#packet-glow-filter)" />
              <circle class="packet-orb" r="6" stroke="#ffffff" stroke-width="1.5" />
              <g class="packet-pill-wrap" transform="translate(-52, -29)">
                <rect class="packet-pill-bg" x="0" y="0" width="118" height="19" rx="5" fill="rgba(6,9,19,0.95)" stroke="rgba(56,189,248,0.65)" />
                <text class="packet-label" x="7" y="13" font-size="9.5" font-weight="700" fill="#f1f5f9"></text>
              </g>
            </g>
          </svg>
          <div class="stage-mini-popover" hidden></div>
        </div>
        <div class="step-banner" aria-live="polite"></div>
      </div>
    `;

    this.columnsEl = this.container.querySelector('.swimlane-columns')!;
    this.focusToggleBtn = this.container.querySelector('.focus-toggle-btn')!;
    this.svgEl = this.container.querySelector('.swimlane-svg')!;
    this.edgesLayer = this.container.querySelector('.edges-layer')!;
    this.packetGroup = this.container.querySelector('.packet-group')!;
    this.packetGlow = this.container.querySelector('.packet-glow')!;
    this.packetOrb = this.container.querySelector('.packet-orb')!;
    this.packetLabel = this.container.querySelector('.packet-label')!;
    this.targetPulseRing = this.container.querySelector('.arrival-ripple')!;
    this.stepBannerEl = this.container.querySelector('.step-banner')!;
    this.stagePopoverEl = this.container.querySelector('.stage-mini-popover')!;

    this.focusToggleBtn.addEventListener('click', () => {
      this.autoFocusMode = !this.autoFocusMode;
      this.manualCollapsed.clear();
      this.manualPinnedOpen.clear();
      this.focusToggleBtn.classList.toggle('is-active', this.autoFocusMode);
      this.focusToggleBtn.textContent = this.autoFocusMode ? '⌖ Auto-Focus: ON' : '⊞ Show All 7';
      if (this.lastTrace) {
        this.applyLayerCollapseState(this.lastTrace, this.lastSnapshotStep);
      }
    });
  }

  private lastSnapshotStep: NonNullable<AgentTrace['steps'][number]> | null = null;

  private observeResize(): void {
    if (typeof ResizeObserver === 'undefined') return;
    this.resizeObserver = new ResizeObserver(() => {
      this.redrawEdges();
    });
    this.resizeObserver.observe(this.container);
  }

  render(snapshot: PlaybackSnapshot): void {
    const { trace, stepIndex, derived, speed, status } = snapshot;
    if (!trace || !derived) {
      this.stepBannerEl.innerHTML = `<div class="step-banner-title">No trace loaded</div>`;
      return;
    }
    this.lastTrace = trace;
    this.lastSnapshotStep = derived.currentStep;

    if (this.renderedTraceId !== trace.id) {
      this.renderedTraceId = trace.id;
      this.lastAnimatedStepKey = '';
      this.lastCollapseSignature = '';
      this.manualCollapsed.clear();
      this.manualPinnedOpen.clear();
      this.renderColumnsAndNodes(trace);
    }

    const activeStep = derived.currentStep;
    this.applyLayerCollapseState(trace, activeStep);

    for (const [nodeId, el] of this.nodeElements.entries()) {
      el.classList.toggle('is-source', activeStep?.from_node === nodeId);
      el.classList.toggle('is-target', activeStep?.to_node === nodeId);
      el.classList.toggle('is-gated', status === 'GATE_WAITING' && activeStep?.to_node === nodeId);
    }

    for (const pathEl of this.edgePaths.values()) {
      const isActive =
        activeStep !== null &&
        ((pathEl.dataset.from === activeStep.from_node && pathEl.dataset.to === activeStep.to_node) ||
          (pathEl.dataset.bidir === 'true' &&
            pathEl.dataset.from === activeStep.to_node &&
            pathEl.dataset.to === activeStep.from_node));

      pathEl.classList.toggle('is-active-edge', isActive);
      if (isActive && activeStep) {
        pathEl.setAttribute('stroke', PACKET_COLORS[activeStep.packet_type]);
      } else {
        pathEl.setAttribute('stroke', 'var(--edge-idle)');
      }
    }

    const animKey = `${trace.id}:${stepIndex}`;
    if (activeStep && animKey !== this.lastAnimatedStepKey) {
      this.lastAnimatedStepKey = animKey;
      // Delay slightly (200ms) if column collapse CSS transition is running so ports settle accurately!
      window.setTimeout(() => {
        this.redrawEdges(trace);
        this.launchStepAnimation(trace, activeStep, speed);
        this.animateCompartments(activeStep.from_node, activeStep.to_node);
      }, 190);
    }

    this.renderStepBanner(trace, snapshot);
  }

  /**
   * Computes which layers should be expanded vs collapsed into sleek 34px rails,
   * creating wide open gutters around active communication hops!
   */
  private applyLayerCollapseState(
    trace: AgentTrace,
    activeStep: NonNullable<AgentTrace['steps'][number]> | null
  ): void {
    const activeLayers = new Set<SystemLayer>();
    if (activeStep) {
      const fromNode = trace.nodes.find((n) => n.id === activeStep.from_node);
      const toNode = trace.nodes.find((n) => n.id === activeStep.to_node);
      if (fromNode) activeLayers.add(fromNode.layer);
      if (toNode) activeLayers.add(toNode.layer);
      // Always keep L3 Harness expanded as the central coordinator hub when in Auto-Focus.
      activeLayers.add('harness');
    }

    let expandedCount = 0;
    const sigParts: string[] = [];
    for (const layer of SYSTEM_LAYERS) {
      const col = this.colElements.get(layer.id);
      if (!col) continue;

      let shouldCollapse = false;
      if (this.manualCollapsed.has(layer.id)) {
        shouldCollapse = true;
      } else if (this.manualPinnedOpen.has(layer.id)) {
        shouldCollapse = false;
      } else if (this.autoFocusMode && activeStep) {
        shouldCollapse = !activeLayers.has(layer.id);
      }

      if (!shouldCollapse) {
        expandedCount += 1;
      }

      col.classList.toggle('is-collapsed', shouldCollapse);
      col.classList.toggle('is-active-layer', activeLayers.has(layer.id));
      const toggleBtn = col.querySelector('.lane-collapse-btn');
      if (toggleBtn) {
        toggleBtn.textContent = shouldCollapse ? '+' : '−';
      }
      sigParts.push(`${layer.id}:${shouldCollapse ? 0 : 1}`);
    }

    this.columnsEl.classList.toggle('mode-pair', expandedCount <= 2);
    this.columnsEl.classList.toggle('mode-triplet', expandedCount === 3);
    this.columnsEl.classList.toggle('mode-all', expandedCount >= 4);

    const nextSig = sigParts.join('|');
    if (nextSig !== this.lastCollapseSignature) {
      this.lastCollapseSignature = nextSig;
      window.setTimeout(() => this.redrawEdges(trace), 200);
    }
  }

  private renderColumnsAndNodes(trace: AgentTrace): void {
    this.columnsEl.innerHTML = '';
    this.colElements.clear();
    this.nodeElements.clear();

    for (const layer of SYSTEM_LAYERS) {
      const nodesInLayer = trace.nodes.filter((n) => n.layer === layer.id);
      const comp = LAYER_COMPARTMENTS[layer.id];

      const col = document.createElement('div');
      col.className = 'lane-col';
      col.dataset.layer = layer.id;
      col.style.setProperty('--layer-accent', layer.accentColor);

      col.innerHTML = `
        <div class="lane-header" title="Click header to expand ${escapeHtml(layer.title)} deep dive">
          <span class="lane-dot"></span>
          <span class="lane-title">${escapeHtml(layer.shortLabel)}</span>
          <button class="lane-expand-btn" type="button" title="Open ${escapeHtml(layer.title)} Deep Dive">⤢</button>
          <button class="lane-collapse-btn" type="button" title="Collapse or expand this layer column">−</button>
        </div>
        <div class="lane-rail-label" title="Click to expand ${escapeHtml(layer.shortLabel)}">
          <span class="lane-dot"></span>
          <span class="rail-vert-text">${escapeHtml(layer.shortLabel)}</span>
        </div>
        <div class="lane-body"></div>
      `;

      col.querySelector('.lane-header')?.addEventListener('click', (e) => {
        if ((e.target as HTMLElement).closest('.lane-collapse-btn')) return;
        this.callbacks.onExpandLayer(layer.id);
      });

      // Clicking a collapsed vertical rail pins it open smoothly!
      col.querySelector('.lane-rail-label')?.addEventListener('click', () => {
        this.manualCollapsed.delete(layer.id);
        this.manualPinnedOpen.add(layer.id);
        this.applyLayerCollapseState(trace, this.lastSnapshotStep);
      });

      col.querySelector('.lane-collapse-btn')?.addEventListener('click', (e) => {
        e.stopPropagation();
        const currentlyCollapsed = col.classList.contains('is-collapsed');
        if (currentlyCollapsed) {
          this.manualCollapsed.delete(layer.id);
          this.manualPinnedOpen.add(layer.id);
        } else {
          this.manualPinnedOpen.delete(layer.id);
          this.manualCollapsed.add(layer.id);
        }
        this.applyLayerCollapseState(trace, this.lastSnapshotStep);
      });

      const body = col.querySelector('.lane-body')!;

      for (const node of nodesInLayer) {
        const card = document.createElement('div');
        card.className = 'node-card node-card-tall';
        card.dataset.nodeId = node.id;

        const conceptPills = (node.concepts ?? [])
          .slice(0, 2)
          .map(
            (cid) =>
              `<span class="concept-chip mini-chip" data-concept="${escapeHtml(cid)}" tabindex="0">${escapeHtml(cid.replace(/_/g, ' '))}</span>`
          )
          .join('');

        const procHtml = comp.processorStages
          .map(
            (st, idx) =>
              `<div class="proc-stage-row" data-role="proc" data-title="${escapeHtml(st.title)}" data-detail="${escapeHtml(st.purpose)}" data-idx="${idx}">
                <span class="proc-pip"></span>
                <span class="proc-txt">${escapeHtml(st.short)}</span>
              </div>`
          )
          .join('');

        const sysBtn = comp.externalSystemId
          ? `<button class="node-sys-btn" data-sys="${comp.externalSystemId}" type="button" title="Explore Hardware & Abstraction Stack">🌐 Stack</button>`
          : '';

        const boundaryBadge = node.security_boundary
          ? `<div class="node-boundary" title="Security / OS Isolation Boundary">${escapeHtml(node.security_boundary)}</div>`
          : '';

        card.innerHTML = `
          <div class="node-head-band">
            <span class="node-kind">${escapeHtml(node.kind)}</span>
            ${sysBtn}
          </div>
          <div class="node-label">${escapeHtml(node.label)}</div>

          <div class="comp-box comp-receiver" data-role="recv" data-title="⬇ RECEIVER: ${escapeHtml(comp.receiver.name)}" data-detail="${escapeHtml(comp.receiver.detail)}">
            <span class="comp-tag">⬇ RECV</span>
            <span class="comp-name">${escapeHtml(comp.receiver.name)}</span>
          </div>

          <div class="comp-box comp-processor">
            <div class="comp-tag">⚙ PROCESSOR PIPELINE</div>
            <div class="proc-list">${procHtml}</div>
          </div>

          <div class="comp-box comp-sender" data-role="send" data-title="⬆ SENDER: ${escapeHtml(comp.sender.name)}" data-detail="${escapeHtml(comp.sender.detail)}">
            <span class="comp-tag">⬆ SEND</span>
            <span class="comp-name">${escapeHtml(comp.sender.name)}</span>
          </div>

          ${boundaryBadge}
          ${conceptPills ? `<div class="node-concepts">${conceptPills}</div>` : ''}
        `;

        card.querySelectorAll('[data-title]').forEach((partEl) => {
          partEl.addEventListener('mouseenter', (ev) => {
            ev.stopPropagation();
            const el = ev.currentTarget as HTMLElement;
            this.showPartPopover(el, el.dataset.title ?? '', el.dataset.detail ?? '');
          });
          partEl.addEventListener('mouseleave', () => {
            this.stagePopoverEl.hidden = true;
          });
        });

        card.querySelector('.node-sys-btn')?.addEventListener('click', (ev) => {
          ev.stopPropagation();
          const sysId = (ev.currentTarget as HTMLElement).dataset.sys as ExternalSystemId | undefined;
          if (sysId) this.callbacks.onOpenExternalSystem(sysId);
        });

        card.addEventListener('click', () => {
          this.callbacks.onSelectNode(node);
          this.callbacks.onExpandLayer(layer.id);
        });

        body.appendChild(card);
        this.nodeElements.set(node.id, card);
      }

      this.columnsEl.appendChild(col);
      this.colElements.set(layer.id, col);
    }
  }

  private animateCompartments(fromId: string, toId: string): void {
    document
      .querySelectorAll('.comp-box.is-active-comp, .proc-stage-row.is-firing')
      .forEach((el) => el.classList.remove('is-active-comp', 'is-firing'));

    const srcCard = this.nodeElements.get(fromId);
    const dstCard = this.nodeElements.get(toId);

    const srcSend = srcCard?.querySelector('.comp-sender');
    if (srcSend) {
      srcSend.classList.add('is-active-comp');
      animate(srcSend, { scale: [1, 1.04, 1], duration: 300 });
    }

    const dstRecv = dstCard?.querySelector('.comp-receiver');
    if (dstRecv) {
      window.setTimeout(() => {
        dstRecv.classList.add('is-active-comp');
        animate(dstRecv, { scale: [1, 1.04, 1], duration: 300 });
      }, 360);
    }

    const procRows = Array.from(dstCard?.querySelectorAll('.proc-stage-row') ?? []) as HTMLElement[];
    procRows.forEach((row, i) => {
      window.setTimeout(() => {
        row.classList.add('is-firing');
        animate(row, { translateX: [4, 0], duration: 240, ease: 'outCubic' });
      }, 460 + i * 95);
    });
  }

  private showPartPopover(anchor: HTMLElement, title: string, detail: string): void {
    const stageContainer = this.container.querySelector('.swimlane-stage') as HTMLElement | null;
    if (!stageContainer) return;

    const sr = stageContainer.getBoundingClientRect();
    const ar = anchor.getBoundingClientRect();

    this.stagePopoverEl.hidden = false;
    this.stagePopoverEl.innerHTML = `
      <div class="smp-title">${escapeHtml(title)}</div>
      <div class="smp-purpose">${escapeHtml(detail)}</div>
      <div class="smp-hint">Click node card to open full layer simulation</div>
    `;
    const left = Math.min(sr.width - 256, Math.max(8, ar.left - sr.left));
    const top = ar.top - sr.top > 105 ? ar.top - sr.top - 88 : ar.bottom - sr.top + 6;
    this.stagePopoverEl.style.left = `${Math.round(left)}px`;
    this.stagePopoverEl.style.top = `${Math.round(top)}px`;
  }

  private getNodePorts(trace: AgentTrace, nodeId: string, stageRect: DOMRect): NodePortCoords | null {
    const node = trace.nodes.find((n) => n.id === nodeId);
    if (!node) return null;
    const colIndex = SYSTEM_LAYERS.findIndex((l) => l.id === node.layer);
    const col = this.colElements.get(node.layer);
    const el = this.nodeElements.get(nodeId);

    // If the column is collapsed, anchor neatly on the collapsed rail rect!
    if (col && col.classList.contains('is-collapsed')) {
      const cr = col.getBoundingClientRect();
      return {
        colIndex,
        leftX: cr.left - stageRect.left,
        rightX: cr.right - stageRect.left,
        centerX: cr.left - stageRect.left + cr.width / 2,
        receiverY: cr.top - stageRect.top + cr.height * 0.45,
        processorY: cr.top - stageRect.top + cr.height * 0.55,
        senderY: cr.top - stageRect.top + cr.height * 0.65
      };
    }

    if (!el) return null;
    const r = el.getBoundingClientRect();
    const recvEl = el.querySelector('.comp-receiver')?.getBoundingClientRect() ?? r;
    const procEl = el.querySelector('.comp-processor')?.getBoundingClientRect() ?? r;
    const sendEl = el.querySelector('.comp-sender')?.getBoundingClientRect() ?? r;

    return {
      colIndex,
      leftX: r.left - stageRect.left,
      rightX: r.right - stageRect.left,
      centerX: r.left - stageRect.left + r.width / 2,
      receiverY: recvEl.top - stageRect.top + recvEl.height / 2,
      processorY: procEl.top - stageRect.top + procEl.height / 2,
      senderY: sendEl.top - stageRect.top + sendEl.height / 2
    };
  }

  private redrawEdges(traceOverride?: AgentTrace): void {
    const stage = this.container.querySelector('.swimlane-stage') as HTMLElement | null;
    if (!stage) return;
    const stageRect = stage.getBoundingClientRect();
    if (stageRect.width < 10 || stageRect.height < 10) return;

    this.svgEl.setAttribute('viewBox', `0 0 ${stageRect.width} ${stageRect.height}`);
    this.edgesLayer.innerHTML = '';
    this.edgePaths.clear();

    const trace = traceOverride ?? this.lastTrace;
    if (!trace) return;

    const topBusY = 12;
    const bottomBusY = stageRect.height - 12;

    trace.edges.forEach((edge, idx) => {
      const fromPorts = this.getNodePorts(trace, edge.from, stageRect);
      const toPorts = this.getNodePorts(trace, edge.to, stageRect);
      if (!fromPorts || !toPorts) return;

      const route = computeInterLayerRoute(fromPorts, toPorts, topBusY, bottomBusY, idx);
      const pathEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      pathEl.setAttribute('d', route.d);
      pathEl.setAttribute('fill', 'none');
      pathEl.setAttribute('stroke', 'var(--edge-idle)');
      pathEl.setAttribute('stroke-width', '1.7');
      pathEl.classList.add('edge-path');
      pathEl.dataset.from = edge.from;
      pathEl.dataset.to = edge.to;
      pathEl.dataset.bidir = edge.bidirectional ? 'true' : 'false';

      this.edgesLayer.appendChild(pathEl);
      this.edgePaths.set(edge.id, pathEl);
    });
  }

  private launchStepAnimation(
    trace: AgentTrace,
    step: NonNullable<AgentTrace['steps'][number]>,
    speed: number
  ): void {
    if (this.edgePaths.size === 0) {
      this.redrawEdges(trace);
    }

    const stage = this.container.querySelector('.swimlane-stage') as HTMLElement | null;
    if (!stage) return;
    const stageRect = stage.getBoundingClientRect();
    const fromPorts = this.getNodePorts(trace, step.from_node, stageRect);
    const toPorts = this.getNodePorts(trace, step.to_node, stageRect);
    if (!fromPorts || !toPorts) return;

    const route = computeInterLayerRoute(fromPorts, toPorts, 12, stageRect.height - 12, step.id);

    let flightPath = this.edgesLayer.querySelector('.active-flight-path') as SVGPathElement | null;
    if (!flightPath) {
      flightPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      flightPath.classList.add('active-flight-path');
      flightPath.setAttribute('fill', 'none');
      this.edgesLayer.appendChild(flightPath);
    }
    flightPath.setAttribute('d', route.d);
    flightPath.setAttribute('stroke', PACKET_COLORS[step.packet_type]);
    flightPath.setAttribute('stroke-width', '3');

    this.targetPulseRing.setAttribute('cx', String(toPorts.leftX + (toPorts.centerX - toPorts.leftX) * 0.5));
    this.targetPulseRing.setAttribute('cy', String(toPorts.receiverY));

    const shortProto = step.protocol.length > 19 ? `${step.protocol.slice(0, 18)}…` : step.protocol;
    const pillBg = this.packetGroup.querySelector('.packet-pill-bg') as SVGRectElement | null;
    if (pillBg) {
      pillBg.setAttribute('width', String(Math.max(88, shortProto.length * 6.5 + 16)));
    }

    this.animator.flyPacket({
      pathEl: flightPath,
      packetGroup: this.packetGroup,
      packetOrb: this.packetOrb,
      packetGlow: this.packetGlow,
      packetLabel: this.packetLabel,
      targetPulseRing: this.targetPulseRing,
      packetType: step.packet_type,
      protocolText: shortProto,
      speedMultiplier: speed,
      labelAbove: route.channel !== 'top-bus'
    });
  }

  private renderStepBanner(trace: AgentTrace, snapshot: PlaybackSnapshot): void {
    const step = snapshot.derived?.currentStep;
    if (!step) {
      this.stepBannerEl.innerHTML = `<div class="step-banner-title">Ready to play ${escapeHtml(trace.title)}</div>`;
      return;
    }

    const color = PACKET_COLORS[step.packet_type];
    const fromNodeObj = trace.nodes.find((n) => n.id === step.from_node);
    const toNodeObj = trace.nodes.find((n) => n.id === step.to_node);
    const fromNode = fromNodeObj?.label ?? step.from_node;
    const toNode = toNodeObj?.label ?? step.to_node;
    const gatePill =
      snapshot.status === 'GATE_WAITING'
        ? `<span class="gate-badge waiting">GATE: AWAITING APPROVAL</span>`
        : step.gate_status === 'SANDBOX_AUTO'
          ? `<span class="gate-badge sandbox">SANDBOX AUTO</span>`
          : '';

    const simBtn = step.micro_sim
      ? `<button class="banner-action-btn sim-btn" data-sim="${step.micro_sim}" type="button">🧪 Open ${escapeHtml(step.micro_sim.replace(/_/g, ' '))} in Main Lab</button>`
      : '';
    const partBtn = step.harness_part
      ? `<button class="banner-action-btn part-btn" data-part="${step.harness_part}" type="button">⚙ Harness: ${escapeHtml(step.harness_part.replace(/_/g, ' '))}</button>`
      : '';
    const expandLayerBtn = toNodeObj
      ? `<button class="banner-action-btn layer-btn" data-layer="${toNodeObj.layer}" type="button">⤢ Expand ${escapeHtml(toNodeObj.layer.toUpperCase())} Layer</button>`
      : '';

    this.stepBannerEl.innerHTML = `
      <div class="step-banner-top">
        <span class="step-pill" style="background:${color}22;color:${color};border-color:${color}66">
          STEP ${step.id}/${trace.steps.length} · ${escapeHtml(step.packet_type)}
        </span>
        <span class="step-hop">${escapeHtml(fromNode)} → ${escapeHtml(toNode)}</span>
        <span class="step-proto">${escapeHtml(step.protocol)}</span>
        ${gatePill}
      </div>
      <div class="step-banner-title">${escapeHtml(step.title)}</div>
      <div class="step-banner-detail">${annotateConceptsInHtml(step.detail)}</div>
      <div class="step-banner-actions">${simBtn}${partBtn}${expandLayerBtn}</div>
    `;

    this.stepBannerEl.querySelector('.sim-btn')?.addEventListener('click', (e) => {
      const simId = (e.currentTarget as HTMLElement).dataset.sim as MicroSimId | undefined;
      if (simId) this.callbacks.onOpenMicroSim(simId);
    });
    this.stepBannerEl.querySelector('.part-btn')?.addEventListener('click', (e) => {
      const partId = (e.currentTarget as HTMLElement).dataset.part as HarnessPartId | undefined;
      if (partId) this.callbacks.onOpenHarnessPart(partId);
    });
    this.stepBannerEl.querySelector('.layer-btn')?.addEventListener('click', (e) => {
      const layer = (e.currentTarget as HTMLElement).dataset.layer as SystemLayer | undefined;
      if (layer) this.callbacks.onExpandLayer(layer);
    });
  }

  destroy(): void {
    this.animator.stop();
    this.resizeObserver?.disconnect();
  }
}
