# Solution first approach — game (mobile client)

> **Read this first.**
>
> - **This is not the architecture of the project.** It is not even a first version of it. It is a first
>   approach: one possible way to lay out a solution, written down so the team has something concrete to
>   look at, discuss and take apart.
> - **It was generated with AI** (Claude Code, Claude Fable 5.2, on 2026-11-21) from the project requirements
>   and the team's early design notes. Its purpose is to visualise ideas, not to make decisions.
> - **Nothing here is decided.** Architecture, generics, patterns and principles are team decisions. Every
>   choice below is a proposal, and section 13 lists the ones that most need a human answer.
> - **It has not been validated with code.** No stack is chosen yet, so nothing was compiled. Expect contracts
>   to change as soon as they are implemented.
> - The pseudocode is language-neutral. Names are suggestions.
> - **Revised on 2026-11-28** with Claude Code (Claude Opus 5.5) after a team review: DDD tactical patterns
>   and no loose primitives in the domain (section 3.0), pure piece sources whose position lives in the state,
>   `validMoves` removed from `IGameRules`, and the variant factory receiving a seed instead of a generator.
> - **Revised on 2026-11-30:** sections 3.0, 3.2, 3.5, 3.11 and the value-object vocabulary throughout are
>   superseded by `docs/superpowers/specs/2026-11-30-simplify-domain-design.md` (see the notes there).
> - **Revised on 2026-12-01:** the lifecycle and pause (sections 3.2 to 3.4), `GameStatus`, `Score`,
>   `FinalScore`, `GameResult` and `PlayerProgress` are gone. The rules end the match (`canContinue`, and
>   `GameWon`/`GameLost` among their events), the scoring policy keeps generic `TStats`, and progress is
>   `GameProgress<TProgress>`. See the README, "Generic engine" and "Progress and sync", and the revision
>   section of the design above.
>
> The sibling document for the backend is `docs/SOLUTION_FIRST_APPROACH.md` in `UCAB-hexablock-api`.

## 1. Ideas the approach rests on

- **Rules know the game and keep nothing.** They receive a state and a move, and return a new state plus
  what happened.
- **The engine keeps the match and does not know which game it is.** Current state, score, lifecycle and
  notifications.
- **The domain does not draw.** It hands out state and events; the presentation turns them into something
  drawable.
- **Generics are closed in one place.** Each variant is registered as an already-typed module; nobody
  outside it casts.
- **A piece exists only if something uses it.** Every interface has at least one consumer in the design.
- **The domain speaks its own language.** It is modelled with DDD tactical patterns: value objects, entities,
  aggregates, domain events and domain services. There are no loose primitives in the domain: a number or a
  string only exists inside a value object that guards its invariant (section 3.0). The outer layers may use
  primitives and convert them at the edge.

The short version of the two central pieces:

| Piece | Answers | Holds state? | Knows the variant? |
|---|---|---|---|
| `IGameRules` | "What is this game?" Is a move valid, what does it do, is the match over | No | Yes, it *is* the variant |
| `GameEngine` | "What is happening in this match?" Current state, score, paused or not, who to notify | Yes | No |

## 2. Layers

```
4. Frameworks    expo-router routes, CompositionRoot with VariantModule and VariantRegistry
        │ depends on
3. Adapters      presentation: screens, BoardRenderer, ViewModel, presenters, gesture mappers
                 infrastructure: repositories, state mappers, level parsers, API client, audio, random, clock
        │ depends on
2. Application   GameSession, use cases, ports, AOP decorators
        │ depends on
1. Domain        engine, rules, states, moves, events, geometry, board, pieces, variant factories, levels, progress
```

Dependencies point inward only. The domain imports nothing from the UI framework, storage or network.

The folders follow the README, "Project structure". Layer 3 is split in two folders that never import each
other, `presentation/` (driving side) and `infrastructure/` (driven side):

```
src/
  domain/
    shared/        value objects used by several modules: GameId, Score, Points, Stars, Seed, SourceCursor…
    engine/        GameEngine, IGameRules, BaseGameRules, GameState, TurnResult, lifecycle, undo, events
    hex/           HexCoord, HexGeometry, HexBoard, IBoardShape, Piece
    variants/      hexa-lines/  hexa-fit/  hexa-sort/  hexa-merge/   (rules, state, move, scoring, factory, domain service)
    levels/        LevelDefinition, FitLevel, SortLevel, builders
    progress/      PlayerProgress, LevelRecord, IProgressModel
  application/     use-cases/ (and GameSession), ports/in, ports/out, aspects/
  presentation/    screens/, components/ (BoardRenderer, HexLayout), viewmodel/, variants/ (presenter, gesture mapper)
  infrastructure/  persistence/ (repositories, state mappers), levels/ (level parsers), api/, audio/, system/
  main/            composition root: VariantModule, VariantRegistry
  app/             expo-router routes
```

`VariantModule` lives in `main/` because it joins a presenter and a gesture mapper from `presentation/` with a
state mapper and a level parser from `infrastructure/`. The screens only see `IVariantModule`, declared in
`presentation/viewmodel/`.

## 3. Layer 1: domain

### 3.0 Modelling rules: DDD tactical patterns

> **Superseded on 2026-11-30** by `docs/superpowers/specs/2026-11-30-simplify-domain-design.md`: the domain
> no longer uses DDD tactical patterns (plain data, string enums and pure functions instead of value objects,
> entities and aggregates), and undo moved from `GameEngine` to the `UndoableMatch` decorator. The README
> describes the code as it is.

**The rule.** No loose primitives in the domain. Every number, string or flag that carries domain meaning
lives inside a value object that checks its invariant when it is created. That covers attributes,
parameters, return values and event data. The application, adapter and framework layers may use primitives;
they convert them at the edge (section 4.2 and section 5).

Two exceptions, both deliberate:

- **Boolean answers to a question** (`isValid`, `contains`, `isEmpty`, `canUndo`, `hasNext`,
  `hasAnyValidMove`). A yes/no answer has no invariant to protect. An *attribute* is never a boolean: a
  flag on an object becomes a closed-set value object (`GameStatus`, `LevelState`).
- **Private storage inside a domain class.** `HexBoard` keeps its cells in a map keyed by `HexCoord.key`,
  because the language's maps compare objects by reference. The key never appears in a signature.

