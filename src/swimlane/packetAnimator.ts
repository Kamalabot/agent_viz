/**
 * ============================================================================
 * MODULE: src/swimlane/packetAnimator.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Drives crisp, non-overlapping Anime.js v4 packet flight along routed SVG
 * bus paths (`busRouter.ts`), anchoring the floating protocol badge cleanly
 * outside layer cards and emitting a glowing arrival shockwave on target entry.
 * ============================================================================
 */

import { animate, createTimeline } from 'animejs';
import { PACKET_COLORS, type PacketType } from '../core/types';

export interface PacketFlightParams {
  pathEl: SVGPathElement;
  packetGroup: SVGGElement;
  packetOrb: SVGCircleElement;
  packetGlow: SVGCircleElement;
  packetLabel: SVGTextElement;
  targetPulseRing: SVGCircleElement | null;
  packetType: PacketType;
  protocolText: string;
  speedMultiplier: number;
  labelAbove: boolean;
}

export class PacketAnimator {
  private activeTimeline: ReturnType<typeof createTimeline> | null = null;

  stop(): void {
    if (this.activeTimeline) {
      this.activeTimeline.pause();
      this.activeTimeline = null;
    }
  }

  flyPacket(params: PacketFlightParams): void {
    this.stop();

    const {
      pathEl,
      packetGroup,
      packetOrb,
      packetGlow,
      packetLabel,
      targetPulseRing,
      packetType,
      protocolText,
      speedMultiplier,
      labelAbove
    } = params;

    const totalLen = pathEl.getTotalLength();
    if (!Number.isFinite(totalLen) || totalLen <= 1) {
      packetGroup.setAttribute('opacity', '0');
      return;
    }

    const color = PACKET_COLORS[packetType] ?? '#38bdf8';
    packetOrb.setAttribute('fill', color);
    packetGlow.setAttribute('fill', color);
    packetLabel.textContent = protocolText;

    const pillWrap = packetGroup.querySelector('.packet-pill-wrap') as SVGGElement | null;
    if (pillWrap) {
      pillWrap.setAttribute('transform', `translate(-52, ${labelAbove ? -29 : 13})`);
    }

    const startPt = pathEl.getPointAtLength(0);
    packetGroup.setAttribute('transform', `translate(${startPt.x}, ${startPt.y})`);
    packetGroup.setAttribute('opacity', '1');

    const proxy = { progress: 0 };
    const flightDuration = Math.max(280, Math.round(740 / speedMultiplier));

    try {
      const tl = createTimeline({
        autoplay: true,
        defaults: { ease: 'inOutCubic' }
      });

      tl.add(proxy, {
        progress: 1,
        duration: flightDuration,
        onUpdate: () => {
          const pt = pathEl.getPointAtLength(proxy.progress * totalLen);
          packetGroup.setAttribute('transform', `translate(${pt.x}, ${pt.y})`);
        },
        onComplete: () => {
          if (targetPulseRing) {
            this.triggerArrivalRipple(targetPulseRing, color, speedMultiplier);
          }
        }
      });

      this.activeTimeline = tl;
    } catch {
      const endPt = pathEl.getPointAtLength(totalLen);
      packetGroup.setAttribute('transform', `translate(${endPt.x}, ${endPt.y})`);
    }
  }

  private triggerArrivalRipple(ring: SVGCircleElement, color: string, speedMultiplier: number): void {
    const ripple = { r: 8, opacity: 0.9 };
    ring.setAttribute('stroke', color);
    ring.setAttribute('opacity', '0.9');

    animate(ripple, {
      r: 32,
      opacity: 0,
      duration: Math.max(220, Math.round(480 / speedMultiplier)),
      ease: 'outExpo',
      onUpdate: () => {
        ring.setAttribute('r', ripple.r.toFixed(1));
        ring.setAttribute('opacity', ripple.opacity.toFixed(2));
      }
    });
  }
}
