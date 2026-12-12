import { useState } from 'react';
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

/** The largest and the smallest a tray cell gets, as fractions of the board's. */
const MAX_SCALE = 0.9;
const MIN_SCALE = 0.5;
/** The space between two slots, in tray cells. */
const GAP = 0.5;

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
  /** The width the tray may take, in pixels. */
  width: number;
  /** Centre-to-corner size of a cell of the board, in pixels: the tray's cells are a fraction of it. */
  boardCellSize: number;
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
              label={piece.label}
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
 * The pieces on offer, in a row under the board. It knows no variant, and a game without pieces draws nothing.
 * Each slot is the box that holds its piece whichever way it is turned, and a used slot keeps the box of the
 * piece it had, so turning or using a piece never moves the others. The cells are as large as lets every slot
 * fit in one row, between MIN_SCALE and MAX_SCALE of the board's; a row still too long wraps, centred. Each piece
 * can be dragged or tapped anywhere in its slot; where it is dropped is PlayArea's business.
 */
export function PieceTray({ pieces, width, boardCellSize, draggedSlot, ...handlers }: Props) {
  const unit = new HexLayout(1);
  // The span of each slot's piece at size 1, remembered from the last render for the slots now empty.
  const [remembered, setRemembered] = useState<readonly number[]>([]);
  const spans = pieces.map((p, slot) => (p ? unit.span(p.cells) : (remembered[slot] ?? 0)));
  if (spans.length !== remembered.length || spans.some((span, slot) => span !== remembered[slot])) {
    setRemembered(spans);
  }
  if (pieces.length === 0) return null;

  const oneRow = HexLayout.fittingRow(spans, width, boardCellSize * MAX_SCALE, GAP);
  // Never so large that the widest slot alone does not fit.
  const cellSize = HexLayout.fittingRow(
    [Math.max(...spans)],
    width,
    Math.max(boardCellSize * MIN_SCALE, oneRow),
    GAP,
  );
  const layout = new HexLayout(cellSize);
  const stacked = pieces.some((p) => p?.layers !== undefined);

  return (
    <View
      style={{
        alignSelf: 'stretch',
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignItems: 'center',
        gap: cellSize * GAP,
      }}
      accessibilityLabel="pieces"
    >
      {pieces.map((piece, slot) => (
        <View key={slot} style={layout.turningBox(spans[slot] * cellSize, stacked)}>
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
      <View
        accessibilityLabel={`piece ${slot + 1}`}
        // The whole slot takes the touch, not only the drawing of the piece.
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center', opacity: hidden ? 0 : 1 }}
      >
        <PieceShape
          piece={piece}
          layout={layout}
          bounds={layout.bounds(piece.cells, piece.layers !== undefined)}
        />
      </View>
    </GestureDetector>
  );
}
