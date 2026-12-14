import { ApplyMoveUseCase } from '@/application/use-cases/apply-move';
import { RedoMoveUseCase } from '@/application/use-cases/redo-move';
import { StartGameUseCase } from '@/application/use-cases/start-game';
import { UndoMoveUseCase } from '@/application/use-cases/undo-move';
import { GameEventBus } from '@/domain/engine/game-event-bus';
import { IMatch } from '@/domain/engine/match';
import { LevelDefinition } from '@/domain/levels/level-definition';
import {
  FakeMove,
  FakeState,
  FakeStats,
  FakeVariantFactory,
  PointsAdded,
} from '@tests/support/doubles/fake-variant';
import { RecordingListener } from '@tests/support/doubles/recording-listener';

import { LevelMother } from '../mothers/level-mother';

type FakeMatch = IMatch<FakeMove, FakeState, FakeStats>;

/** The fake variant with levels: the match of a level starts with the board at the level's number. */
class FakeVariantWithLevels extends FakeVariantFactory {
  constructor(
    undoLimit: number,
    private readonly startTotal: number,
  ) {
    super(undoLimit, startTotal);
  }

  protected createInitialState(level?: LevelDefinition): FakeState {
    return new FakeState(level?.number ?? this.startTotal);
  }
}

/**
 * Testing API of playing a match through the use cases (FUN-03, FUN-08): start, play a move, undo and redo.
 * It plays the fake variant: its board is one running total and every move adds points to it. The moves a
 * test gives as already played run through the same use cases, right before the action of the test.
 */
export class MatchTestAPI {
  private undoLimit = Infinity;
  private startTotal = 0;
  private readonly earlier: ((match: FakeMatch) => Promise<unknown>)[] = [];
  private readonly listener = new RecordingListener();
  private readonly applyMove = new ApplyMoveUseCase<FakeMove, FakeState, FakeStats>();
  private match?: FakeMatch;
  private accepted = false;

  givenTheBoardStartsAt(total: number): this {
    this.startTotal = total;
    return this;
  }

  givenTheGameHasNoUndo(): this {
    this.undoLimit = 0;
    return this;
  }

  givenThePlayerHasPlayedMovesWorth(...points: number[]): this {
    for (const p of points) {
      this.earlier.push((match) => this.applyMove.execute({ match, move: FakeMove.adding(p) }));
    }
    return this;
  }

  givenThePlayerHasUndone(): this {
    this.earlier.push((match) => new UndoMoveUseCase().execute({ match }));
    return this;
  }

  async whenThePlayerStartsAMatch(): Promise<this> {
    await this.start();
    return this;
  }

  async whenThePlayerStartsLevel(number: number): Promise<this> {
    await this.start(LevelMother.of('fake-game', number));
    return this;
  }

  async whenThePlayerPlaysAMoveWorth(points: number): Promise<this> {
    return this.play(FakeMove.adding(points));
  }

  async whenThePlayerPlaysAnInvalidMove(): Promise<this> {
    return this.play(FakeMove.invalid());
  }

  async whenThePlayerUndoes(): Promise<this> {
    await new UndoMoveUseCase().execute({ match: await this.start() });
    return this;
  }

  async whenThePlayerRedoes(): Promise<this> {
    await new RedoMoveUseCase().execute({ match: await this.start() });
    return this;
  }

  thenTheMoveIsAccepted(): this {
    expect(this.accepted).toBe(true);
    return this;
  }

  thenTheMoveIsRejected(): this {
    expect(this.accepted).toBe(false);
    return this;
  }

  thenTheBoardShows(total: number): this {
    expect(this.match?.state.total).toBe(total);
    return this;
  }

  thenTheScoreIs(points: number): this {
    expect(this.match?.stats.points).toBe(points);
    return this;
  }

  /** What the listeners of the app (sound, analytics) heard from the match. */
  thenTheAppHearsPointsAdded(points: number): this {
    expect(this.listener.ofType('pointsAdded')).toEqual([new PointsAdded(points)]);
    return this;
  }

  private async play(move: FakeMove): Promise<this> {
    const match = await this.start();
    this.listener.clear();
    this.accepted = (await this.applyMove.execute({ match, move })) !== undefined;
    return this;
  }

  /** The match, started with the use case the first time it is needed, with the earlier moves played. */
  private async start(level?: LevelDefinition): Promise<FakeMatch> {
    if (!this.match) {
      const bus = new GameEventBus();
      bus.subscribe(this.listener);
      const factory = new FakeVariantWithLevels(this.undoLimit, this.startTotal);
      this.match = await new StartGameUseCase(factory, bus).execute({ level });
      for (const move of this.earlier) await move(this.match);
    }
    return this.match;
  }
}
