import { View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Svg, { Polygon } from 'react-native-svg';

import type { PieceView } from '@/presentation/viewmodel/game-view';

import { Bounds, HexLayout, Point } from './hex-layout';

const BORDER_COLOR = '#B9B1A5';

/** Where a drag is, in window pixels, as gesture-handler reports it. */
export type DragHandlers = {
  onDragStart: (slot: number, window: Point) => void;
  onDragMove: (window: Point) => void;
  /** `canceled` when the system took the gesture away: nothing is dropped. */
  onDragEnd: (window: Point, canceled: boolean) => void;
  /** The gesture is over however it ended (dropped, canceled or failed): nothing is being dragged any more. */
  onDragFinalize: () => void;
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

/** Draws one piece with its anchor cell centred at `bounds.origin`, inside a box of `bounds`. */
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
      {piece.cells.map((cell) => {
        const pixel = layout.toPixel(cell);
        const center = { x: pixel.x + bounds.origin.x, y: pixel.y + bounds.origin.y };
        const points = layout
          .corners(center)
          .map((p) => `${p.x},${p.y}`)
          .join(' ');
        return (
          <Polygon
            key={cell.key}
            points={points}
            fill={piece.color}
            stroke={BORDER_COLOR}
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
 * nothing. Each piece can be dragged; where it is dropped is PlayArea's business.
 */
export function PieceTray({ pieces, cellSize, draggedSlot, ...handlers }: Props) {
  if (pieces.length === 0) return null;
  const layout = new HexLayout(cellSize);
  // Every slot gets the box of the largest piece, so a used slot keeps its width.
  const boxes = pieces.flatMap((p) => (p ? [layout.bounds(p.cells)] : []));
  const width = Math.max(0, ...boxes.map((b) => b.width));
  const height = Math.max(0, ...boxes.map((b) => b.height));

  return (
    <View style={{ flexDirection: 'row', gap: cellSize * 2 }} accessibilityLabel="pieces">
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
 * One piece of the tray with its own pan gesture (a hook cannot be called in a loop). While it is dragged it is
 * `hidden`, still mounted, so its gesture lives until the piece is let go.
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

  return (
    <GestureDetector gesture={pan} touchAction="none" userSelect="none">
      <View accessibilityLabel={`piece ${slot + 1}`} style={{ opacity: hidden ? 0 : 1 }}>
        <PieceShape piece={piece} layout={layout} bounds={layout.bounds(piece.cells)} />
      </View>
    </GestureDetector>
  );
}
