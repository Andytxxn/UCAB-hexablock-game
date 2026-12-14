import { Animated, View } from 'react-native';
import {
  GestureDetector,
  useCompetingGestures,
  usePanGesture,
  useTapGesture,
} from 'react-native-gesture-handler';
import Svg from 'react-native-svg';

import { HexCoord } from '@/domain/hex/hex-coord';
import { useFilm } from '@/presentation/hooks/use-film';
import { COLORS } from '@/presentation/theme/colors';
import type { Flight, GameView } from '@/presentation/viewmodel/game-view';
import { Gesture, Swipe } from '@/presentation/viewmodel/gesture';

import { HexCell } from './hex-cell';
import { boardBounds, HexLayout, Point } from './hex-layout';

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

/** How long each frame of the film of a turn lasts, in milliseconds. */
const FRAME_MS = 220;
/** How high over the straight path a stack of tokens rises when it travels, in cells; a flat cell slides. */
const HOP = 0.9;
/** How far up what leaves the board goes while it fades, in cells. */
const RISE = 0.8;
const OUTLINE = 2;

/**
 * Draws any GameView as hexagons and reports what the player does on it. A view that comes with the film of its
 * turn is shown after it: each frame's board, with what travels in that frame moving over it. It knows no variant: each cell
 * comes with its text and colour, every swipe goes out as a Gesture for the variant's mapper to read, and a tap
 * goes out as its window point. The swipe and the tap compete: a touch that moves is a swipe.
 */
export function BoardRenderer({ view, onGesture, cellSize = 36, onTapAt }: Props) {
  const layout = new HexLayout(cellSize);
  const { width, height, origin } = boardBounds(layout, view);
  const { frame, progress } = useFilm(view.frames, FRAME_MS);
  // Back to front (top of the screen first), so a tall stack never covers the cell in front of it.
  const cells = [...(frame?.cells ?? view.cells)].sort(
    (a, b) => layout.toPixel(a.coord).y - layout.toPixel(b.coord).y,
  );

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
      <View accessibilityLabel="board" style={{ width, height }}>
        <Svg width={width} height={height}>
          {cells.map((cell) => {
            const pixel = layout.toPixel(cell.coord);
            const center = { x: pixel.x + origin.x, y: pixel.y + origin.y };
            return (
              <HexCell
                key={cell.coord.key}
                layout={layout}
                center={center}
                color={cell.color}
                layers={cell.layers}
                raised={cell.raised}
                label={cell.label}
                stroke={COLORS.cellBorder}
                strokeWidth={OUTLINE}
              />
            );
          })}
        </Svg>
        {frame?.flights.map((flight, i) => (
          <FlyingCell key={i} flight={flight} layout={layout} origin={origin} progress={progress} />
        ))}
      </View>
    </GestureDetector>
  );
}

const ONE_CELL = [HexCoord.of(0, 0)];

/**
 * What travels in a frame, drawn as a cell of its own over the board and moved as the frame goes from 0 to 1:
 * straight from one cell to the other when it is flat, hopping over when it is a stack of tokens, and rising while
 * it fades when it leaves the board. Between stacks it starts and lands on top of the tokens that are there.
 */
function FlyingCell({
  flight,
  layout,
  origin,
  progress,
}: {
  flight: Flight;
  layout: HexLayout;
  /** Where the centre of board cell (0, 0) is in the board's box. */
  origin: Point;
  progress: Animated.Value;
}) {
  const box = layout.bounds(ONE_CELL, true);
  const tokens = flight.layers?.length ?? 1;
  /** The centre of the bottom of what travels when it sits on `under` tokens of the cell at `coord`. */
  const restingOn = (coord: HexCoord, under = 0): Point => {
    const pixel = layout.toPixel(coord);
    return {
      x: pixel.x + origin.x,
      y: pixel.y + origin.y - under * layout.tokenThickness(under + tokens),
    };
  };
  const start = restingOn(flight.from, flight.fromHeight);
  const end = flight.to
    ? restingOn(flight.to, flight.toHeight)
    : { x: start.x, y: start.y - RISE * layout.size };
  const hop = flight.to && flight.layers ? HOP * layout.size : 0;

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        // The cell is drawn at the box's origin: moving the box by a point puts the cell's centre on it.
        left: -box.origin.x,
        top: -box.origin.y,
        opacity: flight.to ? 1 : progress.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
        transform: [
          {
            translateX: progress.interpolate({ inputRange: [0, 1], outputRange: [start.x, end.x] }),
          },
          {
            translateY: progress.interpolate({
              inputRange: [0, 0.5, 1],
              outputRange: [start.y, (start.y + end.y) / 2 - hop, end.y],
            }),
          },
        ],
      }}
    >
      <Svg width={box.width} height={box.height}>
        <HexCell
          layout={layout}
          center={box.origin}
          color={flight.color}
          layers={flight.layers}
          raised={flight.raised}
          label={flight.label}
          stroke={COLORS.cellBorder}
          strokeWidth={OUTLINE}
        />
      </Svg>
    </Animated.View>
  );
}
