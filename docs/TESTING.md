# Clean testing guide

How tests are written in this repository. It replaces the way the current suite is written and is the
reference for rewriting it.

**Sources.** The two classes in `docs/testing/` ("Testing API + Object Mother" and "Testing en DDD con
Arquitectura de Pruebas"), the readings they point to (Khorikov, _Unit Testing_, chapters 2 to 4; Martin,
_Clean Architecture_, chapter 28 "The Test Boundary"), `docs/SPEC.md` section 8 (TST-01 to TST-13) and the
"Testing" section of `CLAUDE.md`.

**What to implement.** `docs/TEST_PLAN.md` lists every suite and every test, with checkboxes.

**Status (2026-12-09).** The unit and integration tests are written this way: 6 suites in
`tests/unit/domain/`, 10 in `tests/unit/application/`, 3 in `tests/unit/presentation/` and 7 in
`tests/integration/`, with their Testing APIs in `tests/support/api/` and their Object Mothers in
`tests/support/mothers/`. They replaced every test file that was under `src/domain/`, `src/application/`,
`src/infrastructure/` and `src/main/`, and those of the view model, the gesture mappers and the presenters.
Read them as the working example of this guide. The contract tests (`tests/contract/api.pact.test.ts`) and
the test-separation architecture test exist too. `src/` holds no test file. Not written yet: the UI suites
(section 5 of the plan), except `tests/ui/account.test.tsx` and `tests/ui/welcome.test.tsx` (2026-12-10), `tests/ui/ranking.test.tsx` (2026-12-12), one test
in `tests/ui/settings.test.tsx`, that signing out empties the progress on the device (2026-12-12), and one test of
`tests/ui/match.test.tsx`, that the match screen saves an unfinished match when it closes (2026-12-12). The old screen and component tests were removed without a replacement (team
decision, 2026-12-09), so until those suites exist only the account, welcome, home, settings, match and ranking screens are rendered in a test, and `HexLayout`,
`PieceDrag` and `Language` have no test.

**Priority.** Few good tests beat many bad ones. A test that does not state a business rule, or that breaks
when the code is refactored without changing behaviour, is a cost: delete it.

## 1. What is wrong with the suite today

Measured on 2026-12-08, on `develop` after the levels came from the API: 103 suites, 97 of them inside
`src/`. The 99 suites measured before that change held 456 tests in about 6,100 lines.

The suite does not abuse mocks (`jest.fn` and `toHaveBeenCalled` appear nowhere). Its problem is
**structural coupling**: tests know how the code is built instead of what the game does.

| Smell | Example in the repository |
| --- | --- |
| The test wires the system under test by hand | `new LinesRules(new TrayDealer(new RandomPieceSource(new FakeRandom([0]), [...]), 3))` in `lines-rules.test.ts`. A new constructor argument breaks every test that does this |
| The test speaks in technical terms, not in the language of the game | `stateWith(2, ['-2,0', '-1,0', '1,0', '2,0'], [...])`; `HexCoord.` appears 81 times in 22 test files |
| The test asserts on internals | `expect(newState.cursor.draw).toBe(3)` (how the tray is dealt), `expect(turn?.newState).toBe(match.state)` (object identity) |
| Every file invents its own private helpers | `stateWith`, `rules()`, `at`, `filledCount`, `start()`, `play`, `newMatch`, `noProgress`, `gatewayOn`, `newEngine`: ten small testing APIs, none shared, none named in business terms |
| One test file per class | Renaming or merging a class (`TrayDealer`, `LineSlider`, `ColorStack`) forces test changes although no rule changed |
| Trivial code has its own tests | `system-clock.test.ts` (16 lines), `math-random-seed-source.test.ts` (14 lines), four stats-schema tests of 18 to 25 lines |
| Tests are mixed with production code | 97 `*.test.ts(x)` files under `src/`, importing `../../../../tests/support/doubles/...` |

`lines-rules.test.ts` needs 16 imports to state 9 rules. That ratio is the thing this guide removes.

## 2. What a clean test is

A clean test is a **specification of one business rule**, written in the ubiquitous language, that a person
who knows the game but not the code can read. It is the living documentation of the system: it is always
true, because it fails the moment it stops being true.

A clean test:

1. **Reads as a story.** Given a situation, when the player (or the app) does one thing, then this happens.
2. **Says what, never how.** No constructors, no wiring, no test doubles, no framework, no storage, no network.
3. **Depends on nothing but the Testing API.** Its only import is the Testing API of its area. It does not
   import production code, Object Mothers, fakes or libraries.
