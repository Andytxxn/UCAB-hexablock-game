# UCAB-hexablock-game
Suite móvil de rompecabezas con cuatro juegos de tablero hexagonal (Hexa Lines, Hexa Merge, Hexa Fit y Hexa Sort) construidos sobre un único motor de juego genérico. Clean Architecture, SOLID y patrones de diseño.

## Getting started

Requires Node.js 24 and npm.

```bash
npm ci              # install dependencies
npx expo start      # run the app (Expo Go or a development build)
npm test            # run all test suites
npm run typecheck   # TypeScript check
npx expo lint       # lint, including Prettier formatting
npm run format      # format the code with Prettier
```

Formatting rules live in `.prettierrc.json`. VS Code formats on save once the recommended extensions in
`.vscode/extensions.json` are installed.

## Architecture

The app follows **Clean Architecture** (Robert C. Martin). The code is organised in concentric rings and
**source-code dependencies point inward only**: an inner ring never imports anything from an outer ring.

| Clean Architecture ring | Folder in `src/` | Contents |
|---|---|---|
| Entities | `domain/` | Generic game engine and the rules of each variant. Plain TypeScript. |
| Use cases | `application/` | Generic use cases, parameterised by variant, and the ports they use. |
| Interface adapters | `presentation/`, `infrastructure/` | React Native UI on one side; SQLite, HTTP, level files and audio on the other. |
| Frameworks & drivers | `main/`, `app/` | Composition root that wires everything together, and the expo-router routes. |

```
presentation ─┐
infrastructure ┼──►  application  ──►  domain
main, app ────┘
```

- `domain/` and `application/` are framework-free: no React, React Native, Expo, Drizzle or i18next imports.
- `presentation/` and `infrastructure/` sit in the same ring. By convention they do not import each other: they
  meet through the ports in `application/`, wired in `main/`. The architecture test does not check this yet.
- The rule is enforced by an architecture test, `tests/architecture/dependency-rule.test.ts`, which scans every
  file in `src/` and fails on any outward import or any framework import in the two inner rings.

### Ports

`application/ports/` follows the ports-and-adapters split:

- `ports/in/` — **driving** (primary) ports: the interfaces the use cases expose to the outside. The UI calls
  them.
- `ports/out/` — **driven** (secondary) ports: the interfaces the use cases need from the outside, such as
  repositories, the level source, the API client and the clock. `infrastructure/` implements them.
- The random generator is the exception: the rules need it, so `IRandom` is declared in `domain/engine/`.
  `infrastructure/system/` implements it and `main/` injects it into the variant factories.

Driven ports today: `IProgressRepository`, `ILevelRepository`, `ILeaderboardGateway`, `IAuthGateway`,
`IAuthSession`, `IClock` and `ILogger`. Every I/O operation returns a `Promise`; `IClock` and `ILogger` are
synchronous.

### Progress and sync