Collections (`List`, `Set`, `Map`) of domain types are containers, not primitives. When a collection has an
invariant of its own it becomes a value object (`Line`, `Figure`, `ColorStack`, `NonEmptyList<T>`).

**How a value object is written.** Private constructor and a static `of(...)` that validates and throws
`InvalidValueError` when the invariant does not hold. Read-only fields, `equals(other)` by value, and
operations that return a new instance (`score.add(points)`). No setters.

**Value objects:**

| Value object | Wraps | Invariant | Used by |
|---|---|---|---|
| `GameId` | text | non-empty, kebab-case; values agreed with the backend | factory, levels, progress |
| `LevelId` | text | non-empty | levels |
| `LevelNumber` | integer | ≥ 1; `isFirst()`, `previous()` | levels, progress |
| `Difficulty` | closed set | easy · medium · hard | levels |
| `HexCoord` | integers `q`, `r` | both integers | everywhere |
| `HexDirection`, `Axis` | closed sets | 6 and 3 instances | geometry, `Merge` slides |
| `RotationSteps` | integer | 0 to 5, normalised modulo 6 | `Piece.rotated` |
| `Radius`, `Distance` | integer | `Radius` ≥ 1, `Distance` ≥ 0 | `HexagonShape`, `HexGeometry` |
| `Line` | ordered `HexCoord`s | at least one cell, all on one axis | `HexBoard.lines`, `LineDetector` |
| `Figure` | set of `HexCoord` | non-empty | `FitLevel`, `FigureShape` |
| `Piece<TCell>` | offsets + content | at least one cell; each catalogue sets its maximum | Lines, Fit |
| `TurnNumber` | integer | ≥ 0 | `GameState.turn` |
| `Points` | integer | ≥ 0 | `IScoringPolicy.points` |
| `Score` | integer | ≥ 0; `add(points)` | engine, `FinalScore`, progress |
| `Stars` | integer | 0 to 3 | `FinalScore`, `LevelRecord` |
| `StarThresholds` | moves and time per star | strictly ordered | `FitLevel`, `StarsScoring` |
| `ElapsedTime` | milliseconds | ≥ 0 | `finalScore` |
| `FinalScore` | `Score` + optional `Stars` | — | engine, progress |
| `GameStatus` | closed set | playing · won · lost | rules, engine |
| `RejectionReason` | closed set | not-playing · invalid-move | `RejectedTurn` |
| `UndoLimit` | none · `n` · unlimited | `n` ≥ 1 | factory, `SnapshotHistory` |
| `Seed` | integer | unsigned 32-bit | factory, `SortLevel` |
| `SourceCursor` | `Seed` + draw index | index ≥ 0; `next()` returns the following cursor | states, `IPieceSource`, `IRandom` |
| `NonEmptyList<T>` | list | at least one item | `IRandom.choose`, `FitLevel` |
| `Color`, `Palette` | closed palette, set of `Color` | `Palette` has ≥ 2 colours | Lines, Sort |
| `PieceId` | text | unique within its level | Fit |
| `ColorStack` | ordered `Color`s | non-empty; capacity to be defined | Sort |
| `NumberTile` | integer | power of two ≥ 2 | Merge |
| `Combo`, `TokenCount`, `GoalTarget` | integer | ≥ 1 | events, `SortLevel` |
| `LevelState` | closed set | locked · unlocked · completed, ordered; `max(other)` | `LevelRecord`, `PlayerProgress.stateOf` |

**Entities** have an identity that outlives their attribute values:

- `LevelDefinition` and its subclasses, identified by `LevelId` (section 3.10).
- `LevelRecord`, identified by `LevelNumber`, inside the progress aggregate (section 3.11).

**Aggregates**, each changed only through its root:

| Aggregate | Root | Contains | Invariants it guards |
|---|---|---|---|
| Match | `GameEngine` | the `TState` (with its `HexBoard`), the `Score`, the lifecycle state | state and score change together, only through `submitMove` or `restore`; no move outside `PlayingState` |
| Progress | `PlayerProgress` (identity `GameId`) | `LevelRecord`s, the high score | levels unlock in order; stars and high score never go down |

The match has no identity of its own because nothing outside the session refers to it and only its result is
stored. If a match in progress is ever saved (section 13), it gets a `MatchId`.

`GameState` and its subclasses belong to the match aggregate. They have no identity: rules copy them, never
share them.

**Domain events:** the events of section 3.6, immutable facts named in the past tense and made of value
objects.

**Domain services:** stateless operations that involve several objects and belong to none of them.
`HexGeometry`, `PlacementValidator`, `LineDetector`, `CoverageValidator`, `CascadeResolver` and
`SlideResolver`.

**Factories** in the DDD sense are the variant factories (section 3.8) and the level builders
(section 3.10).

### 3.1 Engine contracts

```
interface IMove { }                       // marker: bounds TMove

abstract class GameState<TCell> {
  board: HexBoard<TCell>
  turn: TurnNumber                        // accepted moves so far
  copy(): GameState<TCell>                // Prototype: basis for undo and for "apply on a copy"
}

interface IGameRules<TCell, TMove extends IMove, TState extends GameState<TCell>> {
  isValid(s: TState, m: TMove): bool
  playTurn(s: TState, m: TMove): TurnResult<TState>
  status(s: TState): GameStatus           // playing | won | lost
}

type TurnResult<TState> = AcceptedTurn<TState> | RejectedTurn

class AcceptedTurn<TState> {
  newState: TState
  events: List<GameEvent>                 // in the order they happened
  status: GameStatus
}

class RejectedTurn {                      // the state is unchanged
  reason: RejectionReason
}

interface IScoringPolicy<TState> {
  points(before: TState, after: TState, events: List<GameEvent>): Points
  finalScore(end: TState, score: Score, elapsed: ElapsedTime): FinalScore   // score + stars?
}

interface IPieceSource<TPiece> {          // pure: the same cursor always gives the same piece
  draw(at: SourceCursor): Draw<TPiece>
  hasNext(at: SourceCursor): bool         // false only when a fixed list is exhausted
}

class Draw<TPiece> {
  piece: TPiece
  next: SourceCursor                      // where the following draw starts
}

interface IRandom {                       // pure: the same cursor always gives the same choice
  choose<T>(at: SourceCursor, options: NonEmptyList<T>): T
}
```