4. **Survives refactoring.** Renaming a class, splitting it, adding a constructor argument or changing a data
   structure does not touch it. Only a change in a business rule does.
5. **States one behaviour** with expected values written as literals, never recomputed with production logic.

**What gets a suite.** Aggregates and use cases. In this project an aggregate is a group of classes that
only makes sense together and is used through one entry point: the generic engine, each variant, the
progress models. Their building blocks (value objects such as `HexCoord`, `Piece`, `HexBoard`, `Tray`,
`ColorStack`; helpers such as `LineSlider` or `TransferCascade`) get **no suite of their own**: they are
covered by the tests of the aggregate that uses them (team decision, 2026-12-08).

The four pillars (Khorikov) decide whether a test is worth keeping: it protects against regressions, it
resists refactoring, it gives fast feedback, and it is cheap to maintain. A test that fails the second
pillar is fragile and is not kept, whatever it covers.

## 3. Test architecture

Three levels, as in class 2, plus the test doubles the Testing API hides.

| Level | What it is | It defines | It may import |
| --- | --- | --- | --- |
| 1. Test (`it`) | The specification | **What** happens, in business language | Its Testing API, nothing else |
| 2. Testing API | A builder with `given…`, `when…`, `then…` methods | **The scenario**: which services take part and how they are wired | Production code, Object Mothers, test doubles, test libraries |
| 3. Object Mother | A static factory of domain objects | **The data**: valid aggregates and value objects in named states | Domain code only |
| Test doubles | Hand-written fakes of the ports | The boundaries: storage, network, clock, randomness | The port they implement |

In the words of the class: the Object Mother is the casting director (it supplies the actors), the Testing
API is the stage director (it sets the scene and calls "action"), and the test is the script.

**The test never talks to the Object Mother.** Only the Testing API does. If a test needs an actor the API
cannot name yet, add a `given…` method to the API; do not import the Mother into the test.

All structural coupling lives in levels 2 and 3. When `HexaLinesFactory` gets a new constructor argument,
one Testing API changes and no test does. When `LinesState` changes shape, one Mother changes.

### Where this guide departs from the class examples

- **No mocking library.** The classes use `jest-mock-extended`. This project uses hand-written fakes
  (`CLAUDE.md`, TST-04), hidden inside the Testing API. Outcomes are checked on state (what the in-memory
  repository holds), not on calls.
- **Names.** Tests are named `should_[expected_result]_when_[condition]` in English (TST-06), not "debería…".
- **AAA.** Every test keeps the `// Arrange`, `// Act`, `// Assert` blocks (TST-05). They map one to one:
  `given…` is Arrange, `when…` is Act, `then…` is Assert.

## 4. Level 1: the test

```ts
import { HexaLinesTestAPI } from '@tests/support/api/hexa-lines-test-api';

describe('Hexa Lines (LIN-01 to LIN-08)', () => {
  it('should_clear_three_lines_when_piece_completes_all_axes', () => {
    // Arrange
    const game = new HexaLinesTestAPI().givenThreeLinesMissOnlyTheCentre();

    // Act
    game.whenThePlayerPlacesPiece(0, CENTRE);

    // Assert: 1 cell + 10 per line x 3 lines x 3 lines x streak 1
    game.thenLinesClearedAre(3).thenTheBoardIsEmpty().thenTheScoreIs(91);
  });
});
```

Rules:

- **One import**: the Testing API. From Jest only the globals `describe`, `it` and `it.each`.
- **No `expect`.** Assertions live in `then…` methods, so the test does not know how an outcome is observed.
- **No `new`**, except the Testing API itself. No `beforeEach`, no shared variables: each test builds its own
  scenario, so tests are independent and can run in any order.
- **One `when…` per test.** The Assert block may chain several `then…` when they describe the same outcome.
- **Business data as literals or named constants** (`CENTRE`, `91`). A comment explains where a number comes
  from when the rule is arithmetic.
- **No logic**: no `if`, no loops, no computed expectations. Use `it.each` for a table of cases.
- **One suite per file.** The `describe` names an aggregate or a business area and cites the requirement ids
  of `docs/SPEC.md`. The file is named after it (`hexa-lines.test.ts`, `saving-progress.test.ts`), never
  after a class (`lines-rules.test.ts`).
- **A negative outcome has its own `then…`** (`thenNothingIsSaved()`), never a magic argument.
- **Titles of `it.each`.** Jest reads `$axis_axis` as one variable called `axis_axis`, so a `$variable` is
  replaced only when it ends the title (`'should_reject_the_level_when_$reason'`). Elsewhere use `%s` with a
  flat list (`it.each(['won', 'lost'])('should_…_when_it_%s_the_match', …)`) or give each row its whole
  name in a `name` column and use the title `'$name'`.

