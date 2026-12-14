# Simplify the Domain Layer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the DDD tactical model of `src/domain/` with plain data, string enums and pure functions,
and move undo/redo out of `GameEngine` into an `UndoableMatch` Decorator.

**Architecture:** A behaviour-preserving refactor, one kind of value at a time, with the suite green
after every task. The existing tests are the safety net: each task first rewrites them against the new
API (red), then changes the code (green). Only the undo decorator, the progress functions and the
architecture-test extension add new tests.

**Tech Stack:** TypeScript strict, Jest (`npm test`), ESLint (`npm run lint`), Prettier
(`npm run format`), `tsc` (`npm run typecheck`).

**Spec:** `docs/superpowers/specs/2026-11-30-simplify-domain-design.md`

## Global Constraints

- Domain imports nothing outside `src/domain/`; `tests/architecture/dependency-rule.test.ts` stays green.
- No conditional on the variant type anywhere. No method that does nothing for its variant.
- Closed sets are regular string `enum`s (`enum GameStatus { Playing = 'playing', ... }`), never `const enum`.
- Tests: AAA comments (`// Arrange`, `// Act`, `// Assert`), names `should_<result>_when_<condition>`,
  assert on behaviour through the public API, hand-written fakes only.
- Commits: Conventional Commits, English, lowercase, no final period, ≤ 100 chars, scopes `engine`,
  `progress`, `levels`, `use-cases`, `readme`. Stage `docs/ai-usage/prompts/matias-leon.md` with every
  commit. Never `--no-verify`. End each commit message with:
  `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` and
  `Claude-Session: https://claude.ai/code/session_01JxgrCtGV9KgCJA3Vrm8TZn`.
- Every task ends with all four green: `npm test`, `npm run typecheck`, `npm run lint`, `npm run format:check`
  (run `npm run format` first if needed).
- The progress merge rule must not change: max of high score, per level max of stars, best score and state
  (locked < unlocked < completed), a level on one side only is kept.

## Review Focus

1. Unlimited undo (Hexa Fit, limit `Infinity`): every move since the start can be undone, none dropped.
   → Task 5 test `should_undo_every_move_when_the_limit_is_unlimited`.
2. Undo after losing (Hexa Merge can lose): undoing the losing move resumes the match and accepts moves.
   → Task 5 test `should_be_playing_again_when_the_losing_move_is_undone`.
3. Undo or redo while paused: the match stays paused (moves still rejected with `NotPlaying`) instead of
   silently resuming, as it does today. → Task 5 test `should_stay_paused_when_undoing_while_paused`.
4. Stored progress with two records for the same level (the duplicate check is gone): merging collapses
   them into one record with the max of each field. → Task 4 test
   `should_collapse_duplicate_levels_when_one_side_repeats_a_level`.
5. A rejected move through the decorator records nothing in the history (undo after it goes back past
   the previous accepted move, not a no-op). → Task 5 test `should_not_record_a_rejected_move` (moved).

---

### Task 1: String enums for the closed sets

**Files:**
- Modify: `src/domain/shared/game-status.ts`, `src/domain/engine/turn-result.ts`,
  `src/domain/progress/level-state.ts`, `src/domain/levels/difficulty.ts`, `src/domain/engine/lifecycle.ts`,
  `src/domain/engine/game-engine.ts`, `src/domain/progress/level-record.ts`,
  `src/domain/progress/player-progress.ts`, `src/domain/progress/game-result.ts`,
  `src/application/use-cases/get-levels.ts`, `tests/fakes/fake-variant.ts`, `tests/fakes/fake-level.ts`,
  `tests/fakes/progress-fixtures.ts`
- Delete: `src/domain/shared/game-status.test.ts` (it only tested `isOver`)
- Test: every existing test that names `GameStatus.*`, `RejectionReason.*`, `LevelState.*`, `Difficulty.*`

**Interfaces:**
- Produces:
  ```ts
  export enum GameStatus { Playing = 'playing', Won = 'won', Lost = 'lost' }
  export enum RejectionReason { NotPlaying = 'not-playing', InvalidMove = 'invalid-move' }
  export enum LevelState { Locked = 'locked', Unlocked = 'unlocked', Completed = 'completed' }
  export enum Difficulty { Easy = 'easy', Medium = 'medium', Hard = 'hard' }
  ```
  Same files as today. `GameStatus.isOver()` and `LevelState.max()` disappear.

