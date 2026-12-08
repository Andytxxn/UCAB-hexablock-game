import { View } from 'react-native';
import {
  GestureDetector,
  useCompetingGestures,
  usePanGesture,
  useTapGesture,
} from 'react-native-gesture-handler';
import Svg, { G, Text as SvgText } from 'react-native-svg';

import type { GameView } from '@/presentation/viewmodel/game-view';
import { Gesture, Swipe } from '@/presentation/viewmodel/gesture';

import { HexCell } from './hex-cell';
import { HexLayout, Point } from './hex-layout';

type Props = {
  view: GameView;
  onGesture: (gesture: Gesture) => void;
  /** Centre-to-corner size of a cell, in pixels. */
  cellSize?: number;
  /**
   * The board was touched and let go without moving, at this window point. Only the point: which cell it is
   * comes from the same geometry as a dropped piece (PlayArea and PieceDrag), never from a calculation here.
   */
  onTapAt?: (window: Point) => void;
};

const BORDER_COLOR = '#B9B1A5';
const TEXT_COLOR = '#3A332B';

/**
 * Draws any GameView as hexagons and reports what the player does on it. It knows no variant: each cell
 * comes with its text and colour, every swipe goes out as a Gesture for the variant's mapper to read, and a tap
 * goes out as its window point. The swipe and the tap compete: a touch that moves is a swipe.
 */
export function BoardRenderer({ view, onGesture, cellSize = 36, onTapAt }: Props) {
  const layout = new HexLayout(cellSize);
  const { width, height, origin } = layout.bounds(view.cells.map((cell) => cell.coord));

  // gesture-handler 3 (hook API). JS callbacks, not worklets: the view model lives on the JS thread.
  const pan = usePanGesture({
    disableReanimated: true,
    onDeactivate: (e) => {
      if (e.canceled) return;
      // Screen y grows downwards; Swipe's angle has y up.
      const angle = Math.atan2(-e.translationY, e.translationX);
      onGesture(new Swipe(angle, Math.hypot(e.translationX, e.translationY)));
    },
  });
  const tap = useTapGesture({
    disableReanimated: true,
    onActivate: (e) => onTapAt?.({ x: e.absoluteX, y: e.absoluteY }),
  });
  const gesture = useCompetingGestures(pan, tap);

  return (
    <GestureDetector gesture={gesture} touchAction="none" userSelect="none">
      <View accessibilityLabel="board">
        <Svg width={width} height={height}>
          {view.cells.map((cell) => {
            const pixel = layout.toPixel(cell.coord);
            const center = { x: pixel.x + origin.x, y: pixel.y + origin.y };
            return (
              <G key={cell.coord.key}>
                <HexCell
                  layout={layout}
                  center={center}
                  color={cell.color}
                  layers={cell.layers}
                  stroke={BORDER_COLOR}
                  strokeWidth={2}
                />
                {cell.label !== '' && (
                  <SvgText
                    x={center.x}
                    y={center.y}
                    fill={TEXT_COLOR}
                    fontSize={cellSize * 0.5}
                    fontWeight="bold"
                    textAnchor="middle"
                    alignmentBaseline="central"
                  >
                    {cell.label}
                  </SvgText>
                )}
              </G>
            );
          })}
        </Svg>
      </View>
    </GestureDetector>
  );
}