## 5. Level 2: the Testing API

One class per **business area**, not per production class. It is a small language for testing that area.

```ts
export class HexaLinesTestAPI {
  // Scenario state, filled in by given… with defaults that make the simplest valid match
  // Fakes and the system under test: private, never exposed

  givenThreeLinesMissOnlyTheCentre(): this { … }               // asks LinesBoardMother
  givenTheTrayOffers(...pieces: TrayOffer[]): this { … }       // 'single' | 'bar of 2' | 'used' …, asks LinesPieceMother

  whenThePlayerPlacesPiece(slot: number, cell: Cell): this { … } // wires the match once, plays one move

  thenTheMoveIsRejected(): this { … }
  thenLinesClearedAre(lines: number): this { … }
  thenTheScoreIs(score: number): this { … }
}
```

Rules:

- **`given…`** records one fact of the scenario and returns `this`. It builds objects only through an Object
  Mother. Defaults give a valid scenario, so a test states only what matters to its rule.
- **`when…`** executes exactly one action on the real system under test and keeps what came out: the result,
  the error, the events published. It catches the error so `then…` can assert on it. Asynchronous actions
  return `Promise<this>`. It first forgets what the match announced during the `given…` moves
  (`RecordingListener.clear()`), so `then…` sees only what this action announced.
- **Moves that set the scene are `given…`** (`givenThePlayerHasPlacedPiece`, `givenThePlayerHasUndone`):
  they play on the same real match, and the test still has one `when…`.
- **Only `when…` is asynchronous.** A use case returns a promise, so the test writes `await api.when…()`.
  `given…` stays synchronous and chainable: it only records the fact (a stored high score, an earlier move),
  and the `when…` builds the fakes from those facts and plays the earlier moves before its own action.
  `then…` stays synchronous and chainable too: the `when…` ends by reading what the outcome is (what the
  repository now holds, who is signed in) and keeps it for the `then…` methods.
- **`then…`** asserts on an **outcome**: the returned value, the state of the match, the events published,
  what the in-memory repository now holds, what the screen shows. It returns `this`. This is the only place
  where `expect` appears.
- **Interactions are asserted only when the interaction is the behaviour**: a sound was played
  (`RecordingSoundPlayer`), a use case was logged (`RecordingLogger`), the backend was not called without a
  session. Never "the repository was called once".
- **The system under test is real and is wired here, once.** This is the single point of structural coupling,
  and it is deliberate. Use the same entry point the application uses (`createMatch` of the variant factory,
  `execute` of a use case), so everything behind it can be refactored freely.
- **No business rules in the API.** It never computes an expected value. If a `then…` needs an `if`, it is
  two methods.
- **Method names use the ubiquitous language** (section 8) and are written from the player's or the app's
  point of view: `whenThePlayerSlides('north-east')`, not `whenPlayTurnIsCalled`.
- Parameters are plain data (numbers, strings, `[q, r]` cells, string unions the API defines). The test must
  not need a domain import to call the API. `tests/support/cell.ts` has the `Cell` type the APIs and the
  Mothers share.
- **A match of chance is made predictable in the API, not in the test.** By default the fake generator
  always gives the same piece (a single cell, a 2 on the first empty cell, two `color1` tokens);
  `givenTheSeed(n)` switches to `SeededFakeRandom`, whose values depend on the seed, for the rules about
  seeds.

Testing APIs this project needs (names are proposals; one file each in `tests/support/api/`):

