import type { SystemLayer } from '../core/types';

export interface VisualPartSpec {
  id: string;
  title: string;
  layer: SystemLayer;
  purpose: string;
  realityNote: string;
  accent: string;
  renderSvgBody: () => string;
  animateSvg: (svgEl: SVGSVGElement) => void;
}
