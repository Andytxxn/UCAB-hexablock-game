import { G, Polygon } from 'react-native-svg';

import { HexLayout, Point } from './hex-layout';

type Props = {
  layout: HexLayout;
  center: Point;
  color: string;
  /** Colours bottom to top: drawn as horizontal bands instead of `color`. */
  layers?: readonly string[];
  stroke: string;
  strokeWidth: number;
};

const toPoints = (points: readonly Point[]) => points.map((p) => `${p.x},${p.y}`).join(' ');

/**
 * One hexagon inside an Svg, for the board, the tray and the dragged piece alike: filled with `color`, or cut into
 * bands of `layers` with the border drawn over them. Bands are polygons, not an SVG clip path, so no id can clash
 * between the several Svgs of one web page.
 */
export function HexCell({ layout, center, color, layers, stroke, strokeWidth }: Props) {
  const outline = toPoints(layout.corners(center));
  if (!layers || layers.length === 0) {
    return <Polygon points={outline} fill={color} stroke={stroke} strokeWidth={strokeWidth} />;
  }
  return (
    <G>
      {layout.bands(center, layers.length).map((band, i) => (
        <Polygon key={i} points={toPoints(band)} fill={layers[i]} />
      ))}
      <Polygon points={outline} fill="none" stroke={stroke} strokeWidth={strokeWidth} />
    </G>
  );
}
