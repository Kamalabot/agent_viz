/**
 * ============================================================================
 * MODULE: src/systems/SystemsAtlasView.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Renders the **External Systems & Hardware Multi-Layer Atlas** modal, letting
 * learners explore all 6 external/host subsystems (`LLM Cloud`, `Host OS &
 * Bare-Metal Hardware`, `Sandbox MicroVM`, `MCP Ecosystem`, `Backend SQLite/OTel`,
 * and `User/IDE Surface`)—each broken down into its own 5-layer abstraction
 * stack from Application down to Hardware!
 *
 * INCLUDES:
 *   - Anime.js v4 animated roundtrip signal traveling DOWN all 5 layers and
 *     returning UP with verified output.
 *   - Clickable tiers showing exact Ingress / Processor / Egress specs + links
 *     into the standalone Component Library.
 *   - Standalone `.svg` export of the entire 5-tier system stack!
 * ============================================================================
 */

import { animate } from 'animejs';
import { escapeHtml } from '../core/glossary';
import { backendStorageStackModel } from './backendStorageStack';
import { llmCloudClusterModel } from './llmCloudCluster';
import { mcpEcosystemStackModel } from './mcpEcosystemStack';
import { osKernelHardwareModel } from './osKernelHardware';
import { sandboxRuntimeStackModel } from './sandboxRuntimeStack';
import type { AbstractionTier, ExternalSystemId, ExternalSystemModel } from './systemModels';
import { userIdeSurfaceStackModel } from './userIdeSurfaceStack';

export const EXTERNAL_SYSTEMS: ExternalSystemModel[] = [
  llmCloudClusterModel,
  osKernelHardwareModel,
  sandboxRuntimeStackModel,
  mcpEcosystemStackModel,
  backendStorageStackModel,
  userIdeSurfaceStackModel
];

export const EXTERNAL_SYSTEM_MAP: Record<ExternalSystemId, ExternalSystemModel> = Object.fromEntries(
  EXTERNAL_SYSTEMS.map((s) => [s.id, s])
) as Record<ExternalSystemId, ExternalSystemModel>;

export class SystemsAtlasView {
  private overlayEl: HTMLElement;
  private onOpenComponent: (compId: string) => void;
  private activeId: ExternalSystemId = 'llm-cloud';
  private activeTierIdx = 0;

  constructor(overlayEl: HTMLElement, onOpenComponent: (compId: string) => void) {
    this.overlayEl = overlayEl;
    this.onOpenComponent = onOpenComponent;
  }

  open(initialId?: ExternalSystemId): void {
    if (initialId && EXTERNAL_SYSTEM_MAP[initialId]) {
      this.activeId = initialId;
    }
    this.activeTierIdx = 0;
    this.render();
  }

  close(): void {
    this.overlayEl.innerHTML = '';
  }