How they are meant to be used:

- Rules never modify the state they receive: they work on `copy()`.
- The score is not part of the rules' state. The engine holds it, so a scoring policy can be swapped
  without touching rules or states.
- `finalScore` exists because Hexa Fit scores at the end (stars by moves and time). The other three
  variants would use a base class that returns the accumulated points with no stars.
- **`IGameRules` has no `validMoves`.** No one outside the rules needs the list of every move: the preview
  uses `isValid`, and the end-of-match checks (LIN-07, SRT-06, Merge with no slide left) only need to know
  whether *one* move exists. That is `hasAnyValidMove`, protected in `BaseGameRules` (section 3.3).
  Listing every Fit move (each piece, position and rotation) would be expensive and unused.
- **Piece sources and the random generator are pure.** They keep no position: the position is a
  `SourceCursor` stored in the state of every variant that draws during the match. So rules stay pure,
  restoring a snapshot also rewinds the source, and a saved state draws the same pieces when it is loaded.
  Looking at the next piece without taking it is `draw(cursor)` without keeping `next`, so there is no `peek`.
- `IRandom` is a counter-based generator: the result depends only on the seed and the draw index, as in
  Salmon et al., "Parallel Random Numbers: As Easy as 1, 2, 3" (SC '11). It is declared in the domain because
  rules and piece sources need it; its implementation lives outside and is injected into the factories. A turn
  that draws twice (Merge picks a cell and a value) advances the cursor twice.

### 3.2 GameEngine

> **Superseded on 2026-11-30** by `docs/superpowers/specs/2026-11-30-simplify-domain-design.md`: the domain
> no longer uses DDD tactical patterns (plain data, string enums and pure functions instead of value objects,
> entities and aggregates), and undo moved from `GameEngine` to the `UndoableMatch` decorator. The README
> describes the code as it is.

```
class GameEngine<TCell, TMove extends IMove, TState extends GameState<TCell>> implements IUndoable {
  - state: TState
  - score: Score
  - lifecycle: ILifecycleState            // the only record of where the match is; status derives from it
  - history: SnapshotHistory<TState>
  - rules: IGameRules<TCell, TMove, TState>
  - scoring: IScoringPolicy<TState>
  - bus: GameEventBus

  + submitMove(m: TMove): TurnResult<TState>   // recorded for undo when the variant allows it
  + pause(): void                         // only blocks moves; the timer lives in the ViewModel
  + resume(): void
  + undo(), redo(): void
  + canUndo(), canRedo(): bool
  + finalScore(elapsed: ElapsedTime): FinalScore
  + state, score, status                  // read-only
  - snapshot(): Snapshot<TState>          // state + score
  - restore(s: Snapshot<TState>): void    // recomputes the lifecycle from rules.status()
}
```

The engine is the root of the match aggregate (section 3.0). It has no conditional on the variant and does
not know `IPieceSource`. The match changes only through these methods, and only the variant factory builds
an engine, so no move can skip the undo history (`tests/architecture/single-entry-point.test.ts` checks
both).

- `pause` and `resume` are the entry to the lifecycle (section 3.4). While paused, `submitMove` returns a
  `RejectedTurn`. The ViewModel calls them when the app goes to the background or the pause menu opens.
- `snapshot` holds the state *and* the score, because the score is not in the state: restoring only the
  state would lose it. Both are private (section 3.5), so no caller can restore a snapshot behind the
  history's back.

### 3.3 One full turn

`BaseGameRules.playTurn()` is a Template Method. It is final and fixes the order:

1. **Validate.** If `isValid` is false, return a `RejectedTurn` with reason `invalid-move`.
2. **Apply.** Write the move on a copy of the state.
3. **Resolve.** Run the variant's own rule: clear lines, cascade, merge, or nothing in Fit.
4. **Replenish.** Draw from the piece source at the state's cursor if needed (new tray in Lines, new tile in
   Merge) and store the `next` cursor in the new state. Does nothing by default.
5. **Evaluate.** Compute `status` of the final state.

Each subclass fills in only those steps:

```
abstract class BaseGameRules<TCell, TMove, TState> implements IGameRules<TCell, TMove, TState> {
  + playTurn(s, m): TurnResult<TState>                       // final
  # apply(s: TState, m: TMove, events: List<GameEvent>): TState
  # resolve(s: TState, events: List<GameEvent>): TState
  # replenish(s: TState, events: List<GameEvent>): TState    // returns s by default
  # hasAnyValidMove(s: TState): bool                         // for status(); stops at the first move found
}
```

`status()` of Lines, Sort and Merge returns `lost` when `hasAnyValidMove` is false. Each variant implements
it with an early exit, so the common case (a move exists) is cheap. Fit has no defeat and does not use it.

`GameEngine.submitMove()` does what surrounds the turn:

1. Delegate to the lifecycle state. If it is not `PlayingState`, return a `RejectedTurn` with reason
   `not-playing`.
2. Call `rules.playTurn(state, move)`.
3. If it is an `AcceptedTurn`, add `scoring.points(...)` to the score and keep the new state.
4. Publish the events on the bus.
5. If `status` is no longer `playing`, change the lifecycle and publish `GameLost` or `GameWon`.

### 3.4 Lifecycle (State)

> **Removed on 2026-12-01:** pause is not a requirement and the rules decide when the match ends
> (`IGameRules.canContinue`), so there is no lifecycle. Kept below as history.

Four states: `PlayingState`, `PausedState`, `GameOverState` and `VictoryState`.

```
interface ILifecycleState<TCell, TMove extends IMove, TState extends GameState<TCell>> {
  onMove(e: GameEngine<TCell, TMove, TState>, m: TMove): TurnResult<TState>
  pause(e): void
  resume(e): void
}
```

Menus are navigation between screens, and "resolving" is animation time. Neither is a domain state here:
the domain resolves instantly, and blocking input while animating is the ViewModel's job (section 5.3).

`PausedState` only rejects moves. The clock is not in the domain: the ViewModel stops its timer when it calls
`pause()` and hands the elapsed time to `finalScore` as an `ElapsedTime`.

### 3.5 Undo (Memento)

