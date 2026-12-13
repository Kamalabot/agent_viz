/**
 * ============================================================================
 * MODULE: src/ui/GuidedTour.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Bulletproof External Tutor & Interactive Guided Tour mounted inside its own
 * `#tour-root` container (completely isolated from `#overlay-root` so modal
 * dialogs never wipe out the tour DOM!).
 *
 * ASYNC LAYOUT SAFETY:
 * Awaits trace loading & workspace mode switching (`flow` | `lab` | `compare`)
 * before calling `getBoundingClientRect()`, ensuring the spotlight ring lands
 * accurately on every UI target.
 * ============================================================================
 */

import { escapeHtml } from '../core/glossary';
import type { ArchetypeId } from '../core/types';

export type WorkspaceMode = 'flow' | 'lab' | 'compare';

interface TourStop {
  targetSelector: string;
  title: string;
  tutorNote: string;
  mode?: WorkspaceMode;
  switchArchetype?: ArchetypeId;
  jumpStep?: number;
}

const TOUR_STOPS: TourStop[] = [
  {
    targetSelector: '#top-hud',
    title: '1. Command Bar, Archetypes & Workspace Modes',
    tutorNote:
      'Switch among 5 architectures (IDE, Coder, Auto, Hermes, Swarm), switch main views (Flow | 🧪 Lab | ⇄ Compare), or open Systems Atlas (🌐), Execution Stacks (⚡), and 25 Exportable SVG Parts (🧩).',
    mode: 'flow'
  },
  {
    targetSelector: '#swimlane-pane',
    title: '2. Auto-Focused 7-Layer Data Flow (Sender -> Bus -> Receiver)',
    tutorNote:
      'Inactive layers auto-collapse into sleek 34px rails so active communicating layers have generous space for glowing packets. Every layer shows its Receiver, Processor Pipeline, and Sender—click any header to expand deep internals!',
    mode: 'flow'
  },
  {
    targetSelector: '#memory-pane',
    title: '3. Working Memory Ingress Stream & KV Cache',
    tutorNote:
      'Watch animated Bezier streams carry tokens directly from the 7-port Ingress Source Rail into context blocks. Click any block or port to inspect its purpose, or try Swarm (5) to see isolated per-worker Context Cards.',
    mode: 'flow'
  },
  {
    targetSelector: '#main-lab-pane',
    title: '4. Full-Stage Mechanism Lab',
    tutorNote:
      'Mechanism Lab now owns the spacious main workspace! Explore interlocking parts (RadixAttention GPU HBM, ConPTY VT100, SQLite -wal/-shm + FTS5, Firecracker MicroVM) and export standalone SVGs.',
    mode: 'lab'
  },
  {
    targetSelector: '#main-compare-pane',
    title: '5. Live Side-by-Side Architecture Comparator',
    tutorNote:
      'Pick any two systems (System A vs System B) and scrub the timeline slider simultaneously to compare token growth, KV cache reuse, 7-layer heatmaps, and OS/Security boundaries.',
    mode: 'compare'
  },
  {
    targetSelector: '#inspector-drawer',
    title: '6. Inspector: Narrative, Code Walkthrough & Trace JSON',
    tutorNote:
      'Return to Flow mode and press I (or click Inspector) to explore rich Architecture Narratives, live TypeScript Code Walkthroughs, OS/Backend event logs, or edit custom Trace JSON saved in localStorage.',
    mode: 'flow',
    switchArchetype: 'hermes-harness',
    jumpStep: 4
  }
];

export class GuidedTour {
  private tourRoot: HTMLElement;
  private cardEl: HTMLElement;
  private spotlightEl: HTMLElement;
  private currentIdx = 0;
  private active = false;
  private onNavigate: (opts: {
    mode?: WorkspaceMode;
    archetype?: ArchetypeId;
    step?: number;
    openInspector?: boolean;
  }) => Promise<void>;
  private getShareUrl: () => string;

  constructor(
    tourRoot: HTMLElement,
    onNavigate: (opts: {
      mode?: WorkspaceMode;
      archetype?: ArchetypeId;
      step?: number;
      openInspector?: boolean;
    }) => Promise<void>,
    getShareUrl: () => string
  ) {
    this.tourRoot = tourRoot;

    this.spotlightEl = document.createElement('div');
    this.spotlightEl.className = 'tour-spotlight';
    this.spotlightEl.hidden = true;

    this.cardEl = document.createElement('div');
    this.cardEl.className = 'tour-card';
    this.cardEl.hidden = true;

    this.tourRoot.appendChild(this.spotlightEl);
    this.tourRoot.appendChild(this.cardEl);

    this.onNavigate = onNavigate;
    this.getShareUrl = getShareUrl;

    window.addEventListener('resize', () => {
      if (this.active) this.positionCurrentStop();
    });

    window.addEventListener('keydown', (e) => {
      if (this.active && e.key === 'Escape') {
        this.stop();
      }
    });
  }

