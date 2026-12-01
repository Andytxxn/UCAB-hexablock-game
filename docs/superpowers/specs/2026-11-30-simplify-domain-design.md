# Simplify the domain layer — design

**Date:** 2026-11-30 · **Branch:** `refactor/simplify-domain` · **Status:** approved (2026-11-30)

## Intent

The domain layer was modelled with DDD tactical patterns: value objects for every number and string,
entities, aggregate roots. That costs more than it gives here. Several types wrap the same thing (`Score`,
`Points`, `FinalScore.score` and `Stars` are all "a non-negative integer with `max`"; `LevelId` and
`LevelNumber` both name a level), and every rule is spread over small classes. The team drops tactical DDD
to make the domain simpler to read and to explain, without losing what the statement requires.

The second reason is a design error: `GameEngine` implements `IUndoable`, so Hexa Lines and Hexa Sort carry
`undo`, `redo`, `canUndo` and `canRedo` methods that do nothing. That breaks ISP, and the "ISP cost" written
in the README does not justify it. Undo moves to a Decorator that only the variants with undo get.

## Goals

- The domain holds the business rules only, as plain TypeScript: no imports from outside `src/domain/`,
  no framework, no tactical DDD vocabulary (value object, entity, aggregate) in code or docs.
- Values that carry no behaviour become primitives or plain readonly interfaces. Closed sets become
  string enums (team decision, 2026-11-30: cleaner, harder to mistype and easier to change than unions of
  string literals). Regular `enum` with string values, never `const enum`: Babel compiles each file on its
  own and does not support `const enum` across files.
- `GameEngine` no longer implements `IUndoable`. Undo and redo live in a Decorator, `UndoableMatch`, built
  only for the variants with an undo limit above zero (Hexa Fit: unlimited, Hexa Merge: one move).
