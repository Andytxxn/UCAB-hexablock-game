import { GameEventBus } from '@/domain/engine/game-event-bus';
import { GameState } from '@/domain/engine/game-state';
import { IMatch } from '@/domain/engine/match';
import { IMove } from '@/domain/engine/move';
import { HexCoord } from '@/domain/hex/hex-coord';
import { HexDirection } from '@/domain/hex/hex-direction';
import { HexaLinesFactory } from '@/domain/variants/hexa-lines/hexa-lines-factory';
import { PlacePieceMove } from '@/domain/variants/hexa-lines/place-piece-move';
import { HexaMergeFactory } from '@/domain/variants/hexa-merge/hexa-merge-factory';
import { SlideMove } from '@/domain/variants/hexa-merge/slide-move';
import { HexaSortFactory } from '@/domain/variants/hexa-sort/hexa-sort-factory';
import { PlaceStackMove } from '@/domain/variants/hexa-sort/place-stack-move';
import { CounterBasedRandom } from '@/infrastructure/system/counter-based-random';
import { FixedSeedSource, configuredSeedSource } from '@/infrastructure/system/fixed-seed-source';
import { SortLevelMother } from '@tests/support/mothers/sort-level-mother';

const drawsOf = (seed: number, count: number): number[] =>
  Array.from({ length: count }, (_, draw) => new CounterBasedRandom().at(seed, draw));

/** What a match shows: every cell of its board and the rest of its state, without the seed it came from. */
const pictureOf = <TCell>(state: GameState<TCell>): string =>
  JSON.stringify({
    ...state,
    cursor: undefined,
    board: [...state.board.coords()].map((c) => [c.q, c.r, state.board.get(c) ?? null]),
  });

/** A match as it starts and as it is after `moves`. */
const run = <TCell, TMove extends IMove, TState extends GameState<TCell>>(
  match: IMatch<TMove, TState, unknown>,
  moves: readonly TMove[],
): { start: string; played: string } => {
  const start = pictureOf(match.state);
  moves.forEach((move) => match.submitMove(move));
  return { start, played: pictureOf(match.state) };
};

/**
 * A match of each game that draws at random, built as the app builds it: its real factory and the app's
 * generator, started from `seed`. Each move makes the game draw again (a new tile, the next stack).
 */
const MATCHES: Record<string, (seed: number) => { start: string; played: string }> = {
  'Hexa Lines': (seed) =>
    run(
      new HexaLinesFactory(new CounterBasedRandom(), new FixedSeedSource(seed)).createMatch(
        new GameEventBus(),
      ),
      [new PlacePieceMove(0, HexCoord.of(0, 0))],
    ),
  'Hexa Merge': (seed) =>
    run(
      new HexaMergeFactory(new CounterBasedRandom(), new FixedSeedSource(seed)).createMatch(
        new GameEventBus(),
      ),
      [HexDirection.East, HexDirection.SouthWest, HexDirection.West].map(
        (direction) => new SlideMove(direction),
      ),
    ),
  'Hexa Sort': (seed) =>
    run(
      new HexaSortFactory(new CounterBasedRandom(), new FixedSeedSource(seed)).createMatch(
        new GameEventBus(),
        SortLevelMother.withGoals(),
      ),
      [HexCoord.of(0, 0), HexCoord.of(2, 0), HexCoord.of(-2, 0)].map(
        (cell) => new PlaceStackMove(cell),
      ),
    ),
};

describe('Seeded random generator of the app (MRG-08)', () => {
  it('should_draw_the_same_value_when_the_seed_and_the_draw_repeat', () => {
    // Arrange
    const random = new CounterBasedRandom();

    // Act
    const first = random.at(42, 7);
    const again = random.at(42, 7);

    // Assert
    expect(again).toBe(first);
  });

  it('should_draw_different_sequences_when_the_seeds_differ', () => {
    // Arrange
    const count = 20;

    // Act
    const one = drawsOf(1, count);
    const two = drawsOf(2, count);

    // Assert
    expect(two).not.toEqual(one);
  });

  it('should_spread_the_values_evenly_between_0_and_1_when_drawing_many', () => {
    // Arrange: ten buckets of one tenth each; a value outside [0, 1) lands in none
    const buckets = new Array<number>(10).fill(0);

    // Act
    drawsOf(7, 10_000).forEach((value) => buckets[Math.floor(value * 10)]++);

    // Assert: about 1000 per bucket; 10% slack is far beyond chance for a decent generator
    expect(buckets.filter((count) => count > 900 && count < 1100)).toHaveLength(10);
  });

  it.each(Object.keys(MATCHES))(
    'should_start_the_same_match_of_%s_when_the_seed_repeats',
    (game) => {
      // Arrange
      const first = MATCHES[game](7);

      // Act
      const again = MATCHES[game](7);

      // Assert
      expect(again.start).toBe(first.start);
    },
  );

  it.each(Object.keys(MATCHES))(
    'should_play_the_same_match_of_%s_when_the_seed_and_the_moves_repeat',
    (game) => {
      // Arrange
      const first = MATCHES[game](7);

      // Act
      const again = MATCHES[game](7);

      // Assert
      expect(again.played).toBe(first.played);
    },
  );

  it.each(Object.keys(MATCHES))(
    'should_start_another_match_of_%s_when_the_seed_changes',
    (game) => {
      // Arrange
      const first = MATCHES[game](7);

      // Act
      const other = MATCHES[game](8);

      // Assert
      expect(other.start).not.toBe(first.start);
    },
  );

  it('should_give_every_match_the_configured_seed_when_a_seed_is_configured', () => {
    // Arrange
    const seeds = configuredSeedSource('7', new FixedSeedSource(99));

    // Act
    const drawn = [seeds.next(), seeds.next()];

    // Assert
    expect(drawn).toEqual([7, 7]);
  });

  it.each([
    ['missing', undefined],
    ['empty', ''],
    ['not a number', 'seven'],
    ['negative', '-7'],
    ['a fraction', '7.5'],
    ['over 32 bits', '4294967296'],
  ])('should_leave_the_seed_to_the_app_when_the_configured_one_is_%s', (_case, configured) => {
    // Arrange
    const ofTheApp = new FixedSeedSource(99);

    // Act
    const seeds = configuredSeedSource(configured, ofTheApp);

    // Assert
    expect(seeds.next()).toBe(99);
  });
});
