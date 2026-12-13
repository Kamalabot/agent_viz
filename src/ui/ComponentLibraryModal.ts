/**
 * ============================================================================
 * MODULE: src/ui/ComponentLibraryModal.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Standalone **20-Part Visual Component & SVG Exporter** gallery.
 * Fixes narrow button clipping by wrapping modal header controls cleanly and
 * lets users explore, animate, copy, or export any individual `.svg` diagram
 * (with embedded Lucide ISC icons) across all 7 system layers!
 * ============================================================================
 */

import {
  VISUAL_COMPONENTS,
  VISUAL_COMPONENT_MAP,
  buildStandaloneSvg,
  downloadComponentSvg,
  mountVisualComponent,
  type VisualComponentId
} from '../components/registry';
import { escapeHtml } from '../core/glossary';
import type { SystemLayer } from '../core/types';

export class ComponentLibraryModal {
  private overlayEl: HTMLElement;
  private selectedId: VisualComponentId = 'conpty-architecture';
  private filterLayer: SystemLayer | 'all' = 'all';

  constructor(overlayEl: HTMLElement) {
    this.overlayEl = overlayEl;
  }

  open(initialId?: VisualComponentId): void {
    if (initialId && VISUAL_COMPONENT_MAP[initialId]) {
      this.selectedId = initialId;
    }
    this.render();
  }

  close(): void {
    this.overlayEl.innerHTML = '';
  }

  private render(): void {
    const filtered =
      this.filterLayer === 'all'
        ? VISUAL_COMPONENTS
        : VISUAL_COMPONENTS.filter((c) => c.layer === this.filterLayer);

    const active = VISUAL_COMPONENT_MAP[this.selectedId] ?? VISUAL_COMPONENTS[0];

    const filters: Array<{ id: SystemLayer | 'all'; label: string }> = [
      { id: 'all', label: `All (${VISUAL_COMPONENTS.length})` },
      { id: 'client', label: 'L1 Client' },
      { id: 'os', label: 'L2 OS' },
      { id: 'harness', label: 'L3 Harness' },
      { id: 'llm', label: 'L4 LLM/GPU' },
      { id: 'sandbox', label: 'L5 Sandbox' },
      { id: 'mcp', label: 'L6 MCP' },
      { id: 'backend', label: 'L7 Backend' }
    ];

    this.overlayEl.innerHTML = `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-label="Standalone Visual Component Library">
        <div class="modal-card library-modal">
          <div class="modal-header">
            <div>
              <h2>Visual Component Library (${VISUAL_COMPONENTS.length} Standalone SVG Parts)</h2>
              <p class="modal-sub">Every OS, LLM, Hardware, MCP, Sandbox, and Database building block—animatable and exportable as standalone SVG.</p>
            </div>
            <div class="modal-actions">
              <button class="btn-ghost lib-close" type="button">✕ Close</button>
            </div>
          </div>

          <div class="lib-filters">
            ${filters
              .map(
                (f) =>
                  `<button class="sim-select-pill ${this.filterLayer === f.id ? 'is-active' : ''}" data-filter="${f.id}" type="button">${escapeHtml(f.label)}</button>`
              )
              .join('')}
          </div>

          <div class="lib-workspace">
            <div class="lib-list">
              ${filtered
                .map(
                  (c) => `
                <button class="lib-item ${c.id === active.id ? 'is-active' : ''}" data-cid="${c.id}" type="button" style="--ca:${c.accent}">
                  <span class="lib-item-title">${escapeHtml(c.title)}</span>
                  <span class="lib-item-layer">${escapeHtml(c.layer.toUpperCase())}</span>
                </button>`
                )
                .join('')}
            </div>

            <div class="lib-inspector">
              <div class="lib-stage-head">
                <div class="lib-stage-titles">
                  <span class="ld-info-badge" style="color:${active.accent}">${escapeHtml(active.layer.toUpperCase())} COMPONENT</span>
                  <h3>${escapeHtml(active.title)}</h3>
                </div>
                <div class="msim-btn-group">
                  <button class="btn-ghost lib-replay" type="button">▶ Replay</button>
                  <button class="btn-ghost lib-copy-svg" type="button">📋 Copy SVG</button>
                  <button class="btn-primary lib-download-svg" type="button">⬇ Export .SVG</button>
                </div>
              </div>
              <div class="lib-svg-stage" id="lib-svg-stage"></div>
              <div class="lib-meta-box">
                <div><strong>Purpose:</strong> ${escapeHtml(active.purpose)}</div>
                <div style="margin-top:5px"><strong>Reality Mechanics:</strong> ${escapeHtml(active.realityNote)}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    const stageHost = document.getElementById('lib-svg-stage');
    if (stageHost) {
      mountVisualComponent(stageHost, active.id);
    }

    this.overlayEl.querySelector('.lib-close')?.addEventListener('click', () => this.close());
    this.overlayEl.querySelector('.modal-backdrop')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this.close();
    });

    this.overlayEl.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        this.filterLayer = (e.currentTarget as HTMLElement).dataset.filter as SystemLayer | 'all';
        this.render();
      });
    });

    this.overlayEl.querySelectorAll('.lib-item').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        this.selectedId = (e.currentTarget as HTMLElement).dataset.cid as VisualComponentId;
        this.render();
      });
    });

    this.overlayEl.querySelector('.lib-replay')?.addEventListener('click', () => {
      if (stageHost) mountVisualComponent(stageHost, active.id);
    });

    this.overlayEl.querySelector('.lib-download-svg')?.addEventListener('click', () => {
      downloadComponentSvg(active.id);
    });

    this.overlayEl.querySelector('.lib-copy-svg')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget as HTMLButtonElement;
      try {
        await navigator.clipboard.writeText(buildStandaloneSvg(active.id));
        btn.textContent = '✓ SVG Copied';
      } catch {
        btn.textContent = 'Use Export .SVG';
      }
    });
  }
}
