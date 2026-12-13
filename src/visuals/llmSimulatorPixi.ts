/**
 * ============================================================================
 * MODULE: src/visuals/llmSimulatorPixi.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Dedicated HiDPI **PixiJS v8 Interactive LLM Pipeline & Hardware Simulator**
 * visualizing every internal stage inside Layer 4:
 *   1. BPE Subword Tokenizer (`"fix jwt_expiry()"`)
 *   2. Integer Token IDs (`4129`, `38912`, `8821`)
 *   3. Embeddings + RoPE Vectors
 *   4. RadixAttention Tree + PagedAttention GPU HBM Blocks
 *   5. Prefill / Decode + Logits & Softmax ($T=0.2$)
 *   6. SSE Detokenizer (`tool_use` JSON stream)
 *
 * ANIMATED PULSES:
 * A glowing pulse orb rides continuously across columns `1 -> 6` in the PixiJS
 * `Ticker` loop, highlighting the active pipeline stage cleanly.
 * ============================================================================
 */

import { Application, Container, Graphics } from 'pixi.js';
import { createHiDpiPixiApp, makeCrispMono } from '../shapes/pixiHelpers';

export class LlmPipelinePixiSimulator {
  private app: Application | null = null;
  private root = new Container();
  private pulseOrb = new Graphics();
  private dpr = 2;
  private colCenters: number[] = [];
  private pulseProgress = 0;

  async mount(host: HTMLElement, activeStageIdx: number): Promise<void> {
    this.destroy();
    const { app, dpr } = await createHiDpiPixiApp(host);
    this.app = app;
    this.dpr = dpr;
    host.innerHTML = '';
    host.appendChild(app.canvas);

    app.stage.addChild(this.root);
    app.stage.addChild(this.pulseOrb);

    this.draw(activeStageIdx);

    app.ticker.add((ticker) => {
      const dt = Math.min(0.05, ticker.deltaMS / 1000);
      this.pulseProgress = (this.pulseProgress + dt * 0.45) % 1;
      if (this.colCenters.length >= 2) {
        const startX = this.colCenters[0];
        const endX = this.colCenters[this.colCenters.length - 1];
        const x = startX + (endX - startX) * this.pulseProgress;
        this.pulseOrb.clear();
        this.pulseOrb.circle(Math.round(x), 18, 5).fill({ color: 0x38bdf8, alpha: 0.95 });
        this.pulseOrb.circle(Math.round(x), 18, 10).fill({ color: 0x38bdf8, alpha: 0.24 });
      }
    });
  }

