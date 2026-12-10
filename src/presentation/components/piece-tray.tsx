import { View } from 'react-native';
import {
  GestureDetector,
  useCompetingGestures,
  usePanGesture,
  useTapGesture,
} from 'react-native-gesture-handler';
import Svg from 'react-native-svg';

import { COLORS } from '@/presentation/theme/colors';
import type { PieceView } from '@/presentation/viewmodel/game-view';

import { HexCell } from './hex-cell';
import { Bounds, HexLayout, Point } from './hex-layout';

/** Where a drag is, in window pixels, as gesture-handler reports it. */
export type DragHandlers = {
  onDragStart: (slot: number, window: Point) => void;
  onDragMove: (window: Point) => void;
  /** `canceled` when the system took the gesture away: nothing is dropped. */
  onDragEnd: (window: Point, canceled: boolean) => void;
  /** The gesture is over however it ended (dropped, canceled or failed): nothing is being dragged any more. */
  onDragFinalize: () => void;
  /** A slot was touched and let go without moving: a tap, not a drag. */
  onTap: (slot: number) => void;
};

type Props = DragHandlers & {
  pieces: readonly (PieceView | undefined)[];
  /** Centre-to-corner size of a cell in the tray, in pixels. */
  cellSize: number;
  /**
   * The slot being dragged: it looks empty while the piece is under the finger. Only hidden, not removed:
   * removing it would unmount its gesture in the middle of the drag, and the drag would never end.
   */
  draggedSlot?: number;
};

/** Draws one piece with its anchor cell centred at `bounds.origin`, inside a box of `bounds`, back to front. */
export function PieceShape({
  piece,
  layout,
  bounds,
}: {
  piece: PieceView;
  layout: HexLayout;
  bounds: Bounds;
}) {
  return (
    <Svg width={bounds.width} height={bounds.height}>
      {[...piece.cells]
        .sort((a, b) => layout.toPixel(a).y - layout.toPixel(b).y)
        .map((cell) => {
          const pixel = layout.toPixel(cell);
          const center = { x: pixel.x + bounds.origin.x, y: pixel.y + bounds.origin.y };
          return (
            <HexCell
              key={cell.key}
              layout={layout}
              center={center}
              color={piece.color}
              layers={piece.layers}
              raised
              stroke={COLORS.cellBorder}
              strokeWidth={1}
            />
          );
        })}
    </Svg>
  );
}

/**
 * The pieces on offer, in a row under the board, smaller than on the board. It knows no variant: a used slot
 * stays as an empty space of the same size, so the others do not move, and a game without pieces draws
 * nothing. A row too long for the width wraps into more rows, centred. Each piece can be dragged or tapped;
 * where it is dropped is PlayArea's business.
 */
export function PieceTray({ pieces, cellSize, draggedSlot, ...handlers }: Props) {
  if (pieces.length === 0) return null;
  const layout = new HexLayout(cellSize);
  // Every slot gets the box of the largest piece, so a used slot keeps its width.
  const boxes = pieces.flatMap((p) => (p ? [layout.bounds(p.cells, p.layers !== undefined)] : []));
  const width = Math.max(0, ...boxes.map((b) => b.width));
  const height = Math.max(0, ...boxes.map((b) => b.height));

  return (
    <View
      style={{
        alignSelf: 'stretch',
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        gap: cellSize * 2,
      }}
      accessibilityLabel="pieces"
    >
      {pieces.map((piece, slot) => (
        <View key={slot} style={{ width, height, alignItems: 'center', justifyContent: 'center' }}>
          {piece && (
            <TraySlot
              slot={slot}
              piece={piece}
              layout={layout}
              hidden={slot === draggedSlot}
              {...handlers}
            />
          )}
        </View>
      ))}
    </View>
  );
}

/**
 * One piece of the tray with its own gestures (a hook cannot be called in a loop): a pan to drag it and a tap,
 * competing, so the first to activate wins. The pan activates only once the finger moves; the tap only if it is
 * let go without moving, so a still touch is a tap and never a drop. While it is dragged it is `hidden`, still
 * mounted, so its gesture lives until the piece is let go.
 */
function TraySlot({
  slot,
  piece,
  layout,
  hidden,
  onDragStart,
  onDragMove,
  onDragEnd,
  onDragFinalize,
  onTap,
}: DragHandlers & { slot: number; piece: PieceView; layout: HexLayout; hidden: boolean }) {
  // JS callbacks, not worklets, as in BoardRenderer: the view model lives on the JS thread.
  const pan = usePanGesture({
    disableReanimated: true,
    testID: `piece-${slot}`,
    onActivate: (e) => onDragStart(slot, { x: e.absoluteX, y: e.absoluteY }),
    onUpdate: (e) => onDragMove({ x: e.absoluteX, y: e.absoluteY }),
    onDeactivate: (e) => onDragEnd({ x: e.absoluteX, y: e.absoluteY }, e.canceled),
    // Always the last callback, after onDeactivate or without it, so the dragged piece is never left hanging.
    onFinalize: () => onDragFinalize(),
  });
  const tap = useTapGesture({
    disableReanimated: true,
    testID: `piece-tap-${slot}`,
    onActivate: () => onTap(slot),
  });
  const gesture = useCompetingGestures(pan, tap);

  return (
    <GestureDetector gesture={gesture} touchAction="none" userSelect="none">
      <View accessibilityLabel={`piece ${slot + 1}`} style={{ opacity: hidden ? 0 : 1 }}>
        <PieceShape
          piece={piece}
          layout={layout}
          bounds={layout.bounds(piece.cells, piece.layers !== undefined)}
        />
      </View>
    </GestureDetector>
  );
}