| Testing API | Area | Entry point it drives |
| --- | --- | --- |
| `EngineTestAPI` | Generic match cycle, undo and redo, events, with the fake variant (TST-03) | `FakeVariantFactory.createMatch` |
| `HexaLinesTestAPI`, `HexaFitTestAPI`, `HexaSortTestAPI`, `HexaMergeTestAPI` | The rules and scoring of each variant (TST-02) | The variant factory's `createMatch` |
| `ProgressTestAPI` | High score, level records, unlocking levels (domain) | The progress models and the unlock rule |
| `MatchTestAPI` | Starting a match, playing a move, undo and redo through the use cases, with the fake variant | `StartGameUseCase`, `ApplyMoveUseCase`, `UndoMoveUseCase`, `RedoMoveUseCase` |
| `StoredProgressTestAPI` | Saving the result of a match on the device, syncing with the backend | `SaveProgressUseCase`, `SyncProgressUseCase` |
| `AccountTestAPI` | Register, login, session | `RegisterUseCase`, `LoginUseCase` |
| `LevelsTestAPI`, `LeaderboardTestAPI`, `PreferencesTestAPI` | Level selection, leaderboard, settings | Their use cases |
| `AspectsTestAPI` | Authorization, logging and sync after a save, over a stub use case | The three decorators' `execute` |
| `SoundTestAPI` | The effect of what a match announces | `GameEventBus.publish`, heard by `SoundEffectListener` |
| `MatchViewModelTestAPI` | What the match screen shows and reports as the player makes gestures, with the fake variant | `GameViewModel` over the real use cases |
| `GesturesTestAPI` | Which move each game reads in a gesture | Each variant's gesture mapper |
| `MatchViewTestAPI` | What the player sees of a match of each game: board, tray, summary | Each variant's presenter, on a real match |
| `RankingTestAPI` | The ranking screen and the way to it from home, over a fake `GetLeaderboard` | `RankingScreen`, through `@testing-library/react-native` |
| `AppTestAPI` | Screens and navigation (TST-10, TST-11); today, the account screen and the welcome, home and settings screens | The screens, through `@testing-library/react-native` |

The same Testing API can run on fakes (unit) or on the real repository over in-memory SQLite (integration):
only its wiring changes, the tests keep the same words. Integration tests follow this architecture where it
fits; where an adapter is easier to test directly, do that and keep the test short.

**How the integration suites are written.** The seven of `tests/integration/` call the adapters directly:
they import production code and use `expect`, because what they specify is the adapter itself (what SQLite
gives back, what the app does with an answer of the backend). They keep the rest of this guide: one suite per
business area, named after it; `should_…_when_…` names in the words of the game; AAA; hand-written fakes
only for what is outside the app (`FakeFetch` for the network, SQLite in memory, an in-memory secure store);
expected values as literals; and the domain objects they need come from the Object Mothers. The few helpers
a suite needs are at its top with a comment saying what they stand for: "the app is opened again" is a new
repository over the same database, `clientOn(network)` is the app's HTTP client on a fake network. Contract tests use the
Pact DSL and architecture tests scan source files: neither goes through a Testing API.

**How the contract suite is written.** `tests/contract/api.pact.test.ts` has one test per call the app makes
(TST-12). Arrange is the interaction, in Pact's words: the state the backend must be in (`given`), the
request and the answer, with matchers where the app relies on the kind of a value and not on the value
itself. Act makes the call with the app's own gateway (`HttpAuthGateway`, `HttpProgressGateway` with its
real mapper, `HttpLeaderboardGateway`, `HttpLevelSource` through the level repository and the decoder)
against Pact's mock of the backend, so the contract holds exactly what the app sends. Assert reads what the
app got out of the answer: a session, a port error, the levels. Three things to know:

- The suite runs in Jest's `node` environment and gives the HTTP client
  `tests/support/network-over-node-http.ts` as its network. The Expo preset replaces the global `fetch` with
  expo/fetch, whose native module is a stub in Jest, so the app's own `fetch` cannot reach the mock server.
- Running it writes `pacts/hexablock-game-hexablock-api.json`. The file is committed: it is what
  `UCAB-hexablock-api` verifies. It does not change between runs unless an interaction does.
- An example must be something the backend can really answer, or the provider verification fails on the
  example, not on the code: a username has only letters, digits and `_`, a password at least 8 characters,
  and the level of an example must hold the rules of a level, because the app decodes it.

## 6. Level 3: the Object Mother

A class with static methods that returns domain objects in **named, valid states**.

```ts
/** Object Mother: Hexa Lines boards in the positions the rules care about. */
export class LinesBoardMother {
  static empty(radius = 2): HexBoard<Color> { … }
  static withCellsFilled(cells: readonly Cell[], radius = 2): HexBoard<Color> { … }
  /** The three lines through the centre, one per axis, are full except for the centre. */
  static withThreeLinesMissingOnlyTheCentre(): HexBoard<Color> { … }
}
```

Rules:

- **Used only by Testing APIs** (and by other Mothers). Never by a test.
- **Always valid.** It builds through the real constructors and factories of the domain, so the invariants
  hold. It never fakes a domain object.
- **Named states, not parameters**: `LevelProgressMother.withTwoLevelsCompleted()`. Defaults are fixed and
  deterministic. Parameters or an `overrides` argument exist only for the detail a rule turns on.
