import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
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
import { Icon } from './icon';
import { Bounds, HexLayout, Point } from './hex-layout';

/** The largest and the smallest a tray cell gets, as fractions of the board's. */
const MAX_SCALE = 0.9;
const MIN_SCALE = 0.5;
/** The space between two slots, in tray cells. */
const GAP = 0.5;
/**
 * In a tray that scrolls sideways, a piece is picked up only by moving it up or down, and a sideways touch is
 * left to the scroll: how far the finger goes, in pixels, before each is decided.
 */
const PICK_UP_VERTICALLY: { activeOffsetY: [number, number]; failOffsetX: [number, number] } = {
  activeOffsetY: [-8, 8],
  failOffsetX: [-12, 12],
};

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
  /** The width and the height the tray may take, in pixels. */
  width: number;
  height: number;
  /** Centre-to-corner size of a cell of the board, in pixels: the tray's cells are a fraction of it. */
  boardCellSize: number;
  /**
   * The slot being dragged: it looks empty while the piece is under the finger. Only hidden, not removed:
   * removing it would unmount its gesture in the middle of the drag, and the drag would never end.
   */
  draggedSlot?: number;
};

/**
 * Draws one piece with its anchor cell centred at `bounds.origin`, inside a box of `bounds`, back to front. A
 * piece that is `taken` is drawn as the hollow it left: its cells flat and empty, like the board's.
 */
export function PieceShape({
  piece,
  layout,
  bounds,
}: {
  piece: PieceView;
  layout: HexLayout;
  bounds: Bounds;
}) {
  const hollow = piece.taken === true;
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
              color={hollow ? COLORS.cellEmpty : piece.color}
              layers={hollow ? undefined : piece.layers}
              label={hollow ? undefined : piece.label}
              raised={!hollow}
              stroke={COLORS.cellBorder}
              strokeWidth={1}
            />
          );
        })}
    </Svg>
  );
}

/**
 * The pieces on offer, in one row under the board. It knows no variant, and a game without pieces draws nothing.
 * Each slot is the box that holds its piece whichever way it is turned, a slot whose piece is `taken` shows the
 * hollow it left and a used slot keeps the box of the piece it had, so turning or using a piece never moves the
 * others. The cells are as large as lets every slot fit in the row, between MIN_SCALE and MAX_SCALE of the
 * board's, and never so large that the tallest slot does not fit in the height: a short screen makes them
 * smaller, it does not cut them. A row still too long at the smallest size scrolls sideways, with an arrow on
 * each side that has more pieces. Each piece can be dragged or tapped anywhere in its slot; where it is dropped
 * is PlayArea's business.
 */
export function PieceTray({
  pieces,
  width,
  height,
  boardCellSize,
  draggedSlot,
  ...handlers
}: Props) {
  const unit = new HexLayout(1);
  // The span of each slot's piece at size 1, remembered from the last render for the slots now empty.
  const [remembered, setRemembered] = useState<readonly number[]>([]);
  const [scrolled, setScrolled] = useState(0);
  const spans = pieces.map((p, slot) => (p ? unit.span(p.cells) : (remembered[slot] ?? 0)));
  if (spans.length !== remembered.length || spans.some((span, slot) => span !== remembered[slot])) {
    setRemembered(spans);
  }
  if (pieces.length === 0) return null;

  const room = { width, height };
  const stacked = pieces.some((p) => p?.layers !== undefined);
  const oneRow = HexLayout.fittingRow(spans, room, boardCellSize * MAX_SCALE, GAP, stacked);
  // Never so large that the widest slot alone does not fit.
  const cellSize = HexLayout.fittingRow(
    [Math.max(...spans)],
    room,
    Math.max(boardCellSize * MIN_SCALE, oneRow),
    GAP,
    stacked,
  );
  const layout = new HexLayout(cellSize);
  const boxes = spans.map((span) => layout.turningBox(span * cellSize, stacked));
  const gap = cellSize * GAP;
  const rowWidth = boxes.reduce((sum, box) => sum + box.width, 0) + gap * (boxes.length - 1);
  // Half a pixel of slack: a row that fits exactly must not scroll because of rounding.
  const scrolls = rowWidth > width + 0.5;

  return (
    <View style={styles.tray}>
      <ScrollView
        horizontal
        accessibilityLabel="pieces"
        // Not while a piece is under the finger: the row must stay where the piece left it.
        scrollEnabled={scrolls && draggedSlot === undefined}
        showsHorizontalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={(e) => setScrolled(e.nativeEvent.contentOffset.x)}
        // As tall as its tallest slot, said outright: the row is then never measured from what it holds.
        style={{ flexGrow: 0, height: Math.max(...boxes.map((box) => box.height)) }}
        contentContainerStyle={[styles.slots, { gap }]}
      >
        {pieces.map((piece, slot) => (
          <View key={slot} style={boxes[slot]}>
            {piece &&
              (piece.taken ? (
                // Only a drawing: with no gesture of its own, a touch on it still scrolls the tray.
                <View style={styles.hollow}>
                  <PieceShape
                    piece={piece}
                    layout={layout}
                    bounds={layout.bounds(piece.cells, stacked)}
                  />
                </View>
              ) : (
                <TraySlot
                  slot={slot}
                  piece={piece}
                  layout={layout}
                  hidden={slot === draggedSlot}
                  inScroll={scrolls}
                  {...handlers}
                />
              ))}
          </View>
        ))}
      </ScrollView>
      {scrolls && scrolled > 1 && <MoreArrow side="left" />}
      {scrolls && scrolled + width < rowWidth - 1 && <MoreArrow side="right" />}
    </View>
  );
}

