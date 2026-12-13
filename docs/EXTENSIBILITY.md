# Extensibility: adding a fifth variant

This guide shows, step by step and with the real classes of the code, which files are **created** and which
are **not modified** to add a fifth game to HexaBlock Suite (ENG-08). The example is **Hexa Fill**, the one the
statement suggests: paint the cells of a figure under constraints. It is a level-based game, so the guide
also walks through levels, their files and their progress.

Hexa Fill is an example: none of its classes exist. Every class it extends or implements does, and each step
names the file of an existing variant to copy from: **Hexa Sort** for a level-based game, **Hexa Merge** for an
endless one.

![Extensibility diagram](diagrams/extensibility.svg)

The diagram's source is [`diagrams/extensibility.puml`](diagrams/extensibility.puml); see
"Regenerating the diagram" at the end.

## The rules of Hexa Fill (for the example)

- A level gives a **figure** (the cells to paint), a **palette** of colours and a few cells already painted.
- The tray offers the palette's colours. The player drags a colour onto an empty cell.
- **Constraint**: two neighbouring cells never share a colour. A move that breaks it is rejected.
- The level is won (`GameWon`) when every cell is painted, and lost (`GameLost`) when an empty cell has no
  colour left that fits. Undo is unlimited, as in Hexa Fit.

## What a variant is

The engine is written once with generic types. A variant chooses six types and plugs in a few strategies:

| Type parameter | Meaning | Hexa Sort | Hexa Fill |
|---|---|---|---|
| `TCell` | What a board cell holds | `ColorStack` | `FillColor` |
| `TMove extends IMove` | What the player does | `PlaceStackMove` | `PaintCellMove` |
| `TState extends GameState<TCell>` | The match's state | `SortState` | `FillState` |
| `TStats` | What the match measures | `SortStats` | `FillStats` |
| `TProgress extends GameProgress` | What is kept between matches | `LevelProgress<SortStats>` | `LevelProgress<FillStats>` |
| `TLevel extends LevelDefinition` | The level a match is played on | `SortLevel` | `FillLevel` |

`GameEngine<TCell, TMove, TState, TStats>`, `UndoableMatch`, the use cases and `GameViewModel` are instantiated
with these types. The compiler checks that the factory, the presenter, the gesture mapper and the repository
agree on them where they are wired, in `src/main/`.

## Step 1: Domain (`src/domain/variants/hexa-fill/`)

Plain TypeScript: no React, Expo, Drizzle or i18next (`tests/architecture/dependency-rule.test.ts` fails
otherwise).