> **Superseded on 2026-11-30** by `docs/superpowers/specs/2026-11-30-simplify-domain-design.md`: the domain
> no longer uses DDD tactical patterns (plain data, string enums and pure functions instead of value objects,
> entities and aggregates), and undo moved from `GameEngine` to the `UndoableMatch` decorator. The README
> describes the code as it is.

The engine is the **originator**: it takes a snapshot of itself before and after each accepted move and is
the only one that restores them. `SnapshotHistory` is the **caretaker**: it keeps the pairs without looking
inside. `Snapshot` is the **memento**.

```
class Snapshot<TState> { state: TState; score: Score }        // memento

class SnapshotHistory<TState> {                               // caretaker, internal to GameEngine
  - done, undone: Stack<{ before: Snapshot, after: Snapshot }>
  - limit: UndoLimit
  + record(before, after): void       // a new move forgets the redo stack
  + undo(): Snapshot?                 // the "before" of the last move
  + redo(): Snapshot?                 // the "after" of the last undone move
  + canUndo(), canRedo(): bool
}

GameEngine.submitMove(m):             // originator
  before = snapshot()
  result = play(m)
  if accepted: history.record(before, snapshot())

GameEngine.undo(): s = history.undo(); if s: restore(s)

interface IUndoable {                 // non-generic view for the use case and the button
  undo(): void
  redo(): void
  canUndo(): bool
  canRedo(): bool
}
```

- Redo restores the "after" snapshot instead of running the move again, so it does not depend on the
  random generator. Since nothing is ever re-executed, a Command object would add nothing: an earlier
  version had `MoveCommand`, `CommandHistory` and a `CommandTarget` receiver, replaced by this Memento.
- Each factory declares its `undoLimit` (protected): unlimited in Fit, `UndoLimit.of(1)` in Merge,
  `UndoLimit.none` in Lines and Sort, and hands it to the engine in `createEngine`.

Where they live and who calls them:

| Piece | Lives in | Created by | Called by |
|---|---|---|---|
| `Snapshot` | `domain/engine/` | `GameEngine`, before and after each accepted move | `GameEngine` only (restore) |
| `SnapshotHistory` | `domain/engine/` | `GameEngine`'s constructor, with the factory's `undoLimit` | `GameEngine` only |
| `IUndoable` | `domain/engine/` | implemented by `GameEngine` | `UndoMoveUseCase` and `RedoMoveUseCase`; the ViewModel reads `canUndo()` for the button |

They are in the domain because the undo limits are rules of the game (FIT-05, MRG-09), not a choice of the
screen, and inside the engine because a move recorded in one place and played in another would let the
history and the match drift apart. Section 13 keeps the alternatives.

**ISP cost.** Every engine implements `IUndoable`, also in Lines and Sort, which have no undo: there
`canUndo()` is always false and `undo()`/`redo()` do nothing. An undoable engine only for Fit and Merge would
bring back a second way to play a move, or a type check on the variant in the use cases. Four do-nothing
methods in two variants buy a single way to play and one undo use case for the four games.

### 3.6 Events (Observer)

`GameEventBus` and `IGameEventListener`. The bus is a single instance injected into the engine, so audio
and analytics subscribe once at startup.

The events are DDD domain events: immutable facts, named in the past tense, made only of value objects.
Every event carries the coordinates needed to animate it:

| Event | Data |
|---|---|
| `PiecePlaced` | `cells: List<HexCoord>` |
| `LinesCleared` | `cells: List<HexCoord>`, `lines: List<Line>`, `combo: Combo` |
| `StackPlaced` | `at: HexCoord` |
| `StackTransferred` | `from`, `to: HexCoord`, `color: Color`, `count: TokenCount` |
| `StackCompleted` | `at: HexCoord`, `color: Color` |
| `TileMoved` | `from`, `to: HexCoord` |
| `TilesMerged` | `from`, `into: HexCoord`, `value: NumberTile` |
| `TileSpawned` | `at: HexCoord`, `value: NumberTile` |
| `GameWon`, `GameLost` | none |

### 3.7 Geometry, board and pieces

- **`HexCoord(q, r)`**: value object. Data, equality, addition, and a `key` used only by `HexBoard`'s
  private storage.
- **`HexGeometry`**: domain service with all hexagonal maths as pure functions: `neighbor`, `neighbors`,
  `rotate(c, steps: RotationSteps)`, `distance(a, b): Distance`, `line`, `ring(center, radius: Radius)`.
- **`HexDirection`** (6 directions) and **`Axis`** (3 axes): closed sets of value objects.
- **`IBoardShape`**: `contains(c): bool` and `allCoords()`. Implementations: `HexagonShape(radius: Radius)`
  and `FigureShape(figure: Figure)`.
- **`HexBoard<TCell>`**: map from `HexCoord` to `TCell`. Uses `HexGeometry` and filters by its shape.

```
class HexBoard<TCell> {
  + get(c: HexCoord): TCell?
  + set(c: HexCoord, v: TCell?): void
  + isEmpty(c: HexCoord): bool
  + coords(): Iterable<HexCoord>
  + neighbors(c: HexCoord): Iterable<HexCoord>
  + lines(axis: Axis): Iterable<Line>
  + copy(): HexBoard<TCell>
}
```

- **Iterator**: traversals return the language's own iterable. No custom iterator classes.
- **`Piece<TCell>`**: value object. List of `HexCoord` offsets from an anchor, plus the content written into
  each cell (`Color` in Lines, `PieceId` in Fit). Immutable; `rotated(steps: RotationSteps)` returns another
  piece.
- **`PlacementValidator`**: domain service shared by Lines and Fit.

### 3.8 Variant factory (Abstract Factory)

```
interface IGameVariantFactory<TCell, TMove extends IMove, TState extends GameState<TCell>> {
  gameId: GameId
  createEngine(seed: Seed, bus: GameEventBus, level: LevelDefinition?): GameEngine<TCell, TMove, TState>
  createProgressModel(): IProgressModel
}

abstract class BaseVariantFactory<...> implements IGameVariantFactory<...> {
  # undoLimit: UndoLimit
  # createRules(level: LevelDefinition?): IGameRules<TCell, TMove, TState>
  # createScoring(level: LevelDefinition?): IScoringPolicy<TState>
  # createInitialState(seed: Seed, level: LevelDefinition?): TState    // puts SourceCursor.start(seed) in the state
  + createEngine(seed, bus, level?): GameEngine<TCell, TMove, TState>  // Factory Method
}
```

