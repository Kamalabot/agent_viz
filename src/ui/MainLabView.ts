/**
 * ============================================================================
 * MODULE: src/ui/MainLabView.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Renders the spacious **Main-Area Mechanism Lab** inside `#main-lab-pane`,
 * giving the 8 multi-part interlocking mechanisms (KV Cache, Compaction, MCP,
 * LSP/IPC, ConPTY/MicroVM, Git Worktree Swarm, Hermes FTS5/Skills, Durable
 * Queue) full viewport width & height instead of squeezing inside a small
 * bottom drawer!
 * ============================================================================
 */

import { animate } from 'animejs';
import {
  VISUAL_COMPONENT_MAP,
  buildStandaloneSvg,
  downloadComponentSvg,
  mountVisualComponent,
  type VisualComponentId
} from '../components/registry';
import { escapeHtml } from '../core/glossary';
import type { MicroSimId } from '../core/types';
import { MICRO_SIMS } from '../visuals/MicroSimLibrary';

export class MainLabView {
  private container: HTMLElement;
  private onBackToFlow: () => void;
  private onOpenPartsGallery: (compId: VisualComponentId) => void;
  private activeSimId: MicroSimId = 'KV_CACHE';
  private activePartId: VisualComponentId = MICRO_SIMS.KV_CACHE.primaryComponent;

  constructor(
    container: HTMLElement,
    onBackToFlow: () => void,
    onOpenPartsGallery: (compId: VisualComponentId) => void
  ) {
    this.container = container;
    this.onBackToFlow = onBackToFlow;
    this.onOpenPartsGallery = onOpenPartsGallery;
  }

  selectSim(simId: MicroSimId): void {
    this.activeSimId = simId;
    this.activePartId = MICRO_SIMS[simId].primaryComponent;
    this.render();
  }

  render(): void {
    const spec = MICRO_SIMS[this.activeSimId];
    const partSpec = VISUAL_COMPONENT_MAP[this.activePartId] ?? VISUAL_COMPONENT_MAP[spec.primaryComponent];
    const simKeys = Object.keys(MICRO_SIMS) as MicroSimId[];

    this.container.innerHTML = `
      <div class="main-lab-shell">
        <div class="main-lab-header">
          <div class="main-lab-pills">
            ${simKeys
              .map(
                (id) =>
                  `<button class="sim-select-pill ${id === this.activeSimId ? 'is-active' : ''}" data-sim="${id}" type="button">${escapeHtml(id.replace(/_/g, ' '))}</button>`
              )
              .join('')}
          </div>
          <button class="btn-ghost lab-back-btn" type="button">← Back to Flow &amp; Memory</button>
        </div>

        <div class="main-lab-grid">
          <div class="main-lab-stage-col">
            <div class="msim-head">
              <div>
                <div class="msim-title" style="font-size:15px">${escapeHtml(spec.title)}</div>
                <div class="msim-sub">${escapeHtml(spec.subtitle)}</div>
              </div>
              <div class="msim-btn-group">
                <button class="btn-ghost mlab-copy" type="button">📋 Copy SVG</button>
                <button class="btn-ghost mlab-export" type="button">⬇ Export SVG</button>
                <button class="btn-primary mlab-assemble" type="button">▶ Assemble All Parts</button>
              </div>
            </div>

            <div class="msim-assembly-rail">
              <span class="rail-label">Interlocking Sub-Components:</span>
              ${spec.assembledParts
                .map(
                  (p, i) => `
                <button class="rail-part-btn ${p.componentId === this.activePartId ? 'is-active' : ''}" data-cid="${p.componentId}" type="button">
                  ${i + 1}. ${escapeHtml(p.label)}
                </button>
                ${i < spec.assembledParts.length - 1 ? '<span class="rail-link">➔</span>' : ''}
              `
                )
                .join('')}
            </div>

            <div class="mlab-canvas-stage" id="mlab-svg-stage"></div>
          </div>

          <div class="main-lab-info-col">
            <div class="ld-info-badge" style="color:${partSpec.accent}">ACTIVE PART · ${escapeHtml(partSpec.layer.toUpperCase())}</div>
            <h3 style="margin:4px 0 8px">${escapeHtml(partSpec.title)}</h3>
            <div class="tok-card">
              <div class="insp-label">Purpose</div>
              <p>${escapeHtml(partSpec.purpose)}</p>
            </div>
            <div class="tok-card">
              <div class="insp-label">Under-the-Hood Reality</div>
              <p>${escapeHtml(partSpec.realityNote)}</p>
            </div>
            <div class="tok-card">
              <div class="insp-label">Execution Pattern</div>
              <pre class="insp-pre"><code>${escapeHtml(spec.codeAnalogy)}</code></pre>
            </div>
            <button class="btn-primary mlab-open-gallery" style="width:100%" type="button">🧩 Open Full 25-Part SVG Library</button>
          </div>
        </div>
      </div>
    `;

    const stage = document.getElementById('mlab-svg-stage');
    if (stage) {
      mountVisualComponent(stage, this.activePartId);
    }

    animate(this.container.querySelectorAll('.rail-part-btn'), {
      translateY: [6, 0],
      opacity: [0.45, 1],
      duration: 360
    });

    this.container.querySelector('.lab-back-btn')?.addEventListener('click', this.onBackToFlow);
    this.container.querySelectorAll('[data-sim]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const sid = (e.currentTarget as HTMLElement).dataset.sim as MicroSimId;
        this.selectSim(sid);
      });
    });

    this.container.querySelectorAll('.rail-part-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        this.activePartId = (e.currentTarget as HTMLElement).dataset.cid as VisualComponentId;
        this.render();
      });
    });

    this.container.querySelector('.mlab-export')?.addEventListener('click', () => {
      downloadComponentSvg(this.activePartId);
    });

    this.container.querySelector('.mlab-copy')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget as HTMLButtonElement;
      try {
        await navigator.clipboard.writeText(buildStandaloneSvg(this.activePartId));
        btn.textContent = '✓ Copied';
      } catch {
        btn.textContent = 'Use Export SVG';
      }
    });

    this.container.querySelector('.mlab-open-gallery')?.addEventListener('click', () => {
      this.onOpenPartsGallery(this.activePartId);
    });

    this.container.querySelector('.mlab-assemble')?.addEventListener('click', () => {
      let step = 0;
      const cycle = () => {
        if (!this.container.isConnected || this.container.hidden) return;
        this.activePartId = spec.assembledParts[step].componentId;
        this.render();
        step += 1;
        if (step < spec.assembledParts.length) {
          window.setTimeout(cycle, 1100);
        }
      };
      cycle();
    });
  }
}
