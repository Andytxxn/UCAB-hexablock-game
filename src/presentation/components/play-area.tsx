import { ComponentRef, useRef, useState } from 'react';
import { LayoutChangeEvent, StyleSheet, View } from 'react-native';

import type { HexCoord } from '@/domain/hex/hex-coord';
import type { GameView, PieceView } from '@/presentation/viewmodel/game-view';
import { DropPiece, Gesture, TapCell, TapSlot } from '@/presentation/viewmodel/gesture';

import { BoardRenderer } from './board-renderer';
import { boardBounds, HexLayout, Point } from './hex-layout';
import { PieceDrag } from './piece-drag';
import { PieceShape, PieceTray } from './piece-tray';

type Props = {
  view: GameView;
  onGesture: (gesture: Gesture) => void;
};

/** The largest cell, in pixels: a small board (Hexa Merge) stops growing here. */
const MAX_CELL_SIZE = 36;
/** Tray cells are this fraction of the board's. */
const TRAY_SCALE = 0.5;
/** How far above the finger a dragged piece floats, in board cells. */
const LIFT_IN_CELLS = 1.5;

type Drag = { slot: number; finger: Point };

/**
 * The tray's cell size: `preferred` (a fraction of the board's), made smaller only when the widest piece alone
 * would not fit in `width`. Games whose pieces fit keep the size they had.
 */
const trayCellSize = (pieces: GameView['pieces'], width: number, preferred: number): number => {
  const unit = new HexLayout(1);
  const widest = Math.max(0, ...pieces.map((p) => (p ? unit.bounds(p.cells).width : 0)));
  return widest * preferred > width ? width / widest : preferred;
};

/**
 * The board, the pieces on offer under it and the piece being dragged, for any game. The cell size fits the
 * board to the width it is given. Every point is in this component's frame: the finger (window pixels minus
 * where this view is in the window), the board's cell (0, 0) (from the board's layout) and the dragged piece,
 * drawn in an absolute layer over the rest. PieceDrag turns them into what is drawn, where it lands and which
 * cell a tap on the board hits, so a drop and a tap name a cell the same way.
 */
export function PlayArea({ view, onGesture }: Props) {
  const [width, setWidth] = useState(0);
  const [drag, setDrag] = useState<Drag>();
  const rootRef = useRef<ComponentRef<typeof View>>(null);
  const windowOffset = useRef<Point>({ x: 0, y: 0 });
  const boardPosition = useRef<Point>({ x: 0, y: 0 });
  const dragRef = useRef<Drag>(undefined);

  const coords = view.cells.map((cell) => cell.coord);
  const size = width > 0 ? HexLayout.fitting(coords, width, MAX_CELL_SIZE) : 0;
  const layout = new HexLayout(size);
  const pieceDrag = new PieceDrag(layout, LIFT_IN_CELLS * size);

  const measure = () =>
    rootRef.current?.measureInWindow((x, y) => {
      windowOffset.current = { x, y };
    });
  const local = (window: Point): Point => ({
    x: window.x - windowOffset.current.x,
    y: window.y - windowOffset.current.y,
  });
  const update = (next: Drag | undefined) => {
    dragRef.current = next;
    setDrag(next);
  };

  /** Where the centre of board cell (0, 0) is, in this component's frame. */
  const boardOrigin = (): Point => {
    const { origin } = boardBounds(layout, view);
    return { x: boardPosition.current.x + origin.x, y: boardPosition.current.y + origin.y };
  };
  const onBoard = (cell: HexCoord) => coords.some((c) => c.equals(cell));

  const onDragEnd = (window: Point, canceled: boolean) => {
    const current = dragRef.current;
    update(undefined);
    const piece = current && view.pieces[current.slot];
    if (canceled || !current || !piece) return;
    const cell = pieceDrag.cellAt(local(window), piece.cells, boardOrigin());
    // Let go off the board: nothing happens and the piece is back in its slot.
    if (onBoard(cell)) onGesture(new DropPiece(current.slot, cell));
  };

  const onTapAt = (window: Point) => {
    measure();
    const cell = pieceDrag.cellUnder(local(window), boardOrigin());
    if (onBoard(cell)) onGesture(new TapCell(cell));
  };

  const dragged = drag && view.pieces[drag.slot];

  return (
    <View
      ref={rootRef}
      testID="play-area"
      style={styles.root}
      onLayout={(e: LayoutChangeEvent) => {
        setWidth(e.nativeEvent.layout.width);
        measure();
      }}
    >
      {size > 0 && (
        <>
          <View
            onLayout={(e: LayoutChangeEvent) => {
              boardPosition.current = { x: e.nativeEvent.layout.x, y: e.nativeEvent.layout.y };
            }}
          >
            <BoardRenderer view={view} onGesture={onGesture} cellSize={size} onTapAt={onTapAt} />
          </View>
          <PieceTray
            pieces={view.pieces}
            cellSize={trayCellSize(view.pieces, width, size * TRAY_SCALE)}
            draggedSlot={drag?.slot}
            onDragStart={(slot, window) => {
              measure();
              update({ slot, finger: local(window) });
            }}
            onDragMove={(window) => {
              if (dragRef.current) update({ slot: dragRef.current.slot, finger: local(window) });
            }}
            onDragEnd={onDragEnd}
            onDragFinalize={() => update(undefined)}
            onTap={(slot) => onGesture(new TapSlot(slot))}
          />
        </>
      )}
      {drag && dragged && (
        <DraggedPiece
          anchor={pieceDrag.anchorAt(drag.finger, dragged.cells)}
          piece={dragged}
          layout={layout}
        />
      )}
    </View>
  );
}

/** The piece under the finger, at the board's size, with its anchor cell centred on `anchor`. */
function DraggedPiece({
  anchor,
  piece,
  layout,
}: {
  anchor: Point;
  piece: PieceView;
  layout: HexLayout;
}) {
  const bounds = layout.bounds(piece.cells, piece.layers !== undefined);
  return (
    <View
      pointerEvents="none"
      style={[
        styles.dragged,
        { left: anchor.x - bounds.origin.x, top: anchor.y - bounds.origin.y },
      ]}
    >
      <PieceShape piece={piece} layout={layout} bounds={bounds} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { alignSelf: 'stretch', alignItems: 'center', gap: 24 },
  dragged: { position: 'absolute', opacity: 0.85 },
});