It is an **Abstract Factory**: each concrete factory produces one family of objects that fit together
(shape, rules with their piece source, scoring, initial state, undo limit and progress model). The public
interface is only what the application needs; the parts of the family are protected, so `createEngine` is
the only way to start a match. It is the **Factory Method** that assembles them, the same for the four
variants:

```
createEngine(seed, bus, level):
  state   = createInitialState(seed, level)      // the concrete factory builds the board shape here
  rules   = createRules(level)
  scoring = createScoring(level)
  return new GameEngine(state, rules, scoring, bus, undoLimit)
```

A concrete factory, sketched:

```
class HexaLinesFactory extends BaseVariantFactory<Color, PlacePieceMove, LinesState> {
  gameId    = HEXA_LINES_ID                      // a GameId constant declared in the variant's folder
  undoLimit = UndoLimit.none
  - source: RandomPieceSource                    // stateless, built once

  constructor(random: IRandom)                   // injected by the composition root
    source = new RandomPieceSource(random, LINES_CATALOGUE)

  createShape()                = new HexagonShape(Radius.of(4))
  createRules()                = new HexaLinesRules(source)
  createInitialState(_, seed)  = LinesState with an empty board and the first tray drawn from SourceCursor.start(seed)
  createScoring()              = new LinesScoring()
  createProgressModel()        = new HighScoreProgress()
}
```

- **The generator is injected once; the seed is per match.** `IRandom` arrives in the factory's constructor.
  `createEngine` only needs a `Seed`, so the application needs no port to build a generator.
- **One source, no hidden state.** The source is stateless, so `createRules` and `createInitialState` can
  share the same instance safely. The position of the draws is the `SourceCursor` in the state.
- A level that defines its own seed (`SortLevel.seed`) uses it instead of the one received, so the level
  always plays the same way.
- The piece source is not in the interface because its piece type differs per variant and the engine never
  uses it.

How a match is born, end to end:

1. The composition root builds each factory with the `IRandom` implementation and registers one
   `VariantModule` per variant in the `VariantRegistry` (section 5.1).
2. The player picks a game and a level. The screen calls `registry.get(gameId).createViewModel(level)`.
3. Inside the typed `VariantModule`, `StartGameUseCase` turns its input into a `Seed` and calls
   `factory.createEngine(seed, bus, level)`. It wraps the engine in a `GameSession`. The engine already
   carries its undo history.
4. The ViewModel receives the session. Nobody outside the module knows which variant it is.

### 3.9 The four variants

| | Hexa Lines | Hexa Fit | Hexa Sort | Hexa Merge |
|---|---|---|---|---|
| `TCell` | `Color` | `PieceId` | `ColorStack` | `NumberTile` |
| `TMove` | `PlacePieceMove` | `FitMove` (place, remove, rotate) | `PlaceStackMove` | `SlideMove` |
| `TState` | `LinesState` | `FitState` | `SortState` | `MergeState` |
| Rules | `HexaLinesRules` | `HexaFitRules` | `HexaSortRules` | `HexaMergeRules<T>` |
| Domain service | `LineDetector` | `CoverageValidator` | `CascadeResolver` | `SlideResolver` |
| Piece source | Seeded random | Fixed list from the level | Seeded random | Random (2 or 4) |
| "Replenish" step | New tray once the 3 are used | Nothing | Next stack | New tile |
| Scoring | `LinesScoring` | `StarsScoring` | `SortScoring` | `MergeScoring` |
| Progress | `HighScoreProgress` | `LevelStarsProgress` | `LevelProgress` | `HighScoreProgress` |
| Shape | `HexagonShape(4)` | `FigureShape` from the level | `HexagonShape(2)` | `HexagonShape(2)` |
| `undoLimit` | none | unlimited | none | 1 |
| `SourceCursor` in the state | Yes | No: every piece is drawn at the start | Yes | Yes |

No state stores `status` or `score`. `FitState` stores neither elapsed time nor a move counter: moves are
`turn`, and time arrives in `finalScore`. The states that draw during the match store their `SourceCursor`.

### 3.10 Levels (Builder)

- `LevelDefinition` (abstract entity, identity `LevelId`): `id: LevelId`, `gameId: GameId`,
  `number: LevelNumber`, `difficulty: Difficulty`.
- `FitLevel`: `figure: Figure`, `pieces: NonEmptyList<Piece<PieceId>>`, `starThresholds: StarThresholds`.
- `SortLevel`: `goalTarget: GoalTarget`, `colors: Palette`, `seed: Seed`.

Each type has its own builder with its own steps. No common interface and no director, because nothing
treats them polymorphically:

```
FitLevelBuilder:  figure(f: Figure) · addPiece(p: Piece<PieceId>) · stars(t: StarThresholds) · build()
SortLevelBuilder: goals(g: GoalTarget) · colors(p: Palette) · seed(s: Seed) · build()
```

The builders receive value objects. The level parser, in the adapters, turns the JSON primitives into them.
`build()` checks the invariant that spans several values before returning. In Fit: the area of the pieces
equals the area of the figure.

### 3.11 Progress

> **Superseded on 2026-11-30** by `docs/superpowers/specs/2026-11-30-simplify-domain-design.md`: the domain
> no longer uses DDD tactical patterns (plain data, string enums and pure functions instead of value objects,
> entities and aggregates), and undo moved from `GameEngine` to the `UndoableMatch` decorator. The README
> describes the code as it is.

- `PlayerProgress`: aggregate root, identity `GameId` (one per variant on the device). Holds the
  `LevelRecord`s and the high score (`Score`). Invariants: levels unlock in order; stars and high score never
  go down. It changes only through its own methods (`recordLevel(level: LevelNumber, score: FinalScore)`,
  `recordHighScore(score: Score)`), and each returns a new aggregate.
- `LevelRecord`: entity inside the aggregate, identity `LevelNumber`, the same key the backend's progress
  JSON uses. Holds `state: LevelState` (never `locked`: a record means the level was played),
  `bestStars: Stars` and `bestScore: Score`.