/** Says there are more pieces on that side of a tray that scrolls. Only a sign: touches go through it. */
function MoreArrow({ side }: { side: 'left' | 'right' }) {
  return (
    <View pointerEvents="none" style={[styles.more, side === 'left' ? styles.left : styles.right]}>
      <View style={[styles.arrow, side === 'right' && styles.flipped]}>
        <Icon name="back" color={COLORS.violetDark} size={18} />
      </View>
    </View>
  );
}

/**
 * One piece of the tray with its own gestures (a hook cannot be called in a loop): a pan to drag it and a tap,
 * competing, so the first to activate wins. The pan activates only once the finger moves; the tap only if it is
 * let go without moving, so a still touch is a tap and never a drop. While it is dragged it is `hidden`, still
 * mounted, so its gesture lives until the piece is let go. `inScroll` is for a tray that scrolls sideways: the
 * piece is then picked up only by moving it up or down, and a sideways touch scrolls the tray.
 */
function TraySlot({
  slot,
  piece,
  layout,
  hidden,
  inScroll,
  onDragStart,
  onDragMove,
  onDragEnd,
  onDragFinalize,
  onTap,
}: DragHandlers & {
  slot: number;
  piece: PieceView;
  layout: HexLayout;
  hidden: boolean;
  inScroll: boolean;
}) {
  // JS callbacks, not worklets, as in BoardRenderer: the view model lives on the JS thread.
  const pan = usePanGesture({
    disableReanimated: true,
    testID: `piece-${slot}`,
    // Written key by key: the worklets Babel plugin rejects a spread in a gesture's configuration.
    activeOffsetY: inScroll ? PICK_UP_VERTICALLY.activeOffsetY : undefined,
    failOffsetX: inScroll ? PICK_UP_VERTICALLY.failOffsetX : undefined,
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
    // In a browser, a sideways touch on a piece of a tray that scrolls is the browser's to scroll with.
    <GestureDetector gesture={gesture} touchAction={inScroll ? 'pan-x' : 'none'} userSelect="none">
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

const ARROW_SIZE = 28;

const styles = StyleSheet.create({
  tray: { alignSelf: 'stretch' },
  // The pieces in the middle of the row when they all fit.
  slots: { flexGrow: 1, justifyContent: 'center', alignItems: 'center' },
  hollow: { flex: 1, alignItems: 'center', justifyContent: 'center', opacity: 0.85 },
  more: { position: 'absolute', top: 0, bottom: 0, justifyContent: 'center' },
  left: { left: 0 },
  right: { right: 0 },
  arrow: {
    width: ARROW_SIZE,
    height: ARROW_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: ARROW_SIZE / 2,
    backgroundColor: COLORS.lilac,
    opacity: 0.9,
  },
  flipped: { transform: [{ rotate: '180deg' }] },
});