  start(startIndex = 0): void {
    this.active = true;
    this.currentIdx = Math.max(0, Math.min(startIndex, TOUR_STOPS.length - 1));
    void this.renderStop();
  }

  stop(): void {
    this.active = false;
    this.spotlightEl.hidden = true;
    this.cardEl.hidden = true;
  }

  isActive(): boolean {
    return this.active;
  }

  private async renderStop(): Promise<void> {
    if (!this.active) return;
    const stop = TOUR_STOPS[this.currentIdx];

    await this.onNavigate({
      mode: stop.mode,
      archetype: stop.switchArchetype,
      step: stop.jumpStep,
      openInspector: stop.targetSelector === '#inspector-drawer'
    });

    // Give layout one frame to reflect mode/inspector changes cleanly before measuring rects.
    window.setTimeout(() => {
      if (this.active) {
        this.positionCurrentStop();
      }
    }, 80);
  }

  private positionCurrentStop(): void {
    if (!this.active) return;
    const stop = TOUR_STOPS[this.currentIdx];
    const target = document.querySelector(stop.targetSelector) as HTMLElement | null;

    if (target && !target.hidden) {
      const r = target.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        this.spotlightEl.hidden = false;
        this.spotlightEl.style.left = `${Math.max(4, Math.round(r.left - 3))}px`;
        this.spotlightEl.style.top = `${Math.max(4, Math.round(r.top - 3))}px`;
        this.spotlightEl.style.width = `${Math.min(window.innerWidth - 8, Math.round(r.width + 6))}px`;
        this.spotlightEl.style.height = `${Math.min(window.innerHeight - 8, Math.round(r.height + 6))}px`;

        const preferBelow = r.bottom + 185 < window.innerHeight;
        const cardTop = preferBelow
          ? Math.round(r.bottom + 10)
          : Math.max(54, Math.round(r.top - 178));
        const cardLeft = Math.max(16, Math.min(window.innerWidth - 396, Math.round(r.left + 14)));
        this.cardEl.style.top = `${cardTop}px`;
        this.cardEl.style.left = `${cardLeft}px`;
      } else {
        this.centerFallback();
      }
    } else {
      this.centerFallback();
    }

    this.cardEl.hidden = false;
    this.cardEl.innerHTML = `
      <div class="tour-head">
        <span class="tour-badge">GUIDED TOUR · ${this.currentIdx + 1}/${TOUR_STOPS.length}</span>
        <button class="tour-close" type="button" aria-label="Close Guided Tour">✕</button>
      </div>
      <div class="tour-title">${escapeHtml(stop.title)}</div>
      <div class="tour-body">${escapeHtml(stop.tutorNote)}</div>
      <div class="tour-foot">
        <button class="btn-ghost tour-copy" type="button" title="Copy URL linking straight to this trace & step">🔗 Copy Tutor Link</button>
        <div class="tour-nav">
          <button class="btn-ghost tour-prev" type="button" ${this.currentIdx === 0 ? 'disabled' : ''}>← Prev</button>
          <button class="btn-primary tour-next" type="button">${this.currentIdx === TOUR_STOPS.length - 1 ? 'Finish ✓' : 'Next →'}</button>
        </div>
      </div>
    `;

    this.cardEl.querySelector('.tour-close')?.addEventListener('click', () => this.stop());
    this.cardEl.querySelector('.tour-prev')?.addEventListener('click', () => {
      if (this.currentIdx > 0) {
        this.currentIdx -= 1;
        void this.renderStop();
      }
    });
    this.cardEl.querySelector('.tour-next')?.addEventListener('click', () => {
      if (this.currentIdx < TOUR_STOPS.length - 1) {
        this.currentIdx += 1;
        void this.renderStop();
      } else {
        this.stop();
      }
    });
    this.cardEl.querySelector('.tour-copy')?.addEventListener('click', async (e) => {
      const btn = e.currentTarget as HTMLButtonElement;
      try {
        await navigator.clipboard.writeText(this.getShareUrl());
        btn.textContent = '✓ Link Copied';
      } catch {
        btn.textContent = 'URL Ready';
      }
    });
  }

  private centerFallback(): void {
    this.spotlightEl.hidden = true;
    this.cardEl.style.top = '72px';
    this.cardEl.style.left = `${Math.max(16, Math.round(window.innerWidth / 2 - 185))}px`;
  }
}
