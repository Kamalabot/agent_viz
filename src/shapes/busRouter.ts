/**
 * ============================================================================
 * MODULE: src/shapes/busRouter.ts
 * ============================================================================
 *
 * ARCHITECTURAL ROLE:
 * Solves the misleading overlapping-arrows problem seen on multi-column
 * architecture diagrams!
 *
 * ROUTING RULES:
 *   1. ADJACENT LAYER HOP (`|colDelta| === 1`):
 *      Connects directly across the vertical gutter between columns using a
 *      smooth S-curve from Sender Port (right edge) to Receiver Port (left
 *      edge)—zero card crossing!
 *   2. LONG-DISTANCE HOP (`|colDelta| >= 2` or backwards jump `colDelta < 0`):
 *      Routes cleanly *above* all layer cards via the **Top Interconnect Bus**
 *      (for forward jumps) or *below* all layer cards via the **Bottom Return
 *      Bus** (for return streams, tool results, & backend writes), assigning
 *      deterministic track lanes (`busTrackOffset`) so parallel lines never stack!
 * ============================================================================
 */

export interface NodePortCoords {
  colIndex: number;
  leftX: number;
  rightX: number;
  centerX: number;
  receiverY: number;
  processorY: number;
  senderY: number;
}

export interface BusRouteResult {
  d: string;
  labelX: number;
  labelY: number;
  channel: 'gutter' | 'top-bus' | 'bottom-bus';
}

/**
 * Computes a clean, non-overlapping SVG path between any two layer nodes.
 *
 * @param from - Port coordinates of the source node.
 * @param to - Port coordinates of the destination node.
 * @param stageTopBusY - Y coordinate inside the top bus gutter above cards.
 * @param stageBottomBusY - Y coordinate inside the bottom bus gutter below cards.
 * @param laneIndex - Track index separating parallel bus lines vertically.
 */
export function computeInterLayerRoute(
  from: NodePortCoords,
  to: NodePortCoords,
  stageTopBusY: number,
  stageBottomBusY: number,
  laneIndex = 0
): BusRouteResult {
  const colDelta = to.colIndex - from.colIndex;

  // Case 1: Adjacent columns -> direct smooth S-curve right across the gutter.
  if (Math.abs(colDelta) === 1) {
    const startX = colDelta > 0 ? from.rightX : from.leftX;
    const startY = from.senderY;
    const endX = colDelta > 0 ? to.leftX : to.rightX;
    const endY = to.receiverY;
    const midX = (startX + endX) / 2;
    return {
      d: `M ${startX} ${startY} C ${midX} ${startY}, ${midX} ${endY}, ${endX} ${endY}`,
      labelX: midX,
      labelY: (startY + endY) / 2 - 14,
      channel: 'gutter'
    };
  }

  // Case 2: Same column (internal loop) -> neat right-side arc.
  if (colDelta === 0) {
    const x = from.rightX;
    const y1 = from.senderY;
    const y2 = to.receiverY;
    const bulge = x + 22;
    return {
      d: `M ${x} ${y1} C ${bulge} ${y1}, ${bulge} ${y2}, ${x} ${y2}`,
      labelX: bulge + 8,
      labelY: (y1 + y2) / 2,
      channel: 'gutter'
    };
  }

  // Case 3: Multi-column jump -> exit cleanly into Top Bus (forward) or Bottom Bus (return).
  const useTopBus = colDelta > 0;
  const trackStep = (laneIndex % 4) * 7;
  const busY = useTopBus
    ? Math.max(10, stageTopBusY + trackStep)
    : stageBottomBusY - trackStep;

  const startX = from.centerX + (useTopBus ? 10 : -10);
  const startY = useTopBus ? Math.max(14, from.senderY - 12) : from.senderY + 12;
  const endX = to.centerX + (useTopBus ? -10 : 10);
  const endY = useTopBus ? Math.max(14, to.receiverY - 12) : to.receiverY + 12;

  const r = 10;
  const dir = endX >= startX ? 1 : -1;

  // Rounded-corner Manhattan bus track: vertical stub -> rounded corner -> horizontal bus -> corner -> drop to target.
  const cornerStartY = useTopBus ? busY + r : busY - r;
  const cornerEndY = useTopBus ? busY + r : busY - r;
  const d = [
    `M ${startX} ${startY}`,
    `L ${startX} ${cornerStartY}`,
    `Q ${startX} ${busY} ${startX + r * dir} ${busY}`,
    `L ${endX - r * dir} ${busY}`,
    `Q ${endX} ${busY} ${endX} ${cornerEndY}`,
    `L ${endX} ${endY}`
  ].join(' ');

  return {
    d,
    labelX: (startX + endX) / 2,
    labelY: useTopBus ? busY - 6 : busY + 13,
    channel: useTopBus ? 'top-bus' : 'bottom-bus'
  };
}