- Every behaviour that exists today keeps working and stays tested: the engine flow, the lifecycle, undo and
  redo (now through the decorator), the progress merge rule (identical to the backend's) and the unlock rule.

## Non-goals

- No new use cases (no `UndoMoveUseCase` yet), no variant implementations, no adapters.
- No change to the application layer beyond following the new domain types.
- No change to the AOP decorators, the ports' shape or the git/CI harness.

## Anti-goals (a failure even if it compiles)

- A conditional on the variant type anywhere (engine, factory, use cases).
- Any engine or match carrying methods that do nothing for its variant.
- Two ways to play a move: with undo, the only `submitMove` the application can reach is the decorator's.
- Losing or changing the sync merge rule or the unlock rule.
- Dropping a mandatory pattern (Strategy, Abstract Factory) or Clean Architecture's dependency rule.

## Constraints (from `docs/SPEC.md`, not negotiable)

- ARC-01..07: Clean Architecture, dependency rule, domain with no external dependencies, generic use cases.
- PAT-01..03: GoF patterns over the three categories, Strategy and Abstract Factory mandatory, each one
  documented in the README with a real code reference.
- ENG requirements: one generic engine (`HexBoard<TCell>`, `IGameRules`, `GameEngine`, `IScoringPolicy`),
  a fifth variant addable with new classes or configuration only.
- FUN-08: undo/redo in Hexa Fit, undo of one move in Hexa Merge (Merge also gets redo, see section 3). FUN-09: local progress per variant.
- TDD, AAA, `should_..._when_...` names, behaviour-not-implementation (CLAUDE.md "Testing").
- The statement does not require DDD; removing it conflicts with no requirement.

## Approaches considered for undo

| | Approach | Trade-off |
|---|---|---|
| **A (chosen)** | **Decorator** `UndoableMatch` wraps the engine and adds the history. Only factories with an undo limit > 0 wrap. | Engine stays free of undo. One `submitMove` per match. Adds a structural pattern. The engine must expose a narrow way to take and restore a snapshot, used only by the decorator. |
| B | **Command**: each move is an object with `execute`/`undo` (the statement's suggestion). | Every variant must write the inverse of each move, or snapshot anyway. More code per variant. |
| C | History in the application layer (session), engine exposes `snapshot`/`restore`. | Restore is reachable from the application; undo is no longer a domain rule. |

The team picked **A**.

## Design

### 1. Plain data instead of value objects

| Today | After | Where the rule goes |
|---|---|---|
| `GameId` | `type GameId = string` | Which ids exist is decided by the registry in `main/` (unchanged). The format check is dropped. |
| `Score`, `Points` | `number` | The engine adds points; `Math.max` where a best is kept. |
| `FinalScore` | `interface FinalScore { score: number; stars: number \| null }` | — |
| `Stars` | `number` (0–3) | The scoring policies produce them; their tests pin the range. |
| `Seed`, `ElapsedTime`, `TurnNumber` | `number` (`elapsedMs` in names) | — |
| `UndoLimit` | `number`: `0` none, `n` bounded, `Infinity` unlimited | `keepLatest` becomes a slice inside the history. |
| `GameStatus` | `enum GameStatus { Playing = 'playing', Won = 'won', Lost = 'lost' }` | `isOver` becomes `status !== GameStatus.Playing` where needed. |
| `LevelState` | `enum LevelState { Locked = 'locked', Unlocked = 'unlocked', Completed = 'completed' }` | Ordering lives in the merge function (rank table keyed by the enum). |
| `Difficulty` | `enum Difficulty { Easy = 'easy', Medium = 'medium', Hard = 'hard' }` | — |
| `LevelId`, `LevelNumber` | `string`, `number` | `isFirst`/`previous` become `n === 1` / `n - 1` in the unlock function. |
| `RejectionReason` | `enum RejectionReason { NotPlaying = 'not-playing', InvalidMove = 'invalid-move' }` | — |
| `InvalidValueError`, `requireNaturalNumber`, `InvalidProgressError` | removed | See "Validation" below. |

`HexCoord` stays a small class: it has real behaviour (`key`, `equals`, and later neighbours and rotation).
It keeps its integer check and throws a `RangeError` now that `InvalidValueError` is gone. *(Builder's
call.)* "Entities" as the name of the innermost Clean Architecture ring stays in the docs: it is Clean
Architecture's term (SPEC section 6), not DDD's. `HexBoard`, the lifecycle states, the event classes and `AcceptedTurn` /
`RejectedTurn` stay as they are, only with the new primitive types inside.

### 2. Levels and progress as data plus pure functions

- `LevelDefinition` becomes an interface `{ id: string; gameId: GameId; number: number; difficulty:
  Difficulty }`. Variant levels (`FitLevel`, `SortLevel`, later) extend it; their Builders validate the
  configuration files.
- `LevelRecord` becomes `{ number: number; state: LevelState.Unlocked | LevelState.Completed; bestStars:
  number; bestScore: number }`. The type itself forbids a `locked` record, so the runtime check goes away.
- `PlayerProgress` becomes `{ gameId: GameId; highScore: number; levels: readonly LevelRecord[] }`.
- `GameResult` becomes `{ gameId: GameId; outcome: GameStatus.Won | GameStatus.Lost; finalScore:
  FinalScore; level?: LevelDefinition }`. The type forbids a `Playing` outcome.
- The rules move to `src/domain/progress/progress-rules.ts` as pure functions:
  - `emptyProgress(gameId)`.
  - `mergeProgress(a, b)`: same rule as today and as the backend (max of every field, a level on one side
    only is kept, result sorted by level number). Throws `ProgressMismatchError` for different games.
  - `levelState(progress, number)`: a played level keeps its state, level 1 is unlocked, level n unlocks
    when n − 1 is completed, otherwise locked.
- `IProgressModel` stays (Strategy) with the new types.

### 3. Undo as a Decorator

```
IMatch<TMove, TState>                      the match the application plays
  state, score, status
  submitMove(move): TurnResult<TState>
  pause(), resume()
  finalScore(elapsedMs): FinalScore

IUndoable                                  only the variants with undo
  undo(), redo(), canUndo(), canRedo()

GameEngine        implements IMatch, IRestorable<TState>
UndoableMatch     implements IMatch, IUndoable      (wraps a GameEngine)
```

- `IRestorable<TState>` is the engine's narrow originator interface: `snapshot(): Snapshot<TState>` and
  `restore(snapshot)`. Only `UndoableMatch` depends on it; the application never sees it. Restore
  recomputes the lifecycle from the rules (undoing a winning move resumes the match), as today. These two
  methods work the same in every variant, so no engine carries a method that does nothing.
- `UndoableMatch` delegates every `IMatch` call to the engine. Its `submitMove` takes a snapshot before,
  delegates, and records before/after when the turn is accepted. `undo` restores the "before", `redo` the
  "after", so redo never replays a random draw. The history is bounded by the undo limit.
- Hexa Merge gets redo too (team decision, 2026-11-30): FUN-08 and MRG-09 only ask for undo of one move,
  but one `IUndoable` for Fit and Merge keeps a single interface and a single decorator, and redo works for
  real in Merge (it restores the undone "after", with no new random draw), so no method does nothing. The
  README states that Merge offers redo beyond the statement.
- `Snapshot` becomes a plain interface `{ state; score }`. `SnapshotHistory` stays as the Memento caretaker,
  now owned by `UndoableMatch` instead of the engine.
- Factory: `IGameVariantFactory.createMatch(seed, bus, level?)` replaces `createEngine` and returns
  `{ match: IMatch<TMove, TState>; undo: IUndoable | null }`. `BaseVariantFactory` builds the engine and,
  when `undoLimit > 0`, wraps it and returns the same `UndoableMatch` as both `match` and `undo`; otherwise
  `match` is the bare engine and `undo` is `null`. The check is on configuration, not on the variant type.
  The bare engine is never returned when it is wrapped, so there is one way to play.
- `tests/architecture/single-entry-point` keeps its rule (no `new GameEngine` and no `SnapshotHistory`
  import outside `src/domain/engine/`), extended to `new UndoableMatch` and to any import of `GameEngine`
  or `IRestorable` outside `src/domain/engine/`. The bare engine returned to variants without undo is typed
  as `IMatch`, so this keeps `snapshot`/`restore` out of reach of the application. *(Builder's call.)*

### 4. Validation

Value objects used to reject bad numbers wherever they were built. After the change, the domain trusts its
types, and validation happens where untrusted data enters: the storage and API adapters and the level
parser (zod, already in the stack). None of those adapters exist yet; the README states the rule so they
are written that way.

### 5. Patterns after the change

Strategy (rules, scoring, progress model), Abstract Factory + Factory Method (variant factory), State
(lifecycle), Memento (snapshot and history), **Decorator (UndoableMatch, new)**, Observer (event bus),
Prototype (`copy()`). Builder stays planned for the level files.

### 6. Documentation

- README: rewrite "Progress and sync" and "Generic engine" for plain data and the decorator; replace the
  "Value objects" paragraph with the plain-data rule and where validation lives; delete "ISP cost"; add the
  Decorator row; update the bounded-generics list and the project-structure comments.
- `docs/SOLUTION_FIRST_APPROACH.md`: section 3.0 ("DDD tactical patterns, no loose primitives") and the
  places that call the engine an aggregate root are marked superseded by this design.
- `AI_USAGE.md`: update Entry 006 (domain model design with DDD) and Entry 007 (generic engine) with this
  change. "Team modifications" come from the team.

## Left to the builder

- File names and splits inside `src/domain/` (for example where `IMatch` and `IRestorable` live).
- Whether to keep `AcceptedTurn` / `RejectedTurn` as classes or move to a discriminated union (keep as
  classes unless it simplifies the code).
- The order of the commits, as long as each is one logical change with the suite green.

## Revision (team decisions, 2026-12-01)

- **No type or value checks at the callers.** Classes carry their own behaviour instead of being checked
  from outside (`instanceof AcceptedTurn`, `turn.status === GameStatus.Won`). `AcceptedTurn` and
  `RejectedTurn` become one `TurnResult` with `accepted()`, `reason` and `ifAccepted(apply)`. The end of
  the match (`GameWon`, `GameLost`) is published by the lifecycle's finished states, and `lifecycleFor`
  is a lookup table.
- **Lifecycle as the State context.** `Lifecycle` holds the current state and changes it itself
  (`lifecycle.pause()`), so the engine never reassigns it. `restoreTo` is removed; `lifecycleFor` is the
  only way to go from a status to a state.
- **Undo and redo only while playing.** `canRestore()` is true only in the playing state. The engine's
  `restore` does nothing otherwise, and `UndoableMatch.canUndo()`/`canRedo()` are false, so the history
  does not move. Consequence: a won or lost match cannot be undone (in Hexa Merge, the move that fills the
  board is final), and a paused match must be resumed first. This replaces "undoing a winning move resumes
  the match" in section 3.
- **`Score` is a value object**, the one exception to section 1: the running score of a match starts at
  zero and grows only by whole, non-negative points. `FinalScore.score` stays a number (plain data that
  goes to progress and the API).
- `finalScore(elapsedMs)` keeps its parameter: FIT-06 gives Hexa Fit's stars by moves **and time**, and
  the clock lives outside the domain (a pause stops it), so the application passes the elapsed time.
- **No seed in `createMatch`.** It becomes `createMatch(bus, level?)`. A variant that draws at random (Hexa
  Lines, Hexa Merge) receives its seeded generator in its concrete factory's constructor, which keeps
  MRG-08 (injectable, reproducible); Hexa Fit and Hexa Sort carry no seed.
- **The backend owns the sync merge.** `mergeProgress` and `ProgressMismatchError` leave the client. The
  remote side becomes `IProgressGateway.sync(progress)`: the client sends its local progress to
  `PUT /games/{gameId}/progress` and stores the merged progress the backend returns. The rule is written
  once, so client and backend cannot drift apart. This replaces the merge rule of section 2.

## Revision (team decisions, 2026-12-01, `refactor/generic-game-stats`)

- **No lifecycle, no pause, no `GameStatus`.** Pause is not a requirement. `IGameRules.canContinue(state)`
  says whether the match goes on; the engine checks it, then `isValid`, before `playTurn`, so `playTurn`
  only gets valid moves and returns `{ newState, events }`. The rules announce the end: the move that ends
  the match carries `GameWon` or `GameLost` among its events. Undo and redo work only while the match can
  continue.
- **`TurnResult`** is `accepted()` or `rejectedFor(reason)`, with no generic and no nullable fields.
- **Generic stats.** `Score`, `FinalScore` and `GameResult` are removed. The engine holds `TStats` without
  looking inside; `IScoringPolicy<TState, TStats>` creates them (`initialStats`), updates them after each
  accepted turn with the state before and after and the events (`update`), and closes them (`final`).
  Elapsed time is part of `TStats`: the policy reads `IClock`, now declared in the domain. Snapshots hold
  `{ state, stats }`, so an undone move is no longer counted.
- **Generic progress.** `PlayerProgress` becomes `GameProgress<TProgress>` (`{ gameId, progress }`), with
  `EndlessProgress { highScore }` and `LevelProgress { levels }`. `IProgressModel<TProgress, TStats>` has
  `empty()` and `record(progress, stats)`; the repository and the gateway are typed by `TProgress`.
- **Backend:** the progress JSON keeps its single shape and the adapters translate. The game-wide ranking of
  the level-based games is computed by the server from their levels (to agree with the API team), since the
  client no longer sends a high score for them.

## Revision (team decision, 2026-12-01, `refactor/single-match-interface`)

- **One match type, no `NewMatch`.** `createMatch` returns `IMatch` (`IPlayable` + `IUndoable`). Every
  factory wraps its engine in `UndoableMatch` with the variant's undo limit, so the `undoLimit > 0` check is
  gone; with a limit of 0 (Hexa Lines, Hexa Sort) the history keeps nothing and `canUndo()`/`canRedo()` are
  always false. The engine implements only `IPlayable` and `IRestorable`. This replaces "Lines and Sort carry
  no undo methods" from section 3: undo is now a capability of configured size, used by its one client in
  every variant. The match screen shows the undo and redo buttons only while `canUndo()` or `canRedo()` is
  true (presentation is not built yet).