  draw(highlightIdx: number): void {
    if (!this.app) return;
    this.root.removeChildren();
    this.colCenters = [];

    const w = Math.max(500, Math.round(this.app.renderer.width / this.dpr));
    const h = Math.max(245, Math.round(this.app.renderer.height / this.dpr));

    const cols = ['1. Tokenizer', '2. Int IDs', '3. Vec+RoPE', '4. Radix+HBM', '5. Logits', '6. SSE Out'];
    const colors = [0x38bdf8, 0x818cf8, 0x2dd4bf, 0x34d399, 0xc084fc, 0xfacc15];
    const colW = Math.floor((w - 28) / 6);

    cols.forEach((name, i) => {
      const cx = 14 + i * colW;
      this.colCenters.push(Math.round(cx + (colW - 8) / 2));

      const isActive =
        (highlightIdx === 0 && (i === 0 || i === 1)) ||
        (highlightIdx === 1 && (i === 1 || i === 2)) ||
        (highlightIdx === 2 && i === 3) ||
        (highlightIdx === 3 && i === 4) ||
        (highlightIdx === 4 && i === 5);

      const box = new Graphics();
      box
        .roundRect(cx, 28, colW - 8, h - 38, 8)
        .fill({ color: colors[i], alpha: isActive ? 0.16 : 0.05 })
        .stroke({ width: isActive ? 2 : 1, color: colors[i], alpha: isActive ? 0.96 : 0.35 });
      this.root.addChild(box);

      const hdr = makeCrispMono(name, colors[i], 10, this.dpr, true);
      hdr.x = cx + 7;
      hdr.y = 35;
      this.root.addChild(hdr);

      const bw = colW - 22;
      if (i === 0) {
        ['"fix"', '"_jwt"', '"_exp"'].forEach((tok, r) => {
          const g = new Graphics();
          g.roundRect(cx + 7, 60 + r * 40, bw, 26, 5)
            .fill({ color: 0x0c4a6e, alpha: 0.92 })
            .stroke({ width: 1, color: 0x38bdf8 });
          this.root.addChild(g);
          const t = makeCrispMono(tok, 0xe0f2fe, 10.5, this.dpr);
          t.x = cx + 14;
          t.y = 66 + r * 40;
          this.root.addChild(t);
        });
      } else if (i === 1) {
        ['4129', '38912', '8821'].forEach((id, r) => {
          const g = new Graphics();
          g.roundRect(cx + 7, 60 + r * 40, bw, 26, 13)
            .fill({ color: 0x1e1b4b, alpha: 0.92 })
            .stroke({ width: 1, color: 0x818cf8 });
          this.root.addChild(g);
          const t = makeCrispMono(id, 0xc7d2fe, 10.5, this.dpr, true);
          t.x = cx + 14;
          t.y = 66 + r * 40;
          this.root.addChild(t);
        });
      } else if (i === 2) {
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 4; c++) {
            const cellW = Math.max(6, Math.floor(bw / 4) - 2);
            const g = new Graphics();
            g.roundRect(cx + 7 + c * (cellW + 2), 62 + r * 40, cellW, 22, 3).fill({
              color: c % 2 === 0 ? 0x2dd4bf : 0x38bdf8,
              alpha: 0.35 + ((r + c) % 3) * 0.25
            });
            this.root.addChild(g);
          }
        }
      } else if (i === 3) {
        const kv = new Graphics();
        kv.roundRect(cx + 7, 60, bw, 56, 6)
          .fill({ color: 0x052e16, alpha: 0.92 })
          .stroke({ width: 1.5, color: 0x34d399 });
        this.root.addChild(kv);
        const kvl = makeCrispMono('Radix KV\nHBM Pages', 0x6ee7b7, 9.5, this.dpr, true);
        kvl.x = cx + 12;
        kvl.y = 70;
        this.root.addChild(kvl);

        const qk = new Graphics();
        qk.roundRect(cx + 7, 126, bw, 44, 6)
          .fill({ color: 0x4c1d95, alpha: 0.92 })
          .stroke({ width: 1.5, color: 0xc084fc });
        this.root.addChild(qk);
        const qkl = makeCrispMono('Prefill QK', 0xf3e8ff, 9.5, this.dpr);
        qkl.x = cx + 12;
        qkl.y = 140;
        this.root.addChild(qkl);
      } else if (i === 4) {
        const probs = [
          { lbl: 'tool .84', pct: 0.88, col: 0x34d399 },
          { lbl: 'ret  .11', pct: 0.35, col: 0x818cf8 },
          { lbl: 'if   .05', pct: 0.18, col: 0x64748b }
        ];
        probs.forEach((p, r) => {
          const g = new Graphics();
          g.roundRect(cx + 7, 62 + r * 38, Math.max(10, Math.round(bw * p.pct)), 14, 4).fill({ color: p.col, alpha: 0.88 });
          this.root.addChild(g);
          const t = makeCrispMono(p.lbl, 0xf1f5f9, 9, this.dpr);
          t.x = cx + 7;
          t.y = 79 + r * 38;
          this.root.addChild(t);
        });
      } else if (i === 5) {
        const g = new Graphics();
        g.roundRect(cx + 7, 64, bw, 94, 8)
          .fill({ color: 0x422006, alpha: 0.88 })
          .stroke({ width: 1.5, color: 0xfacc15 });
        this.root.addChild(g);
        const t = makeCrispMono('SSE\ntool_use\nJSON\nStream', 0xfef08a, 10, this.dpr, true);
        t.x = cx + 13;
        t.y = 74;
        this.root.addChild(t);
      }
    });
  }

  destroy(): void {
    if (this.app) {
      this.app.destroy(true);
      this.app = null;
    }
  }
}
