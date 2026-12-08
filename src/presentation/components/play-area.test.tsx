import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { createGestureController } from 'react-native-gesture-handler/jest-utils';

import { HexCoord } from '@/domain/hex/hex-coord';
import { HexagonShape } from '@/domain/hex/hexagon-shape';
import type { GameView } from '@/presentation/viewmodel/game-view';
import { DropPiece, Gesture, TapSlot } from '@/presentation/viewmodel/gesture';

import { HexLayout } from './hex-layout';
import { PlayArea } from './play-area';

describe('PlayArea', () => {
  it('should_drop_piece_when_drag_ends_after_piece_is_lifted_from_tray', async () => {
    // Arrange
    const coords = new HexagonShape(1).allCoords();
    const view: GameView = {
      cells: coords.map((coord) => ({ coord, label: '', color: '#FFFFFF' })),
      score: [],
      pieces: [{ cells: [HexCoord.of(0, 0)], color: '#FF0000' }],
    };
    const gestures: Gesture[] = [];
    await render(
      <GestureHandlerRootView>
        <PlayArea view={view} onGesture={(g) => gestures.push(g)} />
      </GestureHandlerRootView>,
    );
    // 400 px wide: a radius-1 board stops at the largest cell, 36 px, lifted 1.5 cells (54 px).
    // Jest lays nothing out, so the play area is at (0, 0) of the window and the board at (0, 0) of it.
    await fireEvent(screen.getByTestId('play-area'), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: 400, height: 600 } },
    });
    const { origin } = new HexLayout(36).bounds(coords);
    const overCell = { absoluteX: origin.x, absoluteY: origin.y + 54 };
    // Looked up by test id at each step, so a step reaches the piece's gesture only while it is mounted.
    const pan = createGestureController('piece-0');

    // Act
    // One act per step: the screen draws again between them, as it does while a real finger moves.
    await act(() => {
      pan.begin(overCell);
      pan.activate(overCell);
    });
    await act(() => pan.update(overCell));
    await act(() => pan.end(overCell));

    // Assert
    expect(gestures).toEqual([new DropPiece(0, HexCoord.of(0, 0))]);
  });

  it('should_send_a_tap_and_no_drop_when_a_tray_piece_is_touched_without_moving', async () => {
    // Arrange
    const coords = new HexagonShape(1).allCoords();
    const view: GameView = {
      cells: coords.map((coord) => ({ coord, label: '', color: '#FFFFFF' })),
      score: [],
      pieces: [{ cells: [HexCoord.of(0, 0)], color: '#FF0000' }],
    };
    const gestures: Gesture[] = [];
    await render(
      <GestureHandlerRootView>
        <PlayArea view={view} onGesture={(g) => gestures.push(g)} />
      </GestureHandlerRootView>,
    );
    await fireEvent(screen.getByTestId('play-area'), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width: 400, height: 600 } },
    });
    const point = { absoluteX: 10, absoluteY: 10 };
    const tap = createGestureController('piece-tap-0');

    // Act
    await act(() => {
      tap.begin(point);
      tap.activate(point);
      tap.end(point);
    });

    // Assert
    expect(gestures).toEqual([new TapSlot(0)]);
  });
});