- [ ] **Step 1:** Rename every use in tests and fakes to the new members (`GameStatus.playing` →
  `GameStatus.Playing`, `RejectionReason.notPlaying` → `RejectionReason.NotPlaying`, `LevelState.unlocked`
  → `LevelState.Unlocked`, `Difficulty.easy` → `Difficulty.Easy`, …). Delete `game-status.test.ts`.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL (members undefined).
- [ ] **Step 3:** Turn the four classes into the enums above. `GameResult.of` checks
  `props.outcome === GameStatus.Playing`. `LevelRecord.merge` takes the further state through a
  module-level `const LEVEL_STATE_RANK: Record<LevelState, number>` with computed keys
  `[LevelState.Locked]: 0, [LevelState.Unlocked]: 1, [LevelState.Completed]: 2`. Update `src/` callers.
- [ ] **Step 4:** Run the four checks. Expected: all green.
- [ ] **Step 5:** Commit `refactor(engine): replace closed-set classes with string enums`.

---

### Task 2: Match values as primitives

Removes `Score`, `Points`, `Stars`, `ElapsedTime`, `Seed`, `TurnNumber`, `UndoLimit`; `FinalScore` becomes an
interface.

**Files:**
- Delete: `src/domain/shared/{score,stars,elapsed-time,seed,turn-number,undo-limit}.ts` and their `.test.ts`
- Modify: `src/domain/shared/final-score.ts` (+ its test), `src/domain/engine/{game-engine,game-state,
  scoring-policy,snapshot,snapshot-history,variant-factory}.ts`, `src/domain/progress/{level-record,
  player-progress}.ts`, `tests/fakes/{fake-variant,progress-fixtures}.ts`, engine/factory/progress tests
- Delete: `src/domain/shared/final-score.test.ts` if it only tested construction

**Interfaces:**
- Produces:
  ```ts
  export interface FinalScore { readonly score: number; readonly stars: number | null }
  // GameState: readonly turn: number   (first turn is 0)
  // IScoringPolicy<TState>:
  points(before: TState, after: TState, events: readonly GameEvent[]): number;
  finalScore(end: TState, score: number, elapsedMs: number): FinalScore;
  // GameEngine: get score(): number; finalScore(elapsedMs: number): FinalScore
  // constructor(initial, rules, scoring, bus, undoLimit: number)   (0 none, n bounded, Infinity unlimited)
  // Snapshot<TState>: { state: TState; score: number }
  // IGameVariantFactory.createEngine(seed: number, bus, level?)   (renamed in Task 5)
  // BaseVariantFactory: protected abstract readonly undoLimit: number
  // LevelRecord: bestStars: number, bestScore: number; PlayerProgress: highScore: number
  ```
- `SnapshotHistory` constructor takes `limit: number` and keeps `done.slice(Math.max(0, done.length - limit))`.

- [ ] **Step 1:** Rewrite the tests and fakes with plain numbers (`Score.of(5)` → `5`, `Stars.of(3)` → `3`,
  `Seed.of(7)` → `7`, `ElapsedTime.ofMillis(60_000)` → `60_000`, `UndoLimit.none` → `0`,
  `UndoLimit.of(1)` → `1`, `UndoLimit.unlimited` → `Infinity`, `FinalScore.of(s, st)` → `{ score: s, stars: st }`).
  Assertions that read `.value` read the number directly.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Change the domain to the interfaces above; `Math.max` replaces `.max()`; the engine starts
  its score at `0` and adds the points. Delete the six value-object files.
- [ ] **Step 4:** Run the four checks. Expected: all green.
- [ ] **Step 5:** Commit `refactor(engine): use plain numbers for score, stars, time, seed, turn and undo limit`.

---

### Task 3: Identifiers as primitives and levels as an interface

**Files:**
- Modify: `src/domain/shared/game-id.ts`, `src/domain/levels/level-definition.ts`,
  `src/domain/hex/hex-coord.ts` (+ test), `src/domain/engine/variant-factory.ts`,
  `src/domain/progress/{player-progress,game-result}.ts`, `src/application/ports/out/{level-repository,
  leaderboard-gateway,progress-repository}.ts`, `src/application/use-cases/{get-levels,get-leaderboard,
  sync-progress}.ts` and their tests, `tests/fakes/*` that use them, `tests/integration/use-case-aspects.test.ts`
- Delete: `src/domain/levels/{level-id,level-number}.ts` (+ tests), `src/domain/shared/game-id.test.ts`,
  `src/domain/shared/invalid-value-error.ts`