- **A fresh object on every call.** Nothing shared, nothing mutable between tests.
- **No assertions, no fakes, no wiring.** Only data.
- One Mother per aggregate or value object family. In the repository: `LinesBoardMother`, `LinesTrayMother`,
  `FitLevelMother`, `SortLevelMother`, `SortBoardMother` (stacks too), `MergeBoardMother`,
  `MatchResultMother` (the result of a match of each variant), `EndlessProgressMother`,
  `LevelProgressMother`, `FakeProgressMother` (the progress of the fake variant), `LevelMother` and
  `SessionMother`. `tests/support/doubles/progress-fixtures.ts` and `fake-level.ts` are only used by the tests not yet
  migrated and go away with them.
- **An invalid object is not a Mother state.** To test that a level is rejected, the Mother hands out the
  builder of its valid level one step before `build()` (`FitLevelMother.builderOfTwoPiecesInAFigureOfFive()`)
  and the Testing API breaks one rule of it (`whenALevelIsDefinedWhere('the_par_has_no_time')`), then checks
  the rejection names that rule.

## 7. Test doubles

- Hand-written fakes that implement a **port**, kept in `tests/support/doubles/`:
  repositories, gateways, `FakeFetch`, `FakeClock`, `FakeRandom` with fixed values, secure store, sound
  player, logger. No mocking library, no `jest.fn`, no `jest.mock`.
- **Only at the boundaries.** Domain objects, value objects and the unit under test are never replaced.
- They are created and held by the Testing API. A test never sees one.
- Prefer state (`InMemoryProgressRepository` holds what was saved) over recording. Recording fakes are for the
  cases of section 5 where the interaction is the behaviour.

## 8. Ubiquitous language

Tests and Testing API methods use the words of `docs/SPEC.md`, section 2. Technical words on the left never
appear in a test.

| Do not say | Say | Where |
| --- | --- | --- |
| state, `playTurn`, turn result | match, move, the player places / slides / rotates / removes | All |
| `HexCoord`, coord, `q,r` string | cell, the centre, a cell `[q, r]` | All |
| direction index | axis, one of the 6 directions (`'east'`, `'north-east'`…) | Lines, Merge |
| tray index, `undefined` slot | tray, slot, a used slot, a new tray | Lines |
| polyhex array | piece, single cell, bar of N | Lines, Fit |
| events contain `LinesCleared(3)` | three lines are cleared, combo, streak | Lines |
| `FigureShape`, coverage | figure, the figure is completely covered, stars | Fit |
| `ColorStack`, cascade result | stack, token, transfer, cascade, goal met | Sort |
| slider, collision | tile, slide, merge, target tile | Merge |
| `finalStats`, record | score, high score, best record, completed level, locked / unlocked level | Progress |
| `GameWon`, `GameLost` | the match is won, the match is lost | All |

When a term is missing, take it from the spec. Do not invent a synonym in a test.

## 9. Worked example: before and after

Before (`src/domain/variants/hexa-lines/lines-rules.test.ts`, 16 imports):

```ts
const rules = () =>
  new LinesRules(
    new TrayDealer(new RandomPieceSource(new FakeRandom([0]), [{ piece: single, weight: 1 }]), 3),
  );

it('should_clear_three_lines_when_piece_completes_all_axes', () => {
  // Arrange: the three lines through the centre miss only the centre
  const lines = ['-2,0', '-1,0', '1,0', '2,0', '0,-2', '0,-1', '0,1', '0,2'];
  const diagonal = ['-2,2', '-1,1', '1,-1', '2,-2'];
  const state = stateWith(2, [...lines, ...diagonal], [single, single, single]);

  // Act
  const { newState, events } = rules().playTurn(state, new PlacePieceMove(0, at(0, 0)))!;

  // Assert
  expect(filledCount(newState)).toBe(0);
  expect(events).toContainEqual(new LinesCleared(3));
});
```

After (`tests/unit/domain/hexa-lines.test.ts`, 1 import):