  private render(): void {
    const model = EXTERNAL_SYSTEM_MAP[this.activeId];
    const selectedTier = model.tiers[this.activeTierIdx] ?? model.tiers[0];

    const pills = EXTERNAL_SYSTEMS.map(
      (s) =>
        `<button class="ld-layer-pill ${s.id === model.id ? 'is-active' : ''}" data-sys="${s.id}" style="--la:${s.accent}" type="button">${escapeHtml(s.title.split('&')[0].trim())}</button>`
    ).join('');

    this.overlayEl.innerHTML = `
      <div class="modal-backdrop" role="dialog" aria-modal="true" aria-label="External Systems and Hardware Atlas">
        <div class="modal-card systems-modal">
          <div class="modal-header">
            <div>
              <div class="ld-pills-row">${pills}</div>
              <h2 style="margin-top:6px;color:${model.accent}">${escapeHtml(model.title)}</h2>
              <p class="modal-sub">${escapeHtml(model.subtitle)} · <em>${escapeHtml(model.ossReference)}</em></p>
            </div>
            <div class="modal-actions">
              <button class="btn-ghost sys-export" type="button">⬇ Export Stack SVG</button>
              <button class="btn-primary sys-run-trace" type="button">▶ Trace Down &amp; Up Stack</button>
              <button class="btn-ghost sys-close" type="button">✕ Close</button>
            </div>
          </div>

          <div class="sys-grid">
            <div class="sys-stack-col">
              ${model.tiers
                .map(
                  (t, idx) => `
                <button class="sys-tier-row ${idx === this.activeTierIdx ? 'is-active' : ''}" data-tidx="${idx}" style="--ta:${t.accent}" type="button">
                  <div class="sys-tier-lvl">L${t.level}</div>
                  <div class="sys-tier-main">
                    <div class="sys-tier-name">${escapeHtml(t.name)}</div>
                    <div class="sys-tier-flow">
                      <span>⬇ ${escapeHtml(t.ingressProtocol)}</span>
                      <span>⚙ ${escapeHtml(t.processorMechanic)}</span>
                      <span>⬆ ${escapeHtml(t.egressOutput)}</span>
                    </div>
                  </div>
                </button>`
                )
                .join('')}
            </div>

            <div class="sys-detail-col">
              <div class="ld-info-badge" style="color:${selectedTier.accent}">ABSTRACTION LAYER L${selectedTier.level}</div>
              <h3 style="margin:4px 0 8px">${escapeHtml(selectedTier.name)}</h3>
              <p class="ld-purpose"><strong>Role:</strong> ${escapeHtml(selectedTier.role)}</p>
              <div class="ld-io-box">
                <div><strong>⬇ Ingress / Receiver:</strong> <code>${escapeHtml(selectedTier.ingressProtocol)}</code></div>
                <div><strong>⚙ Internal Processor:</strong> <code>${escapeHtml(selectedTier.processorMechanic)}</code></div>
                <div><strong>⬆ Egress / Sender:</strong> <code>${escapeHtml(selectedTier.egressOutput)}</code></div>
              </div>
              ${
                selectedTier.linkedComponentId
                  ? `<button class="btn-primary sys-open-comp" data-cid="${selectedTier.linkedComponentId}" type="button">🧩 Inspect Animated Diagram &amp; Export SVG</button>`
                  : ''
              }
            </div>
          </div>
        </div>
      </div>
    `;

    this.overlayEl.querySelector('.sys-close')?.addEventListener('click', () => this.close());
    this.overlayEl.querySelector('.modal-backdrop')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this.close();
    });

    this.overlayEl.querySelectorAll('[data-sys]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        this.activeId = (e.currentTarget as HTMLElement).dataset.sys as ExternalSystemId;
        this.activeTierIdx = 0;
        this.render();
      });
    });

    this.overlayEl.querySelectorAll('.sys-tier-row').forEach((row) => {
      row.addEventListener('click', (e) => {
        this.activeTierIdx = Number.parseInt((e.currentTarget as HTMLElement).dataset.tidx ?? '0', 10);
        this.render();
      });
    });

    this.overlayEl.querySelector('.sys-open-comp')?.addEventListener('click', (e) => {
      const cid = (e.currentTarget as HTMLElement).dataset.cid;
      if (cid) {
        this.close();
        this.onOpenComponent(cid);
      }
    });

    this.overlayEl.querySelector('.sys-run-trace')?.addEventListener('click', () => {
      this.animateRoundtrip(model.tiers);
    });

    this.overlayEl.querySelector('.sys-export')?.addEventListener('click', () => {
      this.downloadSystemSvg(model);
    });
  }

  /** Animates a request flowing down L5 -> L1 (hardware) and bubbling back up L1 -> L5. */
  private animateRoundtrip(tiers: AbstractionTier[]): void {
    const sequence = [0, 1, 2, 3, 4, 3, 2, 1, 0];
    sequence.forEach((tierIdx, step) => {
      window.setTimeout(() => {
        const rows = this.overlayEl.querySelectorAll('.sys-tier-row');
        if (rows.length === 0) return;
        rows.forEach((r, i) => r.classList.toggle('is-pulsing', i === tierIdx));
        const activeRow = rows[tierIdx];
        if (activeRow) {
          animate(activeRow, { scale: [1, 1.02, 1], duration: 260, ease: 'outBack' });
        }
        if (tiers[tierIdx]) {
          this.activeTierIdx = tierIdx;
        }
      }, step * 210);
    });
  }

  private downloadSystemSvg(model: ExternalSystemModel): void {
    const tierH = 54;
    const gap = 12;
    const totalH = 56 + model.tiers.length * (tierH + gap);
    const body = model.tiers
      .map((t, idx) => {
        const y = 44 + idx * (tierH + gap);
        return `
          <rect x="16" y="${y}" width="648" height="${tierH}" rx="8" fill="#0f172a" stroke="${t.accent}" stroke-width="1.5" />
          <text x="28" y="${y + 20}" fill="${t.accent}" font-family="monospace" font-size="11" font-weight="800">L${t.level}: ${escapeHtml(t.name)}</text>
          <text x="28" y="${y + 39}" fill="#94a3b8" font-family="monospace" font-size="9.5">In: ${escapeHtml(t.ingressProtocol)} | Proc: ${escapeHtml(t.processorMechanic)} | Out: ${escapeHtml(t.egressOutput)}</text>
        `;
      })
      .join('\n');

    const svg = [
      `<?xml version="1.0" encoding="UTF-8"?>`,
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 ${totalH}" width="1020" height="${Math.round(totalH * 1.5)}">`,
      `  <rect width="680" height="${totalH}" rx="12" fill="#060913" />`,
      `  <text x="16" y="26" fill="${model.accent}" font-family="Inter, sans-serif" font-size="13" font-weight="800">${escapeHtml(model.title)}</text>`,
      body,
      `</svg>`
    ].join('\n');

    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `agentviz-system-${model.id}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }
}