**Interfaces:**
- Produces:
  ```ts
  export type GameId = string;                       // src/domain/shared/game-id.ts
  export interface LevelDefinition {                 // src/domain/levels/level-definition.ts
    readonly id: string;
    readonly gameId: GameId;
    readonly number: number;                         // from 1
    readonly difficulty: Difficulty;
  }
  // ILevelRepository.findByNumber(gameId: GameId, number: number)
  // LeaderboardQuery.level?: number; GetLeaderboardInput.level?: number
  // HexCoord.of throws RangeError for non-integer q or r
  ```
- `FakeLevel` becomes a function `fakeLevel(gameId: GameId, number: number): LevelDefinition` with
  `id: \`${gameId}-${number}\``, `difficulty: Difficulty.Easy`.

- [ ] **Step 1:** Rewrite tests and fakes: `GameId.of('hexa-fit')` → `'hexa-fit'`, `LevelNumber.of(2)` → `2`,
  `new FakeLevel(g, n)` → `fakeLevel(g, n)`. In `hex-coord.test.ts` the non-integer case expects
  `toThrow(RangeError)`. Delete the tests of the removed files.
- [ ] **Step 2:** Run `npm test`. Expected: FAIL.
- [ ] **Step 3:** Change the code to the interfaces above. `PlayerProgress.stateOf(level: number)` uses
  `level === 1` and `level - 1`. Delete the files listed.
- [ ] **Step 4:** Run the four checks. Expected: all green.
- [ ] **Step 5:** Commit `refactor(levels): use plain strings and numbers for game and level identifiers`.

---

### Task 4: Progress as data and pure functions

**Files:**
- Create: `src/domain/progress/progress-rules.ts`, `src/domain/progress/progress-rules.test.ts`
- Modify: `src/domain/progress/{level-record,player-progress,game-result,progress-model,progress-errors}.ts`,
  `src/application/ports/out/progress-repository.ts`, `src/application/use-cases/{get-levels,sync-progress}.ts`,
  `tests/fakes/{progress-fixtures,fake-variant,in-memory-progress-repository,unavailable-progress-repository}.ts`
- Delete: `src/domain/progress/{player-progress,level-record,game-result}.test.ts`

**Interfaces:**
- Consumes: `GameId`, `LevelDefinition` (Task 3), `FinalScore` (Task 2), enums (Task 1).
- Produces:
  ```ts
  export interface LevelRecord {
    readonly number: number;
    readonly state: LevelState.Unlocked | LevelState.Completed;
    readonly bestStars: number;
    readonly bestScore: number;
  }
  export interface PlayerProgress {
    readonly gameId: GameId;
    readonly highScore: number;
    readonly levels: readonly LevelRecord[];        // sorted by number
  }
  export interface GameResult {
    readonly gameId: GameId;
    readonly outcome: GameStatus.Won | GameStatus.Lost;
    readonly finalScore: FinalScore;
    readonly level?: LevelDefinition;
  }
  // progress-rules.ts
  export function emptyProgress(gameId: GameId): PlayerProgress;
  export function mergeProgress(a: PlayerProgress, b: PlayerProgress): PlayerProgress; // throws ProgressMismatchError
  export function levelState(progress: PlayerProgress, level: number): LevelState;
  ```
  `InvalidProgressError` is deleted; `ProgressMismatchError` stays. `IProgressModel.record(progress, result)`
  keeps its shape with the new types.
- Fixtures: `levelRecord(number, stars, bestScore, state = LevelState.Unlocked): LevelRecord` and
  `playerProgress(gameId, highScore, ...levels): PlayerProgress` return plain objects; `recordView` and
  `progressView` are deleted (plain data compares with `toEqual`).

- [ ] **Step 1: Write `progress-rules.test.ts`.** Port every `merge` and `stateOf` test from
  `player-progress.test.ts` with the same names, now calling `mergeProgress` / `levelState` and asserting
  with `toEqual` on plain objects. The `recordFor` tests go (callers use `levels.find`). Drop
  `should_throw_when_two_records_share_a_level`, the locked-record test and the playing-result test (the
  types forbid them). Add:
  ```ts
  it('should_collapse_duplicate_levels_when_one_side_repeats_a_level', () => {
    // Arrange
    const local = playerProgress('hexa-fit', 0, levelRecord(1, 1, 10), levelRecord(1, 3, 5));
    // Act
    const merged = mergeProgress(local, emptyProgress('hexa-fit'));
    // Assert
    expect(merged.levels).toEqual([levelRecord(1, 3, 10)]);
  });
  ```
  The merge results stay sorted by level number: keep a test that merges `[3]` with `[1]` and expects
  levels `[1, 3]`.
