import { G, Polygon, Text as SvgText } from 'react-native-svg';

import { COLORS } from '@/presentation/theme/colors';
import { FONTS } from '@/presentation/theme/fonts';

import { HexLayout, Point } from './hex-layout';

type Props = {
  layout: HexLayout;
  center: Point;
  color: string;
  /** Colours bottom to top: drawn as a stack of tokens instead of `color`. */
  layers?: readonly string[];
  /** Draws the cell in relief, for a cell that holds something. A stack has its own volume and ignores it. */
  raised?: boolean;
  stroke: string;
  strokeWidth: number;
  /** Written on the cell's top face: the top token of a stack, the cell itself otherwise. Empty for none. */
  label?: string;
};

/** How much darker a token's side is than its face: black laid over the side at this opacity. */
const SIDE_SHADE = 0.25;
/** The same for the lower edge of a raised cell. */
const EDGE_SHADE = 0.22;

const toPoints = (points: readonly Point[]) => points.map((p) => `${p.x},${p.y}`).join(' ');

/** The band along the two lower sides of the hexagon, inside it: its three lower corners and the same moved up. */
function lowerEdge(layout: HexLayout, center: Point): Point[] {
  const [, right, bottom, left] = layout.corners(center);
  const thickness = layout.tokenThickness(1);
  const up = (p: Point): Point => ({ x: p.x, y: p.y - thickness });
  return [right, bottom, left, up(left), up(bottom), up(right)];
}

/**
 * One hexagon inside an Svg, for the board, the tray and the dragged piece alike: filled with `color`, with a
 * darker lower edge when it is `raised` (inside the hexagon, so it takes no more room), or, with
 * `layers`, a stack of tokens. Each token is a hexagon one token thickness above the one under it, with a darker
 * side band below its face; the bottom token sits on the cell itself. Drawn bottom up, so each face covers the
 * token under it. The geometry is HexLayout's (`stack`, `side`). The `label` goes over everything.
 */
export function HexCell(props: Props) {
  const { layout, center, layers, label } = props;
  const top = layout.stack(center, layers?.length || 1).at(-1) ?? center;
  return (
    <G>
      <HexBody {...props} />
      {label !== undefined && label !== '' && (
        <SvgText
          x={top.x}
          y={top.y}
          fill={COLORS.ink}
          fontSize={layout.size * 0.5}
          fontFamily={FONTS.number}
          textAnchor="middle"
          alignmentBaseline="central"
        >
          {label}
        </SvgText>
      )}
    </G>
  );
}

function HexBody({ layout, center, color, layers, raised, stroke, strokeWidth }: Props) {
  if (!layers || layers.length === 0) {
    const outline = toPoints(layout.corners(center));
    if (!raised) {
      return <Polygon points={outline} fill={color} stroke={stroke} strokeWidth={strokeWidth} />;
    }
    const edge = toPoints(lowerEdge(layout, center));
    return (
      <G>
        <Polygon points={outline} fill={color} />
        <Polygon points={edge} fill="#000000" fillOpacity={EDGE_SHADE} />
        <Polygon points={outline} fill="none" stroke={stroke} strokeWidth={strokeWidth} />
      </G>
    );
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
