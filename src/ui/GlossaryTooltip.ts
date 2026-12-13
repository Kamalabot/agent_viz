/**
 * ============================================================================
 * MODULE: src/ui/GlossaryTooltip.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Global zero-context-switching tooltip controller. Uses event delegation on
 * `document` so any `<span class="concept-chip" data-concept="...">` rendered
 * anywhere in the Swimlanes, Memory header, Step Banner, or Inspector instantly
 * displays a rich educational popover on hover or keyboard focus.
 *
 * INTERACTIVE BRIDGE TO MICRO-SIMULATIONS:
 * Hovering a term shows:
 *   1. Plain-English Summary
 *   2. Exact Byte/Token Mechanics
 *   3. Why It Matters
 *   4. Optional `[▶ Watch Mechanism Sim]` button if `entry.microSim` exists
 *
 * HOVER STABILITY:
 * A short 180ms close delay lets the user move their pointer from the
 * underlined term onto the floating tooltip card to click `[▶ Watch Sim]`
 * without the tooltip vanishing prematurely.
 * ============================================================================
 */

import { CONCEPT_GLOSSARY, escapeHtml } from '../core/glossary';
import type { MicroSimId } from '../core/types';

export class GlossaryTooltip {
  private el: HTMLElement;
  private hideTimer: number | null = null;
  private onOpenMicroSim: (simId: MicroSimId) => void;

  constructor(overlayRoot: HTMLElement, onOpenMicroSim: (simId: MicroSimId) => void) {
    this.onOpenMicroSim = onOpenMicroSim;
    this.el = document.createElement('div');
    this.el.className = 'glossary-tooltip';
    this.el.hidden = true;
    this.el.setAttribute('role', 'tooltip');
    overlayRoot.appendChild(this.el);

    this.bindEvents();
  }

  private bindEvents(): void {
    document.addEventListener('mouseover', (e) => {
      const chip = (e.target as HTMLElement | null)?.closest('.concept-chip') as HTMLElement | null;
      if (chip?.dataset.concept) {
        this.cancelHide();
        this.showForElement(chip, chip.dataset.concept);
      }
    });

    document.addEventListener('mouseout', (e) => {
      const chip = (e.target as HTMLElement | null)?.closest('.concept-chip');
      if (chip) {
        this.scheduleHide();
      }
    });

    document.addEventListener('focusin', (e) => {
      const chip = (e.target as HTMLElement | null)?.closest('.concept-chip') as HTMLElement | null;
      if (chip?.dataset.concept) {
        this.cancelHide();
        this.showForElement(chip, chip.dataset.concept);
      }
    });

    document.addEventListener('focusout', (e) => {
      const chip = (e.target as HTMLElement | null)?.closest('.concept-chip');
      if (chip) {
        this.scheduleHide();
      }
    });

    this.el.addEventListener('mouseenter', () => this.cancelHide());
    this.el.addEventListener('mouseleave', () => this.scheduleHide());
  }

  /** Programmatically opens a concept tooltip near the top-center (for URL `?concept=...`). */
  showByConceptId(conceptId: string): void {
    const entry = CONCEPT_GLOSSARY[conceptId];
    if (!entry) return;
    this.renderCard(entry);
    this.el.hidden = false;
    this.el.style.left = `${Math.max(16, window.innerWidth / 2 - 170)}px`;
    this.el.style.top = '58px';
  }

  private showForElement(anchor: HTMLElement, conceptId: string): void {
    const entry = CONCEPT_GLOSSARY[conceptId];
    if (!entry) return;

    this.renderCard(entry);
    this.el.hidden = false;

    const rect = anchor.getBoundingClientRect();
    const cardWidth = 340;
    const cardHeight = this.el.offsetHeight || 190;

    // Clamp horizontally & flip vertically if too close to bottom edge.
    const left = Math.max(12, Math.min(window.innerWidth - cardWidth - 12, rect.left));
    const preferBelow = rect.bottom + 8 + cardHeight < window.innerHeight - 12;
    const top = preferBelow ? rect.bottom + 8 : Math.max(12, rect.top - cardHeight - 8);

    this.el.style.left = `${left}px`;
    this.el.style.top = `${top}px`;
  }

  private renderCard(entry: (typeof CONCEPT_GLOSSARY)[string]): void {
    const simButton = entry.microSim
      ? `<button class="gt-sim-btn" data-sim="${entry.microSim}" type="button">▶ Watch Live ${escapeHtml(entry.microSim.replace(/_/g, ' '))} Sim</button>`
      : '';

    this.el.innerHTML = `
      <div class="gt-head">
        <span class="gt-cat">${escapeHtml(entry.category)}</span>
        <button class="gt-close" type="button" aria-label="Close tooltip">✕</button>
      </div>
      <div class="gt-term">${escapeHtml(entry.term)}</div>
      <div class="gt-summary">${escapeHtml(entry.summary)}</div>
      <div class="gt-row"><strong>Data Mechanics:</strong> ${escapeHtml(entry.mechanics)}</div>
      <div class="gt-row"><strong>Why It Matters:</strong> ${escapeHtml(entry.whyItMatters)}</div>
      ${simButton}
    `;

    this.el.querySelector('.gt-close')?.addEventListener('click', () => {
      this.el.hidden = true;
    });
    this.el.querySelector('.gt-sim-btn')?.addEventListener('click', (e) => {
      const simId = (e.currentTarget as HTMLElement).dataset.sim as MicroSimId | undefined;
      if (simId) {
        this.el.hidden = true;
        this.onOpenMicroSim(simId);
      }
    });
  }

  private scheduleHide(): void {
    this.cancelHide();
    this.hideTimer = window.setTimeout(() => {
      this.el.hidden = true;
    }, 180);
  }

  private cancelHide(): void {
    if (this.hideTimer !== null) {
      window.clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }
  }
}