- [ ] **Step 2:** Run `npx jest src/domain/progress`. Expected: FAIL (module not found).
- [ ] **Step 3:** Write `progress-rules.ts`; turn the three classes into the interfaces; move the state
  rank table here. Update the use cases (`levelState(progress, level.number)`, `mergeProgress(local, remote)`),
  the repository port doc (`load` returns `emptyProgress(gameId)`), the fakes and `FakeProgressModel`
  (`highScore: Math.max(progress.highScore, result.finalScore.score)`). Delete the old tests.
- [ ] **Step 4:** Run the four checks. Expected: all green.
- [ ] **Step 5:** Commit `refactor(progress): hold progress as plain data with pure merge and unlock rules`.

---

### Task 5: Undo and redo as a Decorator

**Files:**
- Create: `src/domain/engine/match.ts`, `src/domain/engine/undoable-match.ts`,
  `src/domain/engine/undoable-match.test.ts`
- Modify: `src/domain/engine/{game-engine,snapshot,snapshot-history,lifecycle,variant-factory,undoable}.ts`,
  `src/domain/engine/{game-engine,variant-factory}.test.ts`, `tests/fakes/fake-variant.ts`,
  `tests/architecture/single-entry-point{,.test}.ts`

**Interfaces:**
- Consumes: Task 2's engine (`score: number`, `finalScore(elapsedMs)`), `SnapshotHistory(limit: number)`.
- Produces:
  ```ts
  // match.ts
  export interface IMatch<TMove extends IMove, TState> {
    readonly state: TState;
    readonly score: number;
    readonly status: GameStatus;
    submitMove(move: TMove): TurnResult<TState>;
    pause(): void;
    resume(): void;
    finalScore(elapsedMs: number): FinalScore;
  }
  // snapshot.ts
  export interface Snapshot<TState> { readonly state: TState; readonly score: number }
  export interface IRestorable<TState> {
    snapshot(): Snapshot<TState>;
    restore(snapshot: Snapshot<TState>): void;
  }
  // undoable.ts — unchanged: undo(), redo(), canUndo(), canRedo()
  // game-engine.ts
  class GameEngine<TCell, TMove, TState> implements IMatch<TMove, TState>, IRestorable<TState>
  constructor(initial: TState, rules, scoring, bus)                 // no undo limit, no history
  // undoable-match.ts
  class UndoableMatch<TMove, TState> implements IMatch<TMove, TState>, IUndoable
  constructor(inner: IMatch<TMove, TState> & IRestorable<TState>, limit: number)
  // variant-factory.ts
  export interface NewMatch<TMove extends IMove, TState> {
    readonly match: IMatch<TMove, TState>;
    readonly undo: IUndoable | null;
  }
  IGameVariantFactory.createMatch(seed: number, bus: GameEventBus, level?: LevelDefinition): NewMatch<TMove, TState>
  ```
- `ILifecycleState` gains `restoreTo(status: GameStatus): ILifecycleState`: `PausedState` returns itself
  when `status` is `Playing`; every state otherwise returns `lifecycleFor(status)`. `GameEngine.restore`
  uses it, so a paused match stays paused.
- `BaseVariantFactory.createMatch`: build the engine; if `this.undoLimit > 0` return
  `{ match: wrapped, undo: wrapped }` with `wrapped = new UndoableMatch(engine, this.undoLimit)`, else
  `{ match: engine, undo: null }`.

- [ ] **Step 1: Write `undoable-match.test.ts`.** Move the ten tests of `describe('GameEngine undo and redo')`
  out of `game-engine.test.ts`, building the match with
  `new FakeVariantFactory(limit).createMatch(seed, new GameEventBus())` and using `match` to play and
  `undo!` to undo. Drop `should_never_allow_undo_when_the_variant_has_no_undo`: Step 2 covers it in the
  factory tests. Add:
  - `should_undo_every_move_when_the_limit_is_unlimited`: limit `Infinity`, play `adding(1)` three times,
    undo three times → `match.score` is `0`, `undo.canUndo()` is `false`.
  - `should_be_playing_again_when_the_losing_move_is_undone`: play `FakeMove.losing()`, undo →
    `match.status` is `GameStatus.Playing` and `match.submitMove(FakeMove.adding(1))` is an `AcceptedTurn`.
  - `should_stay_paused_when_undoing_while_paused`: play `adding(1)`, `pause()`, undo →
    `match.score` is `0` and `match.submitMove(FakeMove.adding(1))` is a `RejectedTurn` with reason
    `RejectionReason.NotPlaying`.