```ts
import { HexaLinesTestAPI } from '@tests/support/api/hexa-lines-test-api';

const CENTRE = [0, 0] as const;

describe('Hexa Lines (LIN-01 to LIN-08)', () => {
  it('should_reject_the_move_when_the_piece_overlaps_a_filled_cell', () => {
    // Arrange
    const game = new HexaLinesTestAPI()
      .givenTheseCellsAreFilled([1, 0])
      .givenTheTrayOffers('bar of 2');

    // Act
    game.whenThePlayerPlacesPiece(0, CENTRE);

    // Assert
    game.thenTheMoveIsRejected().thenTheScoreIs(0);
  });

  it('should_clear_three_lines_when_piece_completes_all_axes', () => {
    // Arrange
    const game = new HexaLinesTestAPI().givenThreeLinesMissOnlyTheCentre();

    // Act
    game.whenThePlayerPlacesPiece(0, CENTRE);

    // Assert: 1 cell + 10 per line x 3 lines x 3 lines x streak 1
    game.thenLinesClearedAre(3).thenTheBoardIsEmpty().thenTheScoreIs(91);
  });

  it('should_deal_a_new_tray_when_the_last_piece_is_used', () => {
    // Arrange
    const game = new HexaLinesTestAPI().givenTheTrayOffers('used', 'used', 'single');

    // Act
    game.whenThePlayerPlacesPiece(2, CENTRE);

    // Assert
    game.thenTheTrayOffers(3);
  });

  it('should_lose_when_no_piece_left_in_the_tray_fits', () => {
    // Arrange: a board of radius 1 is 3 cells wide, so a bar of 5 never fits
    const game = new HexaLinesTestAPI()
      .givenAnEmptyBoardOfRadius(1)
      .givenTheTrayOffers('single', 'bar of 5', 'used');

    // Act
    game.whenThePlayerPlacesPiece(0, CENTRE);

    // Assert
    game.thenTheMatchIsLost();
  });
});
```

The new test also checks the score, so the rule and its scoring (LIN-08) are specified together, which the
old suite split across `lines-rules.test.ts` and `lines-scoring.test.ts`.

The wiring the Testing API hides (`tests/support/api/hexa-lines-test-api.ts`, abridged). It plays a real
match through the factory, the same entry point the application uses. With nothing given, the match starts
as the game starts it; once the test describes a board or a tray, it starts from that position:

```ts
/** The production factory; when the test describes a position, the match starts from it. */
class HexaLinesFrom extends HexaLinesFactory {
  constructor(random: IRandom, seed: number, config: LinesConfig, private readonly start?: LinesState) {
    super(random, { next: () => seed }, config);
  }

  protected createInitialState(): LinesState {
    return this.start ?? super.createInitialState();
  }
}

export class HexaLinesTestAPI {
  private board?: HexBoard<Color>;
  private tray?: Tray<TrayPiece>;
  private seed = 1;
  private random: IRandom = new FakeRandom([0]); // every new tray is three single cells
  private config = DEFAULT_LINES_CONFIG;
  private readonly listener = new RecordingListener();
  private match?: LinesMatch;
  private accepted = false;

  givenThreeLinesMissOnlyTheCentre(): this {
    this.board = LinesBoardMother.withLinesMissingOnlyTheCentre(['east', 'north-east', 'north-west']);
    return this;
  }

  whenThePlayerPlacesPiece(slot: number, cell: Cell): this {
    const match = this.play();
    this.listener.clear();
    this.accepted = match.submitMove(new PlacePieceMove(slot, coordOf(cell))) !== undefined;
    return this;
  }

  thenLinesClearedAre(lines: number): this {
    expect(this.listener.ofType('linesCleared')).toEqual([new LinesCleared(lines)]);
    return this;
  }

  thenTheScoreIs(score: number): this {
    expect(this.play().stats.score).toBe(score);
    return this;
  }

  /** The match, started the first time it is needed. */
  private play(): LinesMatch {
    if (!this.match) {
      const bus = new GameEventBus();
      bus.subscribe(this.listener);
      const start =
        this.board || this.tray
          ? new LinesState(
              this.board ?? LinesBoardMother.empty(),
              0,
              this.tray ?? LinesTrayMother.ofThreeSingles(),
              { seed: this.seed, draw: 0 },
            )
          : undefined;
      this.match = new HexaLinesFrom(this.random, this.seed, this.config, start).createMatch(bus);
    }
    return this.match;
  }
}
```

Events are looked up by kind, named as their visitor handler (`listener.ofType('gameWon')`), not with `toContainEqual(new GameWon())`: Jest's
`toEqual` does not compare classes, so two events with no data (`GameWon`, `GameLost`) are equal to it.

A use case reads the same way. `tests/unit/application/saving-progress.test.ts`:

```ts
describe('Saving progress: the best match is kept on the device (FUN-04, FUN-09)', () => {
  it('should_keep_the_stored_best_when_the_new_match_is_not_better', async () => {
    // Arrange
    const progress = new StoredProgressTestAPI().givenAStoredHighScoreOf(50);

    // Act
    await progress.whenAMatchEndsWithAScoreOf(3);

    // Assert
    progress.thenTheStoredHighScoreIs(50);
  });
});
```

And a screen. `tests/ui/end-of-match.test.tsx`; the Testing API hides `render`, the router, the
gesture root view and i18n:

