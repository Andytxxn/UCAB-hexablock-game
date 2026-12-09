import { G, Polygon } from 'react-native-svg';

import { HexLayout, Point } from './hex-layout';

type Props = {
  layout: HexLayout;
  center: Point;
  color: string;
  /** Colours bottom to top: drawn as a stack of tokens instead of `color`. */
  layers?: readonly string[];
  stroke: string;
  strokeWidth: number;
};

/** How much darker a token's side is than its face: black laid over the side at this opacity. */
const SIDE_SHADE = 0.25;

const toPoints = (points: readonly Point[]) => points.map((p) => `${p.x},${p.y}`).join(' ');

/**
 * One hexagon inside an Svg, for the board, the tray and the dragged piece alike: filled with `color`, or, with
 * `layers`, a stack of tokens. Each token is a hexagon one token thickness above the one under it, with a darker
 * side band below its face; the bottom token sits on the cell itself. Drawn bottom up, so each face covers the
 * token under it. The geometry is HexLayout's (`stack`, `side`).
 */
export function HexCell({ layout, center, color, layers, stroke, strokeWidth }: Props) {
  if (!layers || layers.length === 0) {
    const outline = toPoints(layout.corners(center));
    return <Polygon points={outline} fill={color} stroke={stroke} strokeWidth={strokeWidth} />;
  }
  const thickness = layout.tokenThickness(layers.length);
  return (
    <G>
      {layout.stack(center, layers.length).map((face, i) => {
        const side = toPoints(layout.side(face, thickness));
        return (
          <G key={i}>
            <Polygon points={side} fill={layers[i]} />
            <Polygon points={side} fill="#000000" fillOpacity={SIDE_SHADE} />
            <Polygon
              points={toPoints(layout.corners(face))}
              fill={layers[i]}
              stroke={stroke}
              strokeWidth={strokeWidth}
            />
          </G>
        );
      })}
    </G>
  );
}