- [ ] **Step 2: Update `variant-factory.test.ts`.** `createEngine` → `createMatch`.
  `should_let_the_engine_undo_when_the_variant_allows_it` becomes
  `should_undo_moves_played_through_the_match_when_the_variant_allows_it`: limit `1`, `match.submitMove(adding(5))`,
  `undo!.undo()` → `match.score` is `0` (this proves the match the application plays is the decorated one).
  `should_give_the_engine_no_undo_when_the_variant_has_none` becomes
  `should_return_no_undo_when_the_variant_has_none`: limit `0` → `expect(undo).toBeNull()`.
- [ ] **Step 3: Extend `single-entry-point.test.ts`.** Add `'game-engine'` and `'snapshot'` to the
  `it.each` of internals, and a test `should_report_a_bypass_when_an_undoable_match_is_built_outside_the_engine_module`
  with source `new UndoableMatch(engine, 1);`.
- [ ] **Step 4:** Run `npm test`. Expected: FAIL.
- [ ] **Step 5:** Implement the interfaces above. `UndoableMatch.submitMove`: `const before = inner.snapshot()`,
  delegate, and when the result is an `AcceptedTurn` call `history.record(before, inner.snapshot())`.
  `undo`/`redo` take the snapshot from the history and `inner.restore(it)`. Every other `IMatch` member
  delegates. Remove `IUndoable`, the history and the undo limit from `GameEngine`, and its "ISP cost" comment.
  In `single-entry-point.ts`, widen `INTERNAL_IMPORT` to `engine/(snapshot-history|snapshot|game-engine)`
  and add `NEW_UNDOABLE = /new\s+UndoableMatch\s*[<(]/`.
- [ ] **Step 6:** Run the four checks. Expected: all green.
- [ ] **Step 7:** Commit `refactor(engine): move undo and redo from the engine into an undoable match decorator`.

---

### Task 6: Documentation

**Files:**
- Modify: `README.md` (sections "Progress and sync", "Generic engine", project structure comments),
  `docs/SOLUTION_FIRST_APPROACH.md` (section 3.0 and the "aggregate root" mentions, lines ~16, ~33, ~84–99,
  ~262, ~536), `docs/superpowers/specs/2026-11-30-simplify-domain-design.md` (status → approved)

- [ ] **Step 1: README.** Rewrite "Progress and sync" for `PlayerProgress`/`LevelRecord` as data and
  `mergeProgress`/`levelState` in `progress-rules.ts` (keep the merge-rule bullets and properties).
  Replace "Value objects" with: the domain uses primitives, string enums for closed sets, and trusts its
  types; untrusted data (storage, API, level files) is validated in the adapters with zod. Delete "ISP cost".
  In the engine table: `GameEngine` implements `IMatch` and `IRestorable`; new row **Decorator** —
  `UndoableMatch` (`undoable-match.ts`) wraps the engine for variants with `undoLimit > 0` (Fit `Infinity`,
  Merge `1`), and Merge offers redo beyond FUN-08; Memento row names `UndoableMatch` as the owner of the
  history. Update "A match changes in one place" for `createMatch` returning `{ match, undo }` and the
  wider architecture test. Fix the bounded-generics list and the `domain/` comments of the structure tree
  (no "DDD tactical patterns", no value-object lists).
- [ ] **Step 2: SOLUTION_FIRST_APPROACH.** Add under the 3.0 heading: "Superseded on 2026-11-30 by
  `docs/superpowers/specs/2026-11-30-simplify-domain-design.md`: the domain no longer uses DDD tactical
  patterns." and adjust the lines that call the engine an aggregate root or require value objects.
- [ ] **Step 3:** Set the design doc status to `approved (2026-11-30)`.
- [ ] **Step 4:** Run `npm run format:check`. Expected: green.
- [ ] **Step 5:** Commit `docs(readme): describe the plain-data domain and the undoable match decorator`.

`AI_USAGE.md` (Entries 006 and 007) is drafted by `/open-pr`; its "Team modifications" come from the user.