- `stateOf(level: LevelNumber): LevelState` is the unlock rule: a played level keeps its own state, the
  first level is unlocked, and any other unlocks once the one before it is completed. `GetLevelsUseCase`
  only asks for it.
- `merge(other: PlayerProgress): PlayerProgress` takes the maximum of each field. It is the conflict rule
  for syncing, and the backend applies the same one. *(Superseded on 2026-12-01: the rule lives only in the
  backend; the client sends its progress and keeps what the backend returns. See the README, "Progress and
  sync".)*
- `GameResult`: value object with `gameId: GameId`, `level: LevelId?`, `outcome: GameStatus` and
  `finalScore: FinalScore`.
- `IProgressModel.record(progress: PlayerProgress, result: GameResult): PlayerProgress`, with three
  implementations: high score, levels, and levels with stars. Each decides which methods of the aggregate to
  call.

## 4. Layer 2: application

### 4.1 GameSession

```
class GameSession<TCell, TMove extends IMove, TState extends GameState<TCell>> {
  gameId: GameId
  level: LevelDefinition?
  engine: GameEngine<TCell, TMove, TState>           // also the match's undo history (IUndoable)
  progressModel: IProgressModel
}
```

Everything that lives exactly one match. Use cases keep nothing between calls.

### 4.2 Use cases

All implement `IUseCase<TIn, TOut>` with a single `execute()`. None is duplicated per game.

| Use case | Input | Output | Generic |
|---|---|---|---|
| `StartGameUseCase` | optional level, optional seed | `GameSession` | Yes |
| `ApplyMoveUseCase` | session, move | `TurnResult` | Yes |
| `UndoMoveUseCase`, `RedoMoveUseCase` | `IUndoable` (the session's engine) | nothing | No |
| `SaveProgressUseCase` | session, duration | `GameResult` | Yes |
| `GetLevelsUseCase` | `gameId` | levels with their unlock state | No |
| `SyncProgressUseCase` | `gameId` | nothing | No |
| `GetLeaderboardUseCase` | `gameId`, optional level | ranking entries | No |
| `LoginUseCase`, `RegisterUseCase` | credentials | user session | No |

- **Primitives stop here.** Use cases may take and return primitives (a level id from the route, a seed, a
  duration in milliseconds) and convert them to value objects before calling the domain (`Seed.of(n)`,
  `ElapsedTime.ofMillis(ms)`, `GameId.of(text)`). An `InvalidValueError` raised there is a bad input, not a
  bug in the domain.
- `StartGameUseCase` without a seed derives one from `IClock`, and starts the match with
  `factory.createEngine(seed, bus, level)`.
- `ApplyMoveUseCase` is one line, the same for the four variants: `session.engine.submitMove(move)`. The
  engine records the move for undo when its variant allows it.
- `SaveProgressUseCase` asks for `engine.finalScore(elapsed)`, applies the `IProgressModel` and saves through
  `IProgressRepository`.
- `SyncProgressUseCase` loads local and remote, joins them with `PlayerProgress.merge()` and saves to both.
  *(Superseded on 2026-12-01: it sends the local progress through `IProgressGateway.sync` and saves the
  merged progress the backend returns.)*

### 4.3 Ports

`IProgressRepository`, `ILevelRepository`, `ILeaderboardGateway`, `IAuthGateway`, `IAuthSession`,
`IAudioService`, `IClock` and `ILogger`.

### 4.4 AOP

`UseCaseDecorator` implements `IUseCase` and wraps another `IUseCase`. No AOP library; no logger calls
inside business code.

- **`LoggingDecorator`**: input, output and duration of any use case.
- **`AuthorizationDecorator`**: requires a user session for `SyncProgress` and `GetLeaderboard`.

Others (profiling, retries, cache) are one new class and one line in the `CompositionRoot` if they turn
out to be needed.

## 5. Layer 3: adapters

### 5.1 VariantModule: where generics are closed

The registry keeps variants with different types in one map, so what it stores has to be a non-generic
interface:

```
interface IVariantModule {
  gameId: GameId
  levelParser: ILevelParser?                           // null when the variant has no levels
  createViewModel(level: LevelDefinition?): IGameViewModel
}

class VariantModule<TCell, TMove extends IMove, TState extends GameState<TCell>>
    implements IVariantModule {
  factory:   IGameVariantFactory<TCell, TMove, TState>
  presenter: IStatePresenter<TState>
  gestures:  IGestureMapper<TMove, TState>
  mapper:    IStateMapper<TState>
}

class VariantRegistry {
  register(m: IVariantModule): void
  get(id: GameId): IVariantModule
}
```

`createViewModel()` runs inside the generic class, where the three types are known. Use cases and the
ViewModel are instantiated there, already typed. The caller receives a non-generic `IGameViewModel`, and
nobody casts.

### 5.2 What the screen receives

The screen does not know `TCell`. It receives an already-translated description:

```
class GameView {
  cells: Map<HexCoord, CellVisual?>     // every coordinate of the board; null = empty
  tray: List<TrayItemView>              // pieces or stacks on offer
  score: int
  status: GameStatus
  hud: Map<String, String>              // goals, target tile, etc.
}

class CellVisual {
  layers: List<ColorToken>              // 1 layer = plain cell; N layers = stack
  label: String?                        // number in Merge
}

class TrayItemView { cells: Map<HexCoord, CellVisual> }   // a piece is a mini-board
```

And it sends back gestures, not moves:

```
Gesture = Tap(coord) | Drop(trayIndex, coord) | Swipe(direction) | RotateTray(trayIndex)
```

Each variant contributes two translators:

```
interface IStatePresenter<TState> {
  toView(s: TState, score: Score, status: GameStatus): GameView
}

interface IGestureMapper<TMove extends IMove, TState> {
  toMove(g: Gesture, s: TState): TMove?            // null = the gesture means nothing here
  footprint(g: Gesture, s: TState): List<HexCoord> // cells it would occupy, for the ghost preview
}
```

| Variant | Presenter: `TCell` to `CellVisual` | Gestures it understands |
|---|---|---|
| Lines | 1 layer with the color | `Drop` |
| Fit | 1 layer with the piece's color | `Drop`, `Tap` (remove), `RotateTray` |
| Sort | 1 layer per token in the stack | `Drop` or `Tap` |
| Merge | 1 layer by value, plus a label | `Swipe` |

`GameView`, `CellVisual` and `Gesture` are adapter types, so they may hold primitives (`score: int`, labels).
The presenter is where value objects are unwrapped; the gesture mapper is where screen input becomes value
objects again.

`HexLayout` holds the conversion between `HexCoord` and pixels in both directions. Pure maths, no
framework, testable on its own.

### 5.3 GameViewModel

```
interface IGameViewModel {
  view: GameView                        // observable
  pendingEvents: List<GameEvent>        // what the screen must animate
  canUndo: bool
  onGesture(g: Gesture): void
  preview(g: Gesture): Preview          // cells + valid or not
  animationsDone(): void
  undo(): void
  redo(): void
  pause(): void
  resume(): void
}

class GameViewModel<TCell, TMove extends IMove, TState extends GameState<TCell>>
    implements IGameViewModel
```

- One class for the four variants.
- Holds the `GameSession` and the timer.
- `onGesture` translates with `IGestureMapper`, calls `ApplyMoveUseCase` and leaves the events of the
  `TurnResult` in `pendingEvents`.
- While `pendingEvents` is not empty, it ignores gestures.
- `preview` uses `footprint` and `rules.isValid`, without modifying anything.
- When the match ends it calls `SaveProgressUseCase` with the duration.

### 5.4 Other adapters

- `LocalProgressRepository` and `RemoteProgressRepository`: implement `IProgressRepository`.
- `LevelRepositoryImpl`: reads the common part of a level and delegates the specific section to the
  `ILevelParser` of that `gameId`'s module.
- `FitLevelParser` and `SortLevelParser`: JSON to level, through their builder.
- `IStateMapper<TState>` and its four implementations: state to DTO and back, `SourceCursor` included, so a
  restored state draws the same pieces.
- `ApiClient`, `LeaderboardGateway`, `AuthGateway`.
- `AudioListener`: bus listener that uses `IAudioService`.
- `CounterBasedRandom` (implements `IRandom`, injected into the variant factories) and `SystemClock`.

## 6. Screens and layer 4: frameworks

The screens are React components, so they live in `presentation/screens/` and `presentation/components/`
(layer 3), next to the ViewModel:

- `GameScreen` and `BoardRenderer`: one game screen. It draws a `GameView`, emits `Gesture` and animates
  `pendingEvents`. An event it does not know is skipped without animation.
- Home, game selection, level selection, victory and defeat screens.

Layer 4 is `main/` and `app/`, plus the libraries themselves (SQLite, HTTP, expo-audio), which only
`infrastructure/` touches:

- `CompositionRoot` in `main/`: creates the bus, the repositories and the aspects, builds the factories with
  their `IRandom`, and registers one `VariantModule` per variant. It is the only place that knows all four.
- `AudioManager`, a single instance by injection, created there too.
- `app/`: expo-router routes, thin files that mount the screens.

## 7. What the app expects from the API

The app works offline; the API adds accounts, sync and rankings. The contract is described in the backend's
own first-approach document.

| Adapter here | Port | Backend endpoint |
|---|---|---|
| `AuthGateway` | `IAuthGateway` | `POST /auth/register`, `POST /auth/login` |
| `RemoteProgressRepository` | `IProgressRepository` | `GET` and `PUT /games/{gameId}/progress` |
| `LeaderboardGateway` | `ILeaderboardGateway` | `GET /games/{gameId}/leaderboard` |
| `LevelRepositoryImpl` | `ILevelRepository` | `GET /games/{gameId}/levels` (on top of the bundled level files) |

Three things have to match on both sides: the `gameId` values, the level JSON schema, and the progress
merge rule.

## 8. Patterns

Candidates, each with the code that would actually use it:

| Pattern | Category | Where | Used by |
|---|---|---|---|
| Strategy | Behavioural | `IGameRules`, `IScoringPolicy`, `IPieceSource`, `IProgressModel`, `IStatePresenter`, `IGestureMapper` | Engine, rules, session and ViewModel |
| Abstract Factory | Creational | `IGameVariantFactory` and the four factories | `StartGameUseCase` |
| Factory Method | Creational | `BaseVariantFactory.createEngine()` | `StartGameUseCase` |
| Builder | Creational | `FitLevelBuilder`, `SortLevelBuilder` | Level parsers |
| Prototype | Creational | `GameState.copy()`, `HexBoard.copy()` | Rules |
| Singleton by injection | Creational | `AudioManager`, `GameEventBus` | `CompositionRoot` |
| Decorator | Structural | `UseCaseDecorator` and the aspects | `CompositionRoot` |
| Adapter | Structural | Repositories, `ApiClient`, audio adapter | Use cases |
| Template Method | Behavioural | `BaseGameRules.playTurn()` | Engine |
| Observer | Behavioural | `GameEventBus`, `IGameEventListener` | Audio and analytics |
| Memento | Behavioural | `Snapshot` (memento), `SnapshotHistory` (caretaker), `GameEngine` (originator) | `GameEngine` (`submitMove`, `undo`, `redo`) |
| State | Behavioural | `ILifecycleState` and its four states | Engine |
| Iterator | Behavioural | `HexBoard` traversals | Rules and domain services |

That is 13: 5 creational, 2 structural, 6 behavioural. The DDD tactical patterns (section 3.0) are modelling
building blocks, not GoF patterns, and are not counted here.

Considered and left out of this approach, because no code would need them:

| Piece | Why it was left out |
|---|---|
| Visitor over shapes (area, cell collection) | Computing an area is counting cells |
| Composite for pieces and regions | A piece and a figure are sets of cells |
| A facade over audio, persistence and network | The use cases already are the simple entry point |
| Decorators over the rules (timer, bonus multiplier) | Time does not live in the rules, and a rules decorator cannot reach the score |
| A level director and a common builder interface | Each parser calls its own builder directly |
| `MenuState`, `ResolvingState` | Navigation and animation, not domain |

If more patterns are wanted, the cheapest honest additions would be, in order: a Decorator over
`IScoringPolicy` (a bonus multiplier that wraps another policy), a Composite where `Piece` is made of leaf
cells, and a Facade over the audio subsystem.

## 9. SOLID

| Principle | Example |
|---|---|
| SRP | `HexGeometry` has the maths, `HexBoard` the content, `CascadeResolver` the algorithm and `HexaSortRules` the order of the turn |
| OCP | A new variant is new classes and one `register()`. `GameEngine`, `GameViewModel` and `GameScreen` are not modified |
| LSP | The engine takes any `IGameRules` and the ViewModel any `IStatePresenter`, without asking which one |
| ISP | `UndoMoveUseCase` depends on `IUndoable`, not on the whole `GameEngine`. Ports are split by use. Known cost: the engines of Lines and Sort implement `IUndoable` with methods that do nothing (section 3.5) |
| DIP | `SaveProgressUseCase` depends on `IProgressRepository`. Rules depend on `IRandom`, not on a concrete generator |

## 10. Type constraints

| Constraint | Why |
|---|---|
| `TMove extends IMove` | Stops the engine from being instantiated with something that is not a move |
| `TState extends GameState<TCell>` | Every state has a board and a turn count, and the rules can `copy()` it. `Snapshot` and `SnapshotHistory` need no bound: they hold states, never use them |
| `HexaMergeRules<T extends IMergeable<T>>` | Merging needs `canMergeWith`, `mergeWith` and `value`. `NumberTile` wraps the integer because a primitive cannot implement the interface |

## 11. Adding a fifth variant

Worked example with a hypothetical "Hexa Fill". This is the seed for `docs/EXTENSIBILITY.md`.

**Layer 1, new classes:** `FillCell` and any other value object it needs, `PaintMove`, `FillState`;
`HexaFillRules` (extends `BaseGameRules`); `FillScoring`; `HexaFillFactory` with its `GameId` constant; a
domain service and its own domain events if needed.

**Layer 3, new classes:** `FillPresenter`, `FillGestureMapper`, `FillStateMapper`; and, if it has levels,
`FillLevel`, `FillLevelBuilder` and `FillLevelParser`.

**Changes to existing code:** one `registry.register(VariantModule(...))` call in the `CompositionRoot`,
the variant's texts in the language files, and one row in the backend's `games` table.

**Not touched:** `GameEngine`, `BaseGameRules`, `HexBoard`, `HexGeometry`, the use cases, the aspects,
`GameViewModel`, `GameScreen`, `BoardRenderer`, the repositories and the database schema.

**Known limit:** if the new cell cannot be expressed as color layers plus a label, `CellVisual` and
`BoardRenderer` have to grow. If it needs a gesture that does not exist, `Gesture` has to grow.

Small changes and where they would land:

| Change | Where |
|---|---|
| Another board size | `HexagonShape(radius)` in the factory |
| Another scoring policy | New `IScoringPolicy` class, returned by the factory |
| Another piece shape | Another list of offsets in the piece catalogue |

## 12. Testing

- **Engine with a fake cell type:** `GameEngine<String, FakeMove, FakeState>` with `FakeRules`. Shows the
  engine depends on no variant.
- **Value objects:** each invariant, with a valid and an invalid input.
- **Rules:** input state, move, expected state and events. With a fake `IRandom` that returns a fixed choice.
- **Piece sources:** the same cursor gives the same piece; restoring a snapshot gives the same next piece.
- **Presenters and gesture mappers:** state to `GameView` and gesture to move, without the UI framework.
- **Use cases:** with in-memory repositories.
- **Widget / UI:** `GameScreen` fed with a hand-built `GameView`.

## 13. Open questions for the team

These are the places where this approach took a side. Each one needs a team decision.

| Question | What this approach assumes | Alternative and its cost |
|---|---|---|
| Where does the score live? | In the engine, outside the rules' state | Inside `GameState`: simpler snapshots, but changing scoring touches states |
| Is the screen generic? | No: one `GameScreen` fed by a non-generic `GameView` | One screen per variant: no `CellVisual` limit, but four screens to maintain |
| How does a factory get its concrete level type? | It narrows `LevelDefinition` to `FitLevel` / `SortLevel` inside the variant's own factory | A fourth type parameter `TLevel` on the factory and the module: no narrowing, more generics everywhere |
| How does redo work? | Restores a stored snapshot | Re-executes the move: less memory, but breaks when the variant uses randomness |
| How many patterns? | Only the 13 that have a consumer | Add the three in section 8 if a higher count is wanted |
| Is a match in progress saved? | Not decided. If not, `IStateMapper` is only used by logging | Saving it needs the mapper for all four states, a storage port and a `MatchId` for the match aggregate |
| Does `IGameRules` expose `validMoves`? | No. `BaseGameRules` has a protected `hasAnyValidMove` for `status()` | A public `validMoves`: only worth it for hints or an AI player, and listing every Fit move is expensive |
| Where does a piece source keep its position? | In the state, as a `SourceCursor`; sources and `IRandom` are pure | A source with internal state: simpler, but snapshots, undo and saved states do not rewind it |
| Where does the undo history live? | Inside `GameEngine`, which implements `IUndoable`: undo limits are rules of the game (FIT-05, MRG-09), and no move can skip the history |
| Command or Memento for undo? | Memento: undo and redo only restore snapshots, nothing is re-executed | Command (`MoveCommand` + `CommandHistory`): the statement proposes it, but here it needed a receiver object only to reach the engine's private snapshots | In the application: undo seen as the user's history, but then a move can be played without being recorded. A separate `Match` wrapper: one more class, and the engine's own `submitMove` stays reachable |
| Do variants without undo implement `IUndoable`? | Yes, with methods that do nothing; the screen reads `canUndo()` | An undoable engine only for Fit and Merge: respects ISP, but brings back two ways to play or a type check on the variant |
| How strict is "no primitives in the domain"? | Only inside value objects; boolean answers and `HexBoard`'s private keys are the exceptions | Predicates that return value objects too: stricter, more types, no extra safety |
| What does a value object do with bad input? | `of()` throws `InvalidValueError`; the application converts input at its edge | `of()` returns a `Result`: no exceptions, but more code at every call |
| Which stack? | None. Nothing here depends on it, but the language must support bounded generics | — |

Still to do once the team has reviewed this: choose the stack, redo the class and layer diagrams, and
replace this file with the real architecture documentation.