`PlayerProgress` (`src/domain/progress/player-progress.ts`) is the aggregate root of a player's progress in
one game; `LevelRecord` is the entity inside it that holds the best result on one level, identified by its
`LevelNumber` (the backend's progress JSON identifies levels the same way). Both are immutable and hold
value objects only: `GameId`, `Score` (high score and best score), `LevelNumber`, `Stars` and `LevelState`
(locked · unlocked · completed). A record cannot be `locked`, because a level with a record has been played.

`PlayerProgress.merge(other)` is the sync conflict rule and **must stay identical to the backend's**:

- `highScore`: the higher one.
- Per level: the higher `bestStars`, the higher `bestScore`, and the further `state` (completed on either
  side wins; the adapter maps it to the backend's `completed` flag).
- A level present on one side only is kept.

Every field is a maximum, so the merge is commutative (local/remote order does not matter), idempotent
(syncing twice changes nothing), and `PlayerProgress.empty(gameId)` is its identity. Merging progress of two
different games throws `ProgressMismatchError`.

The unlock rule is an invariant of the aggregate, so it lives in `PlayerProgress.stateOf(level)`, not in a
use case: a played level keeps its own state, level 1 is always unlocked, and level n unlocks once level
n − 1 is completed. `GetLevelsUseCase` only asks for it.

`GameId` (`src/domain/shared/game-id.ts`) is a value object created with `GameId.of()`. The domain only
checks its format (lowercase kebab-case). Which ids exist (`hexa-lines`, `hexa-fit`, `hexa-sort`,
`hexa-merge`) is decided by the variant modules registered in `main/`, so a fifth variant needs no domain
change. Trade-off: there is no compile-time exhaustiveness over the ids, so the registry catches an unknown
but well-formed id at runtime.

`LevelDefinition` (`src/domain/levels/level-definition.ts`) is an abstract entity identified by its
`LevelId`, with `gameId`, `number: LevelNumber` and `difficulty: Difficulty`. Its constructor is protected:
only a variant's level type (`FitLevel`, `SortLevel`) can be created.

## Generic engine

The engine lives in `src/domain/engine/` and knows no variant. Each variant brings its cell, move and state
types and plugs in its rules, scoring and factory.

| Piece | File | Pattern / role |
|---|---|---|
| `GameEngine<TCell, TMove, TState>` | `game-engine.ts` | Root of the match aggregate: state, score, lifecycle and undo history change only through it. `submitMove` plays, `undo`/`redo` walk the history, `pause`/`resume` move the lifecycle |
| `IGameRules`, `IScoringPolicy` | `game-rules.ts`, `scoring-policy.ts` | **Strategy**: what a move does, and how it scores |
| `ILifecycleState` (playing, paused, victory, game over) | `lifecycle.ts` | **State**: the engine's only record of where the match is. Each state exposes its `GameStatus` (a paused match is still `playing`); a paused or finished match rejects moves with `RejectionReason.notPlaying` |
| `Snapshot`, `SnapshotHistory` (internal), `IUndoable` | `snapshot.ts`, `snapshot-history.ts`, `undoable.ts` | **Memento**: the engine (originator) takes a snapshot of its state and score before and after each accepted move; the history (caretaker) keeps them, bounded by the variant's `UndoLimit`, without looking inside. Undo restores the "before", redo the "after", so redo never replays a random draw. `GameEngine` implements `IUndoable` |
| `GameEventBus`, `GameEvent`, `GameWon`, `GameLost` | `game-event-bus.ts`, `game-event.ts` | **Observer** over domain events |
| `IGameVariantFactory`, `BaseVariantFactory.createEngine` | `variant-factory.ts` | **Abstract Factory** per variant, and the **Factory Method** that assembles the engine. Its public face is `gameId`, `createEngine` and `createProgressModel`: rules, scoring, initial state and undo limit are protected, so an engine cannot be assembled by hand |
| `GameState.copy()`, `HexBoard.copy()` | `game-state.ts`, `../hex/hex-board.ts` | **Prototype**: rules work on a copy, never on the state they receive |

A move returns a `TurnResult`: an `AcceptedTurn` (new state, events in order, status) or a `RejectedTurn`
(reason; nothing changed). Narrow it with `instanceof AcceptedTurn`.

**Value objects.** The domain holds no loose primitives (`docs/SOLUTION_FIRST_APPROACH.md`, section 3.0).
`src/domain/shared/` has `Score`, `Points`, `Stars`, `FinalScore`, `ElapsedTime`, `TurnNumber`, `Seed`,
`UndoLimit` and `GameStatus`. Each one validates in `of()` and throws `InvalidValueError`; the application
converts its primitives at the edge, for example `Seed.of(n)` or `ElapsedTime.ofMillis(ms)`.

**Bounded generics.**

- `TMove extends IMove`: the engine only accepts moves.
- `TState extends GameState<TCell>`: every state has a board and a turn count, and the rules can `copy()` it.
- `Snapshot<TState>` and `SnapshotHistory<TState>` are unbounded: they only hold states, never use them.
- `TCell` is unbounded: a cell can be a colour, a piece id, a stack or a number tile.

**A match changes in one place.** The application starts a match with `factory.createEngine(seed, bus, level?)` and changes it through the engine, so no move can skip the undo history. `tests/architecture/single-entry-point.test.ts` fails if code outside `src/domain/engine/` builds a `GameEngine` or imports `SnapshotHistory`, since TypeScript has no package-private members.

**ISP cost.** Every engine implements `IUndoable`, also in Hexa Lines and Hexa Sort, which have no undo: there `canUndo()` is always `false` and `undo()` and `redo()` do nothing. The alternative, an undoable engine only for Fit and Merge, would bring back two ways to play a move or a type check on the variant in the use cases. The cost is four methods that do nothing in two variants; the gain is one way to play and one undo use case for the four games. The screen disables the button with `canUndo()`.

**Testing with the engine.** `tests/fakes/fake-variant.ts` is a complete fake variant (rules, scoring,
progress model and `FakeVariantFactory`) with a one-cell board and a running total. The engine is tested
with it, which proves it depends on no concrete variant, and the use cases can use it too.

## AOP

Cross-cutting concerns live in **aspects**, kept out of business code: no use case logs, measures time or
checks the session itself. They are implemented with the **Decorator** pattern over the input port
`IUseCase<TIn, TOut>` (`src/application/ports/in/use-case.ts`), with no AOP library.

`UseCaseDecorator<TIn, TOut>` (`src/application/aspects/use-case-decorator.ts`) is the abstract base: it
implements `IUseCase` and holds the `inner` use case it wraps. Each aspect extends it, does its work around
`inner.execute()`, and is itself an `IUseCase`, so aspects stack.

| Aspect | File | What it does |
|---|---|---|
| Logging and traceability | `src/application/aspects/logging-decorator.ts` | Logs the use case name, the duration (measured with `IClock`) and whether it succeeded or failed through `ILogger`, then rethrows the error. It never logs input, output or error messages, only the error's class name, so passwords and tokens cannot reach the log. |
| Security and authorisation | `src/application/aspects/authorization-decorator.ts` | Throws `NotAuthenticatedError` and does not run the wrapped use case when `IAuthSession.current()` returns no session. |

Aspects are applied where the dependencies are wired (`main/`), with logging outermost so denied calls are
logged too:

```ts
const syncProgress: IUseCase<SyncProgressInput, void> = new LoggingDecorator(
  new AuthorizationDecorator(new SyncProgressUseCase(local, remote), authSession),
  'SyncProgress',
  logger,
  clock,
);
```

Why this is SOLID:

- **SRP**: each decorator handles one concern, and the use case keeps only its business logic.
- **OCP**: a new aspect (cache, retries, profiling) is one new class plus one line in `main/`. No use case
  changes.
- **LSP**: a decorated use case is still an `IUseCase<TIn, TOut>`, so callers cannot tell it apart from the
  undecorated one.
- **DIP**: aspects depend on the `ILogger`, `IClock` and `IAuthSession` ports, not on concrete adapters.

Because the decorators are generic over `IUseCase<TIn, TOut>` and the use cases are generic over the variant,
one aspect applies to the four games without changes.

## Project structure

```
UCAB-hexablock-game/
├── src/
│   ├── app/                    # Frameworks & drivers — expo-router routes only, thin files that mount screens
│   ├── domain/                 # Entities — DDD tactical patterns, no loose primitives
│   │   ├── shared/             #   value objects used by several modules: GameId, Score, Points, Stars,
│   │   │                       #   Seed, SourceCursor, UndoLimit...
│   │   ├── hex/                #   HexCoord, HexGeometry, HexBoard<TCell>, IBoardShape, Piece
│   │   ├── engine/             #   GameEngine, IGameRules, BaseGameRules, GameState, TurnResult, lifecycle,
│   │   │                       #   undo (Snapshot, SnapshotHistory), domain events, IPieceSource,
│   │   │                       #   IScoringPolicy, IRandom, IGameVariantFactory (Abstract Factory)
│   │   ├── levels/             #   LevelDefinition, LevelId, LevelNumber, Difficulty, FitLevel, SortLevel
│   │   │                       #   and their builders
│   │   ├── progress/           #   PlayerProgress (aggregate), LevelRecord, LevelState, IProgressModel
│   │   └── variants/           #   one folder per variant: cells, move, state, rules, scoring, factory,
│   │       ├── hexa-lines/     #   domain service and its GameId constant
│   │       ├── hexa-fit/
│   │       ├── hexa-sort/
│   │       └── hexa-merge/
│   ├── application/            # Use cases
│   │   ├── use-cases/          #   generic use cases (start match, play move, undo, save progress...) and GameSession
│   │   ├── ports/
│   │   │   ├── in/             #   driving ports
│   │   │   └── out/            #   driven ports: repositories, level source, API gateways, clock, audio, logger
│   │   └── aspects/            #   AOP: decorators over the use cases (logging, authorization)
│   ├── infrastructure/         # Interface adapters — driven side
│   │   ├── persistence/        #   Drizzle schema, SQLite and in-memory repositories, state mappers
│   │   ├── levels/             #   loads level files from assets/levels, validates them with zod, level parsers
│   │   ├── api/                #   HTTP client for UCAB-hexablock-api, auth and leaderboard gateways
│   │   ├── audio/              #   expo-audio adapter and the listener of the domain event bus
│   │   └── system/             #   CounterBasedRandom (IRandom) and SystemClock (IClock)
│   ├── presentation/           # Interface adapters — driving side
│   │   ├── screens/            #   shared screens (home, game and level selection, match, victory, defeat),
│   │   │                       #   no conditionals on the variant
│   │   ├── components/         #   BoardRenderer and hex board (react-native-svg), HexLayout, pieces, buttons
│   │   ├── viewmodel/          #   GameViewModel, GameView, Gesture, IVariantModule
│   │   ├── variants/           #   one folder per variant: state presenter and gesture mapper
│   │   ├── hooks/              #   bridge between the view models and React
│   │   ├── i18n/               #   i18next setup and locales/ (es, en)
│   │   └── theme/
│   └── main/                   # Frameworks & drivers — composition root: VariantModule, VariantRegistry and
│                               # dependency wiring
├── assets/
│   └── levels/                 # level configuration files: hexa-fit/ (15+), hexa-sort/ (10+)
├── drizzle/                    # SQL migrations generated by drizzle-kit
├── tests/
│   ├── architecture/           # dependency-rule test
│   ├── integration/            # use cases with real repositories on in-memory storage
│   └── contract/               # Pact consumer tests
├── pacts/                      # generated contract, verified by UCAB-hexablock-api
└── docs/
```

Unit tests live next to the code they test (`*.test.ts`).

`VariantModule` lives in `main/` because it joins pieces from both sides of the adapters ring: the
presenter and gesture mapper from `presentation/`, the state mapper and level parser from `infrastructure/`.
Those two folders never import each other; the screens only see the non-generic `IVariantModule`.

Adding a fifth variant means adding a folder under `domain/variants/` (rules, state, factory) and one under
`presentation/variants/` (presenter, gesture mapper), its state mapper and, if it has levels, its level parser
in `infrastructure/`, and registering its module in `main/`. The engine, the use cases and the shared screens
do not change.