```ts
describe('End of match (FUN-07)', () => {
  it('should_start_the_next_level_when_next_level_is_pressed', async () => {
    // Arrange
    const app = await new AppTestAPI().givenThePlayerHasJustWonLevel(3);

    // Act
    await app.whenThePlayerPresses('Next level');

    // Assert
    await app.thenTheMatchOfLevelIsOnScreen(4);
  });
});
```

## 10. Where tests live

No test file under `src/`. Everything about testing is under `tests/`. Today this holds for everything but
the screens, the components and `i18n` of `src/presentation/`, which get there with the UI suites
(section 14).

```
tests/
├── unit/
│   ├── domain/          # the engine, the four variants, progress
│   ├── application/     # use cases and aspects, by business area
│   └── presentation/    # view model, gestures, what the player sees
├── integration/         # real adapters: SQLite in memory, backend over a fake network, level files
├── ui/                  # screens and navigation
├── contract/            # Pact consumer tests
├── architecture/        # dependency rule, single entry point, test separation
└── support/             # not tests
    ├── api/             #   Testing APIs
    ├── mothers/         #   Object Mothers
    └── doubles/         #   fakes of the ports, in-memory database, fit solver
```

`tests/ui/` has two suites so far, the account screen and the welcome.

The folders are flat: one file per suite, no subfolders per variant or per class
(`tests/unit/domain/hexa-lines.test.ts`). The list of files is in `docs/TEST_PLAN.md`.

Configuration changes this needs:

- `tsconfig.json`: `"@tests/*": ["./tests/*"]` in `paths` (done). Jest resolves it with no further
  configuration, as it already does for `@/`.
- `package.json`: `"roots": ["<rootDir>/tests"]` in the Jest configuration (done).
- An architecture test, in the style of `dependency-rule.test.ts`, that fails when: a `*.test.ts(x)` file
  exists under `src/`; a file under `src/` imports from `tests/`; a file under `tests/unit` or
  `tests/ui` imports anything that is not `@tests/support/api/`, or contains `expect(`, `jest.fn` or
  `jest.mock`. Without the first check, a test left in `src/` would silently stop running. Done:
  `tests/architecture/test-separation.test.ts`.
- `README.md` ("Unit tests live next to the code they test" and the project tree) and `CLAUDE.md` ("Testing")
  must be updated in the same pull request that moves the first tests.

## 11. What each suite covers

| Suite | Covers | Requirement |
| --- | --- | --- |
| Unit, domain | Each variant's rules and scoring through a real match: line clearing on the 3 axes, exact coverage of the figure, transfer cascade, merge on collision. The generic engine with the fake variant | TST-01, TST-02, TST-03 |
| Unit, application | Every use case as the `when…` of at least one test; the logging and authorization aspects | TST-01, TST-04 |
| Integration | The same use cases on the real repositories over in-memory SQLite; save and restore for each variant; gateways mapping backend responses and errors | TST-08, TST-09 |
| UI | Components render and react to the player; navigation home → game selection → level selection → match → victory / defeat, found by text or role | TST-10, TST-11 |
| Contract | One consumer test per API call the app makes | TST-12 |
| Architecture | Dependency rule, single entry point, test separation | — |

## 12. What to keep, merge and delete

Decide test by test with three questions. Keep it only if all three are yes.

1. Does it state a **business rule** of the spec, or a contract at a boundary (backend payload, stored data)?
2. Would it still pass, untouched, after a refactor that keeps behaviour?
3. Can it be read as a specification without opening the code?

Outcome per area. The exact tests that replace each row are listed in `docs/TEST_PLAN.md`.

