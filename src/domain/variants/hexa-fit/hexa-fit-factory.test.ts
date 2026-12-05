import { FakeClock } from '../../../../tests/fakes/fake-clock';
import { GameEventBus } from '../../engine/game-event-bus';
import { HexCoord } from '../../hex/hex-coord';
import { Difficulty } from '../../levels/difficulty';
import { LevelState } from '../../progress/level-state';
import { FitLevel } from './fit-level';
import { HexaFitFactory } from './hexa-fit-factory';
import { HEXA_FIT } from './hexa-fit-id';
import { PlaceFitPieceMove } from './place-fit-piece-move';
import { RotateFitPieceMove } from './rotate-fit-piece-move';

/** A rhombus of 4 cells covered by two dominoes; par 2 moves and 60 seconds. */
const rhombus: FitLevel = {
  id: 'hexa-fit-1',
  gameId: HEXA_FIT,
  number: 1,
  difficulty: Difficulty.Easy,
  figure: [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ],
  pieces: [
    {
      id: 'a',
      cells: [
        [0, 0],
        [1, 0],
      ],
    },
    {
      id: 'b',
      cells: [
        [0, 0],
        [1, 0],
      ],
    },
  ],
  parMoves: 2,
  parSeconds: 60,
};

const at = (q: number, r: number) => HexCoord.of(q, r);
/** The match starts at 0 and every later reading of the clock is 30 seconds in. */
const start = () =>
  new HexaFitFactory(new FakeClock(0, 30_000)).createMatch(new GameEventBus(), rhombus);

describe('HexaFitFactory', () => {
  it('should_start_on_the_empty_figure_with_every_piece_on_offer', () => {
    // Act
    const { state } = start();

    // Assert
    expect([...state.board.coords()]).toHaveLength(4);
    expect(state.isCovered).toBe(false);
    expect(state.offered().map((p) => p.id)).toEqual(['a', 'b']);
  });

  it('should_refuse_to_start_when_no_level_is_given', () => {
    // Act
    const begin = () => new HexaFitFactory(new FakeClock(0)).createMatch(new GameEventBus());

    // Assert
    expect(begin).toThrow(RangeError);
  });

  it('should_complete_the_level_with_its_stars_and_score_when_the_figure_is_covered', () => {
    // Arrange
    const match = start();
    match.submitMove(new PlaceFitPieceMove('a', at(0, 0)));

    // Act
    match.submitMove(new PlaceFitPieceMove('b', at(0, 1)));

    // Assert: 2 moves in 30 s: 3 stars, 3000 + 500 × 0.5 + 499 × 0.75
    expect(match.stats.state).toBe(LevelState.Completed);
    expect(match.stats.stars).toBe(3);
    expect(match.stats.score).toBe(3624);
  });

  it('should_undo_every_move_back_to_the_start_when_undo_has_no_limit', () => {
    // Arrange
    const match = start();
    match.submitMove(new RotateFitPieceMove('b'));
    match.submitMove(new PlaceFitPieceMove('a', at(0, 0)));
    match.submitMove(new RotateFitPieceMove('b'));

    // Act
    match.undo();
    match.undo();
    match.undo();

    // Assert
    expect(match.state.offered().map((p) => p.id)).toEqual(['a', 'b']);
    expect(match.state.offered()[1].shape).toEqual(start().state.offered()[1].shape);
    expect(match.stats.moves).toBe(0);
    expect(match.canUndo()).toBe(false);
  });
});