| File to create | What it is | Copy the shape of |
|---|---|---|
| `hexa-fill-id.ts` | `export const HEXA_FILL: GameId = 'hexa-fill';` The id, written only here | [`hexa-sort-id.ts`](../src/domain/variants/hexa-sort/hexa-sort-id.ts) |
| `fill-color.ts` | The cell: a numbered colour id, `color1` to `color8` (`type FillColor = string`); the theme's [`token-colors.ts`](../src/presentation/theme/token-colors.ts) turns each id into the colour on screen, so the domain never names a real colour. `TCell` is unbounded, so any type works; it would be a class only if the engine needed a capability, as Hexa Merge's `NumberTile implements IMergeable` | [`hexa-lines/color.ts`](../src/domain/variants/hexa-lines/color.ts) |
| `paint-cell-move.ts` | `PaintCellMove implements IMove`: the tray slot and the cell | [`place-stack-move.ts`](../src/domain/variants/hexa-sort/place-stack-move.ts) |
| `fill-state.ts` | `FillState extends GameState<FillColor>`: the board (`HexBoard<FillColor>` over the level's `FigureShape`), the turn and `copy()` (Prototype: rules never change the state they receive) | [`sort-state.ts`](../src/domain/variants/hexa-sort/sort-state.ts) |
| `fill-event-visitor.ts` | `IFillEventVisitor extends IGameEventVisitor` (Visitor): one optional handler per Hexa Fill event, `cellPainted?(event: CellPainted): void`. Whoever reacts to the events (the scoring, the presenter, the sounds) writes only the handlers it needs, and nobody asks an event its class with `instanceof` | [`merge-event-visitor.ts`](../src/domain/variants/hexa-merge/merge-event-visitor.ts) |
| `cell-painted.ts` | `CellPainted extends GameEvent`: the cell and its colour, for the score, the sound and the animation. It implements `accept(visitor: IFillEventVisitor) { visitor.cellPainted?.(this); }` (double dispatch) | [`tiles-merged.ts`](../src/domain/variants/hexa-merge/tiles-merged.ts) |
| `fill-rules.ts` | `FillRules implements IGameRules<FillColor, PaintCellMove, FillState>`. `playTurn` returns the new state and its events, or `undefined` when the cell is taken or a neighbour has the same colour; the turn that paints the last cell carries `GameWon`, the one that leaves a cell with no colour carries `GameLost`. `canContinue` is false once the match is over | [`sort-rules.ts`](../src/domain/variants/hexa-sort/sort-rules.ts) |
| `fill-stats.ts` | `FillStats implements LevelRecord, IComparable<FillStats>`: `number`, `state` (`Unlocked` or `Completed`), the score and the moves. `isBetterThan` puts a completed result first (team rule), then the higher score | [`sort-stats.ts`](../src/domain/variants/hexa-sort/sort-stats.ts) |
| `fill-scoring.ts` | `FillScoring implements IScoringPolicy<FillStats>`: `initialStats`, `update` from the turn's events alone (read through an `IFillEventVisitor`, as [`merge-scoring.ts`](../src/domain/variants/hexa-merge/merge-scoring.ts) does), `afterRestore` (keep counting undone moves, like Hexa Fit, or give them back) and `final` | [`sort-scoring.ts`](../src/domain/variants/hexa-sort/sort-scoring.ts) |
| `fill-level.ts` | `FillLevel extends LevelDefinition`: the figure, the palette (colour ids `color1` to `color8`) and the painted cells | [`sort-level.ts`](../src/domain/variants/hexa-sort/sort-level.ts) |
| `fill-level-builder.ts` | `FillLevelBuilder extends LevelBuilder<FillLevel>` (Builder): one method per part, and `build()` checks the invariants (a connected figure, a palette without repeats, painted cells inside the figure that already respect the constraint) and throws `InvalidLevelError` otherwise | [`sort-level-builder.ts`](../src/domain/variants/hexa-sort/sort-level-builder.ts) |
| `hexa-fill-factory.ts` | `HexaFillFactory extends BaseVariantFactory<FillColor, PaintCellMove, FillState, FillStats, LevelProgress<FillStats>, FillLevel>` (Abstract Factory): `gameId = HEXA_FILL`, `undoLimit = Infinity`, `createRules(level)`, `createScoring(level)`, `createInitialState(level)` and `createProgressModel()`, which returns `new LevelProgressModel<FillStats>()`. It refuses to start without a level, like `HexaSortFactory` | [`hexa-sort-factory.ts`](../src/domain/variants/hexa-sort/hexa-sort-factory.ts) |

**No progress model is written.** A level-based game uses
[`LevelProgressModel`](../src/domain/progress/level-progress-model.ts) and an endless one
[`HighScoreProgressModel`](../src/domain/progress/high-score-progress-model.ts). Both rank results by asking
the stats' own `isBetterThan`, so the variant only writes its stats class. A new `IProgressModel` is needed
only if a game keeps progress in a way neither of the two does.

**Optional, when the game needs them:**

- A piece source ([`IPieceSource<TPiece>`](../src/domain/pieces/piece-source.ts)): `FixedPieceSource` for a
  level's list, `RandomPieceSource` with `IRandom` for weighted draws. A factory that draws at random receives
  `IRandom` and `ISeedSource` in its constructor, as `HexaSortFactory` does. Hexa Fill draws nothing.
- A board shape ([`IBoardShape`](../src/domain/hex/board-shape.ts)): `HexagonShape(radius)` or `FigureShape`.
  Hexa Fill uses `FigureShape`, as Hexa Fit does.
- A config with the team's values as the default, like
  [`SortConfig`](../src/domain/variants/hexa-sort/sort-config.ts), passed to the factory's constructor.

## Step 2: Presentation (`src/presentation/variants/hexa-fill/`)

| File to create | What it is | Copy the shape of |
|---|---|---|
| `fill-presenter.ts` | `FillPresenter implements IStatePresenter<FillState, FillStats, FillLevel>`: `present` turns the state into a `GameView` (each cell with its colour through the theme's `tokenColor`, the palette as one-cell pieces in the tray, the score), `frames` gives the film of a turn from its events, read through an `IFillEventVisitor` (empty: shown at once), and `summarize` gives the end-of-match `MatchSummary`. It also gives the level list its records | [`sort-presenter.ts`](../src/presentation/variants/hexa-sort/sort-presenter.ts) |
| `fill-gesture-mapper.ts` | `FillGestureMapper implements IGestureMapper<PaintCellMove, FillState>`: it visits the gesture with only the handler it needs, `gesture.accept({ dropPiece: ({ slot, origin }) => new PaintCellMove(slot, origin) })`; any other gesture finds no handler and is `undefined` | [`sort-gesture-mapper.ts`](../src/presentation/variants/hexa-sort/sort-gesture-mapper.ts) |

Hexa Fill uses gestures the board already emits (`DropPiece`) and what `GameView` can already show (cells with
a colour, one-cell pieces), so `gesture.ts` and `game-view.ts` do not change. A game that needed a new gesture
would add, in [`gesture.ts`](../src/presentation/viewmodel/gesture.ts), a `Gesture` subclass with its `accept`
and one optional handler for it in `IGestureVisitor`; the other gesture mappers would not change, because they
leave that handler out. A game that needed a new way to
draw a cell would add one optional, generic field to `GameView` for every game, as Hexa Sort did with `layers`.

## Step 3: Infrastructure

| File to create | What it is | Copy the shape of |
|---|---|---|
| `src/infrastructure/api/variants/hexa-fill-codec.ts` | `fillLevelCodec: LevelStatsCodec<FillStats>` (`starsOf`, `scoreOf`, `fromResult`): how the stats travel in the backend's single progress JSON. An endless game writes a `HighScoreCodec` instead | [`hexa-sort-codec.ts`](../src/infrastructure/api/variants/hexa-sort-codec.ts) |
| `src/infrastructure/persistence/variants/fill-stats-schema.ts` | `fillStatsSchema`: a zod schema that reads **every** field of `FillStats` and rebuilds the class, since a stored JSON has no `isBetterThan` | [`sort-stats-schema.ts`](../src/infrastructure/persistence/variants/sort-stats-schema.ts) |
| `src/infrastructure/levels/fill-level-decoder.ts` | `FillLevelDecoder extends ZodLevelDecoder<…, FillLevel>` (Template Method): its zod `schema` checks the file's shape, its `build` passes the data to `FillLevelBuilder` | [`sort-level-decoder.ts`](../src/infrastructure/levels/sort-level-decoder.ts) |
| `assets/levels/hexa-fill/01.json`, `02.json`… | One JSON file per level: `{ "id": "hexa-fill-1", "number": 1, "difficulty": "easy", … }` plus the figure, the palette (`"colors": ["color1", "color4", …]`, as Hexa Sort's levels) and the painted cells | [`assets/levels/hexa-sort/01.json`](../assets/levels/hexa-sort/01.json) |

One edit in infrastructure: [`bundled-levels.ts`](../src/infrastructure/levels/bundled-levels.ts) gets one
`import fill01 from '../../../assets/levels/hexa-fill/01.json';` per file and one `[HEXA_FILL, [fill01, …]]`
entry, so the game opens offline. The same levels must exist in the backend, which the app reads first.

## Step 4: Composition root (`src/main/`) and translations

These are the only existing files that change. Each change is one line, or one entry in a list or map, next
to the same line of the other four games. `grep` for `hexa-merge` and `HEXA_MERGE` finds all of them.

| File | What is added |
|---|---|
| [`variant-factories.ts`](../src/main/variant-factories.ts) | `export const FILL_FACTORY = new HexaFillFactory();` |
| [`progress-repositories.ts`](../src/main/progress-repositories.ts) | `export const FILL_PROGRESS = levelProgressRepository(database, fillStatsSchema);` (no new table and no migration: one JSON per game) |
| [`save-progress.ts`](../src/main/save-progress.ts) | `export const SAVE_FILL_PROGRESS = syncedAfterSave(logged(new SaveProgressUseCase(FILL_FACTORY, FILL_PROGRESS), 'SaveProgress'), FILL_FACTORY.gameId);` |
| [`sign-out.ts`](../src/main/sign-out.ts) | `new ResetProgressUseCase(FILL_FACTORY, FILL_PROGRESS),` in the list of resets |
| [`backend.ts`](../src/main/backend.ts) | `[HEXA_FILL, new SyncProgressUseCase(FILL_PROGRESS, new HttpProgressGateway(http, new LevelProgressMapper(fillLevelCodec)))]` in the `UseCaseByGame` map |
| [`variant-registry.ts`](../src/main/variant-registry.ts) | A `buildHexaFill` builder (a `GameViewModel` with `StartGameUseCase(FILL_FACTORY, EVENT_BUS)`, `ApplyMoveUseCase`, `UndoMoveUseCase`, `RedoMoveUseCase`, `SAVE_FILL_PROGRESS`, `GetBestResultUseCase(FILL_FACTORY, FILL_PROGRESS)`, `FillPresenter`, `FillGestureMapper`) and `[HEXA_FILL, buildHexaFill]` in `VARIANTS` |
| [`level-catalog.ts`](../src/main/level-catalog.ts) | A `buildHexaFill` with `ConfiguredLevelRepository(HEXA_FILL, LEVEL_SOURCE, new FillLevelDecoder())`, `GetLevelsUseCase(levels, FILL_PROGRESS, unlock)` and `FillPresenter`, and `[HEXA_FILL, buildHexaFill()]` in `LEVELS` |
| [`games.ts`](../src/main/games.ts) | `{ gameId: HEXA_FILL, hasLevels: true, tones: TONES.<colour> }` in `GAMES` (the home selector, which opens the level screen because `hasLevels` is true) |
| [`sound-table.ts`](../src/main/sound-table.ts) | `IFillEventVisitor` added to the intersection `AppEventVisitor` (`ILinesEventVisitor & IFitEventVisitor & ISortEventVisitor & IMergeEventVisitor & IFillEventVisitor`), and in `SOUNDS`, under the name of the handler, `cellPainted: SoundEffect.Move`. A name that is no handler does not compile; an event with no row is silent |

In [`es.json`](../src/presentation/i18n/locales/es.json) and [`en.json`](../src/presentation/i18n/locales/en.json),
one `"hexa-fill"` key under each of `games` (the name), `gameDescriptions` (the home card), `gameHints` (the
match screen) and `ranking.tabs` (the ranking tab), plus any text the presenter shows.

**Outside this repository:** `UCAB-hexablock-api` must know the game (its `REGISTERED_GAMES`) and serve its
levels, or sync and the ranking answer with an error for it. The game still plays offline with its bundled
levels.

## Step 5: Tests (written first, TDD)

The variant is written test first, like the other four (`docs/TESTING.md`):

- `tests/unit/domain/hexa-fill.test.ts` with a `HexaFillTestAPI` in `tests/support/api/` and an Object Mother
  for boards and levels in `tests/support/mothers/`: the constraint, the victory, the defeat and the score,
  through a real match (TST-02).
- New cases in the suites that cover every game: the gesture mapper (`gestures.test.ts`), the presenter
  (`match-view.test.ts`), saving and restoring progress on the device (`progress-on-the-device.test.ts`), the
  codec over the network (`backend.test.ts`), the level files (`bundled-levels.test.ts`) and the composition
  root (`app-wiring.test.ts`, which lists the registered games).
- A Pact interaction only if the app makes a new call to the backend. Hexa Fill makes none: it uses the same
  progress, leaderboard and levels calls with another id.

## Extension points

What Hexa Fill implements or provides, and where the abstraction is.

| Extension point | File | What Hexa Fill provides |
|---|---|---|
| `IGameRules<TCell, TMove, TState>` (Strategy) | [`domain/engine/game-rules.ts`](../src/domain/engine/game-rules.ts) | `FillRules`: what a move does and when the match ends |
| `IScoringPolicy<TStats>` (Strategy) | [`domain/engine/scoring-policy.ts`](../src/domain/engine/scoring-policy.ts) | `FillScoring`: what the match measures |
| `BaseVariantFactory` / `IGameVariantFactory` (Abstract Factory, Factory Method) | [`domain/engine/variant-factory.ts`](../src/domain/engine/variant-factory.ts) | `HexaFillFactory`: the family of rules, scoring, initial state, undo limit and progress model |
| `IProgressModel<TProgress, TStats>` (Strategy) | [`domain/progress/progress-model.ts`](../src/domain/progress/progress-model.ts) | Chooses `LevelProgressModel<FillStats>` (or `HighScoreProgressModel` for an endless game) |
| `IComparable<T>`, `LevelRecord` | [`domain/progress/comparable.ts`](../src/domain/progress/comparable.ts), [`domain/progress/level-record.ts`](../src/domain/progress/level-record.ts) | `FillStats`: which result is better |
| `GameState<TCell>`, `IMove`, `GameEvent` | [`domain/engine/game-state.ts`](../src/domain/engine/game-state.ts), [`move.ts`](../src/domain/engine/move.ts), [`game-event.ts`](../src/domain/engine/game-event.ts) | `FillState`, `PaintCellMove`, `CellPainted` |
| `IGameEventVisitor` (Visitor) | [`domain/engine/game-event.ts`](../src/domain/engine/game-event.ts) | `IFillEventVisitor` and an `accept` in each of its events |
| `IGestureVisitor` (Visitor) | [`presentation/viewmodel/gesture.ts`](../src/presentation/viewmodel/gesture.ts) | Nothing new: `FillGestureMapper` handles `dropPiece`. A new gesture would add a handler here |
| `LevelDefinition`, `LevelBuilder` (Builder) | [`domain/levels/level-definition.ts`](../src/domain/levels/level-definition.ts), [`level-builder.ts`](../src/domain/levels/level-builder.ts) | `FillLevel`, `FillLevelBuilder` |
| `IPieceSource<TPiece>`, `IBoardShape` (Strategy, optional) | [`domain/pieces/piece-source.ts`](../src/domain/pieces/piece-source.ts), [`domain/hex/board-shape.ts`](../src/domain/hex/board-shape.ts) | No piece source; `FigureShape` for the board |
| `IStatePresenter<TState, TStats, TLevel>` (Strategy) | [`presentation/viewmodel/state-presenter.ts`](../src/presentation/viewmodel/state-presenter.ts) | `FillPresenter`: what the player sees |
| `IGestureMapper<TMove, TState>` (Strategy) | [`presentation/viewmodel/gesture-mapper.ts`](../src/presentation/viewmodel/gesture-mapper.ts) | `FillGestureMapper`: a gesture as a move |
| `LevelStatsCodec<TStats>` / `HighScoreCodec<TStats>` | [`infrastructure/api/progress/stats-codecs.ts`](../src/infrastructure/api/progress/stats-codecs.ts) | `fillLevelCodec`: the stats in the backend's JSON |
| zod stats schema | [`infrastructure/persistence/progress-repositories.ts`](../src/infrastructure/persistence/progress-repositories.ts) | `fillStatsSchema`: the stats on the device |
| `ILevelDecoder<TLevel>` / `ZodLevelDecoder` (Template Method) | [`infrastructure/levels/level-decoder.ts`](../src/infrastructure/levels/level-decoder.ts) | `FillLevelDecoder` and the JSON files |
| `VariantRegistry`, `LevelCatalog`, `GAMES` (registration) | [`main/variant-registry.ts`](../src/main/variant-registry.ts), [`main/level-catalog.ts`](../src/main/level-catalog.ts), [`main/games.ts`](../src/main/games.ts) | One entry each |

## What is not modified

| Not modified | Why it does not need to change |
|---|---|
| The engine: `src/domain/engine/` (`GameEngine`, `UndoableMatch`, `Snapshot`, `SnapshotHistory`, `GameEventBus`) | It is generic over `TCell`, `TMove`, `TState` and `TStats` and only calls the strategies the factory gives it. Undo is configured by `undoLimit`, not written per game |
| The event visitors of the other variants (`ILinesEventVisitor`, `IFitEventVisitor`, `ISortEventVisitor`, `IMergeEventVisitor`) and the scoring policies and presenters that use them | Each visitor names only its own variant's events. Hexa Fill's events go to its own `IFillEventVisitor`; any other visitor has no handler for them, so they pass it unnoticed |
| The board: `src/domain/hex/` (`HexBoard<TCell>`, `HexCoord`, `Piece`, the shapes) | `TCell` is unbounded; a new board is a new `IBoardShape` or a new radius |
| Progress: `src/domain/progress/` | The two progress models and `PreviousLevelCompletedUnlock` work on any stats that rank themselves |
| The use cases: `src/application/use-cases/` | Each is generic or parameterised by the factory (`StartGameUseCase`, `SaveProgressUseCase`, `GetLevelsUseCase`, `SyncProgressUseCase`…); none checks which game it runs (ARC-06) |
| The aspects: `src/application/aspects/` | They decorate `IUseCase<TIn, TOut>`, so they wrap the new game's use cases unchanged |
| The view model and the screens: `GameViewModel`, `MatchScreen`, `LevelsScreen`, `HomeScreen`, `RankingScreen` and the routes in `src/app/` | The screens see the non-generic `IVariantModule` and plain `GameView` data; the home list, the level list and the ranking tabs come from `GAMES` and `LEVELS` |
| The board drawing: `BoardRenderer`, `PlayArea`, `HexCell`, `PieceTray`, `HexLayout`, `PieceDrag` | They draw any `GameView` and emit generic gestures |
| Storage and network: the SQLite table, `SqliteProgressRepository`, `HttpProgressGateway`, the progress mappers, `HttpClient`, the level sources and `ConfiguredLevelRepository` | One table with one JSON per game; the variant-specific part is its schema and its codec |

Three architecture tests keep this true: `dependency-rule.test.ts` (imports point inward, no framework in the
domain or the application), `single-entry-point.test.ts` (a match is built only through `createMatch`) and
`test-separation.test.ts`.

## Small variations without a new variant (ENG-09)

| Change | Where it goes |
|---|---|
| A new board size | The `radius` of the variant's config (`LinesConfig`, `MergeConfig`, `SortConfig`) |
| A new piece shape in Hexa Lines | The `shapes` of `DEFAULT_LINES_CONFIG` ([`lines-config.ts`](../src/domain/variants/hexa-lines/lines-config.ts)) |
| Another scoring | A new `IScoringPolicy` returned by the factory's `createScoring` |
| Another target tile or new-tile chance in Hexa Merge | `DEFAULT_MERGE_CONFIG` ([`merge-config.ts`](../src/domain/variants/hexa-merge/merge-config.ts)) |
| A new level of Hexa Fit or Hexa Sort | A JSON file in the backend and in `assets/levels/` |
| Another unlock rule | A new `ILevelUnlockPolicy` passed to `GetLevelsUseCase` in `level-catalog.ts` |

## Regenerating the diagram

The diagram is PlantUML, laid out by its built-in engine (`!pragma layout smetana`), so it needs Java but not
Graphviz. With [`plantuml.jar`](https://plantuml.com/download) downloaded anywhere:

```bash
java -jar plantuml.jar -tsvg docs/diagrams/extensibility.puml
```

It writes `docs/diagrams/extensibility.svg` next to the source.