| Today | Proposal |
| --- | --- |
| `domain/variants/**` (rules, scoring, factories, `line-slider`, `transfer-cascade`, `color-stack`, level builders) | Rewrite as rule specifications per variant, through a real match. Helper classes lose their own file: they are covered by the rule they serve |
| `domain/engine/**` | One set of specifications on the fake variant: playing, rejecting, ending, undo and redo, events |
| `domain/pieces/**` | No suite of its own: the piece sources are covered through the variants unless a rule can only be stated on them |
| `domain/hex/**` | No suite of its own: coordinates, boards, shapes and pieces are value objects, covered by the variant suites (lines on the 3 axes in Hexa Lines, rotation in Hexa Fit, the 6 directions in Hexa Merge) |
| `domain/progress/**` | Keep as rules of progress, through `ProgressTestAPI` |
| `application/**` | Rewrite by business area. Pass-through use cases (`redo-move`, 19 lines) become one test inside the area they belong to, not a file |
| `infrastructure/api/**` | Move to `integration`. One suite for the backend; codecs and mappers are covered through the gateway. Drop what the contract tests cover once TST-12 exists |
| `infrastructure/persistence/**` | Move to `integration`. The save-and-restore round trip per variant covers schemas and the serializer; keep corrupt-data behaviour as its own test |
| `infrastructure/levels/**`, `http-level-source` | Keep: every bundled level loads, the counts (15+, 10+) hold, every Hexa Fit level can be solved. The levels from the backend, with their cache and their fallback to the bundled files, become one integration suite; the two decorators lose their own files |
| `infrastructure/system/**` | Delete the tests of platform wrappers (`system-clock`, `math-random-seed-source`). Keep the reproducibility of the seeded random generator (MRG-08) |
| `presentation` presenters, gesture mappers, view model, layout | Keep what the player sees or does; drop tests that restate a mapping line by line |
| `presentation/screens`, `components` | Rewrite through `AppTestAPI` as the flows of TST-10 and TST-11 |
| `main/**` | One integration test: every registered game can start a match. `database.test.ts` (the only `jest.mock`) goes |
| `tests/architecture/**` | Keep as they are |

Fewer tests must not mean a rule without a test. Before deleting the old tests of an area, compare
`npx jest --coverage` for that folder before and after: every line that lost coverage is either a business
rule (write its test) or trivial code (a conscious decision, stated in the pull request).

## 13. TDD with this architecture

1. Write the test with the `given…`, `when…`, `then…` you wish existed. It does not compile: that is the
   first red.
2. Add the methods to the Testing API (and the Mother states they need) until it compiles and fails on the
   assertion, for the right reason.
3. Write the minimum production code to pass. Refactor with the suite green; the tests must not change.

A bug fix starts with a test that reproduces the bug in business words.

When rewriting tests for behaviour that already exists, there is no natural red. See each new test fail
once: break the rule in the production code (or state a wrong expected value), watch the test fail for the
right reason, and restore it.

## 14. Migration plan

Small pull requests into `develop`, one area each, from a `test/…` branch.

1. **Groundwork.** `@tests/*` alias, `tests/support/api`, `tests/support/mothers`, README and `CLAUDE.md`:
   done (2026-12-09), and `tests/fakes` and the old `tests/support` files are in `tests/support/doubles`.
2. **One area per pull request**, in this order: Hexa Lines, Hexa Fit, Hexa Sort, Hexa Merge, engine,
   progress, the application suites, integration, presentation (done up to here), UI. In each: write the Mother, the Testing
   API and the tests of `docs/TEST_PLAN.md`, ticking them there; see each one fail once (section 13); compare coverage (section
   12); delete the old test files of the area in the same pull request.
3. **Close.** Done: Jest `roots` is `tests/` only and the test-separation architecture test is in place. The
   UI suites are the one area left.

## 15. Review checklist

- [ ] The test file imports only its Testing API.
- [ ] No `expect`, `new` (other than the Testing API), `beforeEach`, `jest.fn` or `jest.mock` in the test.
- [ ] Name `should_…_when_…`; `// Arrange`, `// Act`, `// Assert`; one `when…`.
- [ ] One suite per file; the `describe` names an aggregate or a business area and cites the requirement ids.
- [ ] Every word in the test is in the ubiquitous language (section 8).
- [ ] Expected values are literals.
- [ ] `then…` methods assert on outcomes, not on calls, unless the call is the behaviour.
- [ ] The Testing API drives the real system through the entry point the application uses.
- [ ] Object Mothers are used only by Testing APIs, build valid objects and return a fresh one each time.
- [ ] Fakes exist only for ports.
- [ ] The test would survive renaming or splitting any class behind the Testing API.
- [ ] It was seen failing for the right reason.

## 16. Open decisions for the team

These are architecture decisions (`CLAUDE.md`, "AI usage"): the team decides, the recommendation is noted.

1. **How a variant's rules are driven.** (a) Through a real match from the variant factory, with a test
   subclass that overrides only `createInitialState` (section 9): the test covers rules, scoring and engine
   together and knows one extension point. (b) Calling `LinesRules.playTurn` and `LinesScoring.update`
   directly: simpler wiring, but the Testing API repeats the engine's glue and is coupled to more classes.
   Recommended: (a). The domain suites are implemented with (a); the team has still to confirm it.
2. **Reading of TST-01** ("every entity, use case and service is tested in isolation"). Decided on
   2026-12-08: aggregates and use cases get suites, their building blocks do not (section 2). Each entity is
   still exercised by the suite of its aggregate. If the evaluation expects a test file per class, this is
   the decision to revisit; worth confirming with the professor.
