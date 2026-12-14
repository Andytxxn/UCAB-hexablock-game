# HexaBlock Suite — Game

[![CI](https://github.com/Andytxxn/UCAB-hexablock-game/actions/workflows/ci.yml/badge.svg)](https://github.com/Andytxxn/UCAB-hexablock-game/actions/workflows/ci.yml)
[![Unit tests](https://img.shields.io/badge/tests-unit-blue)](tests/unit)
[![Integration tests](https://img.shields.io/badge/tests-integration-blue)](tests/integration)
[![UI tests](https://img.shields.io/badge/tests-ui-blue)](tests/ui)
[![Contract tests](https://img.shields.io/badge/tests-contract%20%28Pact%29-blue)](tests/contract)
[![Architecture tests](https://img.shields.io/badge/tests-architecture-blue)](tests/architecture)
[![License: MIT](https://img.shields.io/badge/license-MIT-green)](LICENSE)

## Description

HexaBlock Suite is a mobile puzzle app with four games played on a hexagonal board: **Hexa Lines** (place
pieces and clear lines on the three axes), **Hexa Fit** (cover a figure exactly with a set of pieces, 15
levels), **Hexa Sort** (stack coloured tokens and clear runs of one colour, 10 levels) and **Hexa Merge**
(slide and merge number tiles up to 2048). The four games are built on **one generic game engine**: each one
is an instantiation of the same generic types, not a copy, and a fifth game is added with new classes only
([`docs/EXTENSIBILITY.md`](docs/EXTENSIBILITY.md)).

The app works offline, keeps the player's progress on the device, and with an account syncs it with the
backend, [`UCAB-hexablock-api`](https://github.com/Andytxxn/UCAB-hexablock-api), which also serves the
levels and the ranking. It is written with Clean Architecture, SOLID, Gang of Four design patterns and
aspects as decorators, and it is developed test first. The interface is in Spanish and English.

**Play on the web:** <https://hexablock-web.onrender.com> · **Android APK:**
[latest release](https://github.com/Andytxxn/UCAB-hexablock-game/releases/latest)

> The web version uses the API on Render's free plan, which puts it to sleep after 15 minutes without
> traffic. The first request after that takes about a minute while it wakes up; open
> [`/health`](https://hexablock-api-q763.onrender.com/health) first and wait for `{"status":"ok"}`.

| Concern | Technology |
| --- | --- |
| Language | TypeScript (strict) |
| App framework | React Native 0.88, Expo SDK 58, expo-router |
| Board and gestures | react-native-svg, react-native-gesture-handler, react-native-reanimated |
| Local storage | expo-sqlite with Drizzle ORM (progress), expo-secure-store (the session, encrypted) |
| Validation | zod, at every boundary (storage, API responses, level files) |
| Translations and sound | i18next with react-i18next, expo-audio |
| Tests | Jest (jest-expo), React Native Testing Library, Pact |
| Tooling | Node.js 24, npm, ESLint, Prettier, EAS Build for the Android APK |

## Demo / Screenshots

| Hexa Lines | Hexa Fit |
| :---: | :---: |
| <img src="docs/screenshots/hexa-lines.png" alt="Hexa Lines match" width="260"> | <img src="docs/screenshots/hexa-fit.png" alt="Hexa Fit level" width="260"> |
| **Hexa Sort** | **Hexa Merge** |
| <img src="docs/screenshots/hexa-sort.png" alt="Hexa Sort level" width="260"> | <img src="docs/screenshots/hexa-merge.png" alt="Hexa Merge match" width="260"> |

The screenshots show the interface in Spanish; the app is also available in English (Settings).

## Getting started

Requires Node.js 24 and npm.

```bash
npm ci              # install dependencies
cp .env.example .env  # then set EXPO_PUBLIC_API_URL to the UCAB-hexablock-api base URL
npx expo start      # run the app (Expo Go or a development build)
npm start -- --seed 7  # the same, with every match drawn from seed 7, to play a match again
npm run web         # run the app in the browser
npm test            # run all test suites
npm run typecheck   # TypeScript check
npx expo lint       # lint, including Prettier formatting
npm run format      # format the code with Prettier
```

Formatting rules live in `.prettierrc.json`. VS Code formats on save once the recommended extensions in
`.vscode/extensions.json` are installed.

### Building the Android APK

The APK is built in the cloud with [EAS Build](https://docs.expo.dev/build/introduction/), from the profiles in
`eas.json`. Both build an installable `.apk` (`android.buildType: "apk"`) for the package `com.ucab.hexablock`, and
both set `EXPO_PUBLIC_API_URL` to the API deployed on Render (`https://hexablock-api-q763.onrender.com`), so the
local `.env` is not used: it is ignored by git and never uploaded.

| Profile | Use | Version code |
| --- | --- | --- |
| `preview` | Internal testing: shares an install link and QR code | Unchanged |
| `production` | The APK attached to the GitHub Release (DEL-07) | Incremented by EAS on every build |

```bash
npx eas-cli login                                    # an Expo account
npx eas-cli build -p android --profile preview       # or --profile production
```

The first build asks to create the EAS project, which writes `extra.eas.projectId` (and `owner`) into
`app.json`; commit that change. It also offers to generate the Android keystore: accept it, and EAS keeps it
for every later build. Keystores are never committed (`*.jks` is ignored by git).

**Where to download it.** When the build finishes, the command prints the build's page on expo.dev. That page
also appears under the project's **Builds** section at [expo.dev](https://expo.dev), and it has the
**Install** button and the `.apk` download link. A `preview` build can be installed on a phone by opening that
link or scanning its QR code. For a release, download the `production` APK and attach it to the GitHub Release.

To check the JavaScript bundle locally without EAS, run `npx expo export --platform android`.

### Deploying the web version

The site is live at <https://hexablock-web.onrender.com>. The same app is also published as a static site on
[Render](https://render.com/docs/static-sites), on its free plan. `render.yaml` describes it: Render builds
`develop` with `npx expo export -p web`, publishes `dist/`, and deploys again on every push to `develop`. The
file also sets `EXPO_PUBLIC_API_URL`, the rewrite of every route to `index.html` (`web.output` is `"single"`
in `app.json`), and the two headers SQLite needs (see [Local persistence](#local-persistence)).

To set it up the first time:

1. In the Render dashboard, create a Blueprint from this repository, on the branch `develop`.
2. In the API's service, set `CORS_ORIGINS` to the site's exact URL, with no final `/`. Without it the games open
   and save, but the browser blocks signing in, the ranking and the sync.

**Known limitation.** On web the session, with its JWT, is kept in the browser's `localStorage`, **not encrypted**:
any script on the page can read it. Android and iOS keep it encrypted. Sign out on a shared computer.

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

### Layer and class diagrams

The layer diagram (DIA-03) shows the four rings with the main components of the engine and of each variant in
their ring, the ports and adapters between them, and dependency arrows pointing to the centre:

![Clean Architecture layers](docs/diagrams/clean-architecture.svg)

The class diagram (DIA-02), with the generic types, how each variant instantiates them and the patterns, is
[`docs/diagrams/class-diagram.svg`](docs/diagrams/class-diagram.svg) (open it to see it at full size). Both are
drawn by Matias Leon; their editable sources are next to them in [`docs/diagrams/`](docs/diagrams/).

### Ports

`application/ports/` follows the ports-and-adapters split:

- `ports/in/` — **driving** (primary) ports: the interfaces the use cases expose to the outside. The UI calls
  them.
- `ports/out/` — **driven** (secondary) ports: the interfaces the use cases need from the outside, such as
  repositories, the level source, the API client and the clock. `infrastructure/` implements them.
- The random generator is the exception: the rules need it, so `IRandom` is declared in `domain/pieces/`.
  `infrastructure/system/` implements it and `main/` injects it into the variant factories.
- `IRandom` is pure (team decision, 2026-12-02): `at(seed, draw)` returns the same value in [0, 1) for the
  same seed and draw. A variant that draws at random keeps its seed and its draw count in its state, so undo and a
  restored state rewind the draws too: undoing a Hexa Merge move and repeating it spawns the same tile, so
  undo cannot be used to re-roll. `CounterBasedRandom` hashes (seed, draw) with a SplitMix-style step and the
  MurmurHash3 finalizer; tests use any fixed seed (MRG-08, TST-04).
- The seed of each new match comes from `ISeedSource` (`domain/pieces/seed-source.ts`, team decision 2026-12-03),
  injected into the factory of a variant that draws at random next to `IRandom`; `createMatch` takes no seed.
  `MathRandomSeedSource` (`infrastructure/system/`) takes an unsigned 32-bit seed from `Math.random`; only the
  seed comes from the platform, every draw of the match then comes from it.
  Tests give a fixed one.
- A seed from the start command (MRG-08): `npm start -- --seed 7` (`scripts/start.mjs`, also `npm run android`,
  `ios` and `web`) starts Expo with every match of Hexa Lines, Hexa Merge and Hexa Sort drawn from that seed, so
  the same moves give the same match again. The script hands the seed to the app as `EXPO_PUBLIC_MATCH_SEED`,
  the only way into the bundle, and `main/variant-factories.ts` then gives the factories a `FixedSeedSource`
  (`infrastructure/system/fixed-seed-source.ts`). Without `--seed`, as with `npx expo start`, each match gets a
  random seed.

Driven ports today: `IProgressRepository<TProgress>`, `IProgressGateway<TProgress>`, `ILevelRepository`,
`ILeaderboardGateway`, `IAuthGateway`, `IAuthSession`, `IPreferencesRepository`, `ISoundPlayer` and `ILogger`. Every I/O operation returns a `Promise`;
`ILogger` and `ISoundPlayer` are synchronous (a sound that fails is simply not heard). `IClock` is declared in the domain (`src/domain/engine/clock.ts`), because the
scoring policies measure a match's time with it; the logging aspect uses the same interface.

### Progress and sync

The domain holds a player's progress typed by the kind of game. `GameProgress`
(`src/domain/progress/game-progress.ts`) is `{ gameId }`, what every progress has; each game's progress shape
extends it with what its progress model keeps, so no game carries fields that only make sense for another
(team decision, 2026-12-03):

- `EndlessProgress<TStats>` (Hexa Lines, Hexa Merge): `{ gameId, best? }`, the stats of the best match,
  absent until the first one ends.
- `LevelProgress<TStats extends LevelRecord>` (Hexa Fit, Hexa Sort): `{ gameId, levels }`, the
  best result on each level played, sorted by level number. `LevelRecord` is `{ number, state }`; a
  level-based variant's stats extend it, so the stats of a match are the record of its level (the backend's
  progress JSON identifies levels by number too).

Both keep the variant's own stats (the same type its `IScoringPolicy` produces), so stars, score, moves or
time are whatever that variant measures. The stats implement `IComparable<TStats>`
(`src/domain/progress/comparable.ts`, `isBetterThan`), so each variant says what a better match is.

`IProgressModel<TProgress, TStats>` (Strategy) turns the final stats of a match into new progress
(`record`) and gives the empty progress in a game of a player who has never played it (`empty(gameId)`).
Two models cover the four
variants (team decision, 2026-12-03):

- `HighScoreProgressModel<TStats>` (`src/domain/progress/high-score-progress-model.ts`), for the endless
  variants: keeps the best match; a tie keeps the one that set the record first.
- `LevelProgressModel<TStats>` (`src/domain/progress/level-progress-model.ts`), for the level-based variants:
  one record per level, replaced only when the new result `isBetterThan` the kept one. Like the high score,
  the ranking lives in the variant's stats, so another ranking is a change to that variant's stats class,
  never to the model (OCP). The team's rule is that a completed result beats one that did not complete the
  level; each level-based variant's `isBetterThan` must apply it, or a completed level would go back to
  unlocked and relock the levels after it.

The repositories and the gateway are typed by `TProgress extends GameProgress` and read the game id from
the progress itself; the adapters translate each shape to the
backend's single progress JSON and rebuild the stats objects, since a stored JSON has no `isBetterThan`.
`LevelState` is a string enum (locked · unlocked · completed). A record's type only allows `Unlocked` or
`Completed`, because a level with a record has been played.

**Sync: the backend merges.** The device keeps its progress locally (`IProgressRepository`, SQLite), so the
game works without network. `SyncProgressUseCase` sends that progress to the backend (`IProgressGateway`,
`PUT /games/{gameId}/progress`); the backend merges it with what it has, with the conflict rule it alone
owns (every field takes the maximum, so progress never goes back), and returns the result, which replaces
the local progress. The rule is written once, in the backend, so the two sides cannot drift apart; a failed
request leaves the local progress untouched. Sync runs at two moments: right after signing in or registering,
for every game in `GAMES` (the account screen), and in the background after each finished match is stored on
the device, for that game only (`SyncAfterSaveDecorator`, see "AOP"). Without a session or a network, nothing
is sent and the match is saved as before.

**Known limitation** (accepted by the team, 2026-12-08): a background sync still in flight can overwrite on
the device the record of a match saved meanwhile, because its answer replaces the local progress. Saving that
match starts its own sync, which uploads the record; the backend keeps the best when it merges, and the next
sync brings it back to the device. A queue would avoid it, but would make the player wait on every save.

**Signing out empties the device.** The progress on the device belongs to no account: there is one per game, and
signing in syncs it. If it stayed after signing out, the next account to sign in would upload it, and the backend
would merge it into that account. So `SignOutUseCase` (`application/use-cases/sign-out.ts`) first runs one
`ResetProgressUseCase` per game, which saves the empty progress of the game's progress model
(`IProgressModel.empty(gameId)`), and only then clears the session. If a reset fails, the session stays open and
the player can try again; what is left on the device still belongs to that account, and its next sync gets back
from the backend whatever was already reset. Signing out does not sync first: every save has already started its
own sync in the background. `ResetProgressUseCase` is one generic class, built once per game in
`main/sign-out.ts` like `SaveProgressUseCase`, and `SignOutUseCase` receives the resets as plain
`IUseCase<void, void>`, so it never knows which games exist. `IProgressRepository` declares `save` as a property,
not a method, so the compiler checks its parameter strictly: pairing one game's factory with another game's
repository does not compile, here or in `main/save-progress.ts`.

**Known limitation** (accepted by the team, 2026-12-12): a match played without network whose sync never
reached the backend is lost when the player signs out.

The unlock rule is a Strategy in the domain, `ILevelUnlockPolicy.stateOf(progress, level)`
(`src/domain/progress/level-unlock-policy.ts`), not a use case. It only takes a `LevelProgress`, so it cannot be
asked of an endless game. The rule in use (team decision, FUN-02) is `PreviousLevelCompletedUnlock`: a played
level keeps its own state, level 1 is always unlocked, and level n unlocks once level n − 1 is completed.
`GetLevelsUseCase` receives the policy in its constructor and only asks it, so another rule (by stars, all
open) is a new class.

`GameId` (`src/domain/game-id.ts`) is a `string`. Which ids exist (`hexa-lines`, `hexa-fit`,
`hexa-sort`, `hexa-merge`) is decided by the variant modules registered in `main/`, so a fifth variant needs
no domain change. Trade-off: there is no compile-time exhaustiveness over the ids, so the registry catches an
unknown id at runtime.

`LevelDefinition` (`src/domain/levels/level-definition.ts`) is an interface with `id`, `gameId`, `number`
(from 1) and `difficulty: Difficulty`. Each variant's level type (`FitLevel`, `SortLevel`) extends it, and
its builder validates the level file.

### HTTP client

`src/infrastructure/api/` implements the driven ports that talk to UCAB-hexablock-api. It uses no HTTP library:

- `HttpClient` (`http-client.ts`) sends and receives JSON and adds `Authorization: Bearer <token>` when
  `IAuthSession` has a session. It takes `fetch` in its constructor, so tests pass `FakeFetch`
  (`tests/support/doubles/fake-fetch.ts`) and no test touches the network (TST-04). The base URL comes from
  `EXPO_PUBLIC_API_URL` (`api-config.ts`, see `.env.example`).
- Every response body is checked with zod against the API's DTOs (`api-schemas.ts`) before a gateway reads
  it. A request times out after 10 seconds (`AbortController`); the timeout can be set per client.
- Errors are typed. The ones the UI must react to are port errors in `application/ports/out` (team decision,
  2026-12-04): `NetworkError` (no network or a timeout), `SessionExpiredError` (401 `UNAUTHORIZED`; the client clears the
  stored session first, so the player signs in again),
  `InvalidAccountDataError` (400 `VALIDATION_ERROR` on registration, with the API's message),
  `AccountAlreadyExistsError` (409 `EMAIL_TAKEN` / `USERNAME_TAKEN`) and `InvalidCredentialsError`
  (401 `INVALID_CREDENTIALS`). The rest stay in the adapter: `ApiError` (any other `{ error: { code, message } }`)
  and `UnexpectedResponseError` (a body that is not JSON or breaks the contract).
- `HttpAuthGateway` (`IAuthGateway`), `HttpLeaderboardGateway` (`ILeaderboardGateway`,
  `GET /games/{gameId}/leaderboard?level=&limit=`), `HttpProgressGateway<TProgress>` (`IProgressGateway`,
  `PUT /games/{gameId}/progress`) and `HttpLevelSource` (`ILevelSource`, `GET /games/{gameId}/levels`, with a
  4-second timeout; see "Level files").

**Progress mappers (Strategy).** The API keeps one progress JSON for every game:
`{ highScore, records: [{ number, stars, bestScore, completed }] }`. `HttpProgressGateway<TProgress>` is
written once and receives an `IProgressMapper<TProgress>` (`progress/progress-mapper.ts`) that translates one
progress shape:

- `EndlessProgressMapper<TStats>`: the best match's score is `highScore`. No best sends 0, and a high score
  of 0 comes back as no best, since the API cannot tell them apart (accepted by the team).
- `LevelProgressMapper<TStats extends LevelRecord>`: one record per level. The bound is there because the
  mapper reads `number` and `state` itself (`completed` ↔ `LevelState.Completed`). It sends a high score
  of 0. The API merges stars and best score separately, so a record that comes back may join the stars of
  one match with the score of another (accepted by the team).

Each mapper takes a codec (`progress/stats-codecs.ts`) with the only part that is specific to a variant: how
to read its stats and how to build them back. `HighScoreCodec<TStats>` has `scoreOf` and `fromScore`.
`LevelStatsCodec<TStats>` has `starsOf`, `scoreOf` and `fromResult`. The four codecs are in
`infrastructure/api/variants/`: `linesHighScoreCodec` (a restored best has streak 0), `mergeHighScoreCodec`,
`fitLevelCodec` (stars and score travel) and `sortLevelCodec` (score only; Hexa Sort has no stars, so it sends 0).
**Hexa Fit after a sync** (team decision, 2026-12-08): the API keeps no moves or seconds, so the records a sync
brings back have both at 0, and since the merged progress replaces the local one, the device loses them too.
FUN-09 asks only for completed levels, stars and scores, which survive. A new variant only adds a codec. The gateway and the mappers do not change (OCP).

The contract with the backend (Pact, TST-12) is `tests/contract/api.pact.test.ts`: one interaction per call
the app makes, each made with the app's own gateway against Pact's mock of the backend. Running it writes
`pacts/hexablock-game-hexablock-api.json`, the file `UCAB-hexablock-api` is to verify (see "Testing").

### Use cases

Every use case lives in `src/application/use-cases/`, implements `IUseCase<TIn, TOut>` and serves the four
variants: none is written per game and none checks which game it runs (ARC-06). The ones that touch a match
take their type parameters from the variant factory or from the match they get, so the compiler keeps a
game's moves, stats and progress together without the use case knowing which game it is.

| Use case | Type parameters | Input → output | Uses |
|---|---|---|---|
| `StartGameUseCase` | `<TCell, TMove, TState, TStats, TProgress>`, from its `IGameVariantFactory` | `{ level? }` → `IMatch<TMove, TState, TStats>` | `factory.createMatch(bus, level)`; the level comes from `GetLevelsUseCase`, absent in the endless games |
| `ApplyMoveUseCase` | `<TMove, TState, TStats>`, from the match | `{ match, move }` → `Turn<TState>` or `undefined` | `match.submitMove(move)` |
| `UndoMoveUseCase`, `RedoMoveUseCase` | none | `{ match }` → nothing | `IUndoable.undo()` / `redo()` |
| `SaveProgressUseCase` | `<TCell, TMove, TState, TStats, TProgress>`, from its factory | `{ match }` → `TStats` | `match.finalStats()`, `factory.createProgressModel()`, `IProgressRepository<TProgress>` |
| `SyncProgressUseCase` | `<TProgress>` | `{ gameId }` → nothing | `IProgressRepository`, `IProgressGateway` |
| `ResetProgressUseCase` | `<TCell, TMove, TState, TStats, TProgress>`, from its factory | nothing → nothing | `factory.createProgressModel().empty(gameId)`, `IProgressRepository<TProgress>` |
| `SignOutUseCase` | none | nothing → nothing | each game's `ResetProgressUseCase` (as `IUseCase<void, void>`), then `IAuthSession.clear()` |
| `GetLevelsUseCase` | `<TStats, TLevel>` | `{ gameId }` → levels with their `LevelState` and the record of each one played | `ILevelRepository`, `IProgressRepository`, `ILevelUnlockPolicy` |
| `GetBestResultUseCase` | `<TCell, TMove, TState, TStats, TProgress>`, from its factory | `{ match }` → `TStats \| undefined` | `factory.createProgressModel().bestFor(progress, match.stats)`: the best match of the game, or the record of the level being played; the match screen shows its score |
| `GetLeaderboardUseCase` | none | `{ gameId, level?, limit }` → entries | `ILeaderboardGateway` |
| `LoginUseCase`, `RegisterUseCase` | none | credentials → `AuthSession` | `IAuthGateway`, `IAuthSession` |
| `GetPreferencesUseCase` | none | nothing → `Preferences` (the defaults when none are saved) | `IPreferencesRepository` |
| `SavePreferencesUseCase` | none | `Preferences` → nothing; mutes or unmutes the sound at once | `IPreferencesRepository`, `ISoundPlayer` |

- **The match screen's view model holds the match.** `StartGameUseCase` returns the `IMatch`, and
  `GameViewModel` passes it to the other match use cases. No use case keeps a match between calls.
- **`ApplyMoveUseCase` only delegates.** It exists so that an aspect wrapping it (logging, profiling) sees
  every move of the four games in one place (AOP-05).
- **Each one takes only what it uses (ISP).** `UndoMoveUseCase` and `RedoMoveUseCase` take an `IUndoable`
  and need no type parameters. `ApplyMoveUseCase` and `SaveProgressUseCase` take an `IPlayable`. The `IMatch`
  from `StartGameUseCase` is both. Undo and redo are two classes, not one with a direction flag.
- **Save once, show what was saved.** `SaveProgressUseCase` calls `finalStats()` once, records those stats
  in the local progress with the game's `IProgressModel` and returns them, so the victory or defeat screen
  shows exactly what was stored (FUN-07, FUN-09). A second `finalStats()` would measure a later time. It
  does not reach the backend; `SyncProgressUseCase` runs after it. The endless games always end in a defeat,
  so the match screen saves on defeat too.

## Generic engine

The engine lives in `src/domain/engine/` and knows no variant. Each variant brings its cell, move and state
types and plugs in its rules, scoring and factory. Undo is in `src/domain/engine/undo/`; where the pieces and
the randomness come from is in `src/domain/pieces/`, which the engine never imports: only the variants use it.

**Adding a fifth variant:** [`docs/EXTENSIBILITY.md`](docs/EXTENSIBILITY.md) lists, step by step with the real
classes, the files a new game creates and the ones it does not modify, with Hexa Fill as the example. The
diagram shows the engine in the centre, the four variants as extensions and the extension points a fifth one
implements:

![Extensibility diagram](docs/diagrams/extensibility.svg)

| Piece | File | Pattern / role |
|---|---|---|
| `IPlayable<TMove, TState, TStats>`, `GameEngine<TCell, TMove, TState, TStats>` | `playable.ts`, `game-engine.ts` | Playing a match: `submitMove` plays, `stats` are the stats so far and `finalStats()` the stats as the match ends. `GameEngine` implements it for every variant; state and stats change only through it. Before playing a move it asks the rules whether the match can continue; the rules then play the move or reject it. It keeps no undo history and knows no scoring |
| `IGameRules` | `game-rules.ts` | **Strategy**: what a move does (`playTurn` returns the new state and its events, or `undefined` when the move is not allowed, so validating and playing cannot disagree) and whether the match can continue (`canContinue`). The rules end the match: the move that ends it carries `GameWon` or `GameLost` among its events |
| `IScoringPolicy<TStats>` | `scoring-policy.ts` | **Strategy**: what a variant measures. `TStats` is its own shape (score, stars, moves, time); the policy creates it (`initialStats`), updates it after each accepted turn from the turn's events alone (`update`), closes it (`final`, for example with the elapsed time read from `IClock`), and says which stats stay after an undo or a redo (`afterRestore`): the ones saved with the state, or, in Hexa Fit, the current ones. It keeps nothing between calls |
| `IProgressModel`, `HighScoreProgressModel`, `LevelProgressModel` | `../progress/progress-model.ts`, `../progress/high-score-progress-model.ts`, `../progress/level-progress-model.ts` | **Strategy**: how a finished match becomes progress, a high score or the best result per level (ENG-06). Each factory returns its model from `createProgressModel`. `bestFor(progress, stats)` gives the result on record a match has to beat (the high score, or the record of its level), which `GetBestResultUseCase` reads for the match screen |
| `ILevelUnlockPolicy`, `PreviousLevelCompletedUnlock` | `../progress/level-unlock-policy.ts`, `../progress/previous-level-completed-unlock.ts` | **Strategy**: when a level is locked, unlocked or completed. `GetLevelsUseCase` is built with one |
| `UndoableMatch`, `IMatch`, `IUndoable` | `undo/undoable-match.ts`, `match.ts`, `undo/undoable.ts` | **Decorator**: wraps the engine and adds `undo`, `redo`, `canUndo` and `canRedo`. Every factory wraps its engine with the variant's undo limit (Hexa Fit: unlimited, Hexa Merge: one move, Hexa Lines and Hexa Sort: none), so the application plays one kind of match, `IMatch` (`IPlayable` + `IUndoable`). With a limit of 0 the history keeps nothing and `canUndo()`/`canRedo()` are always false. Hexa Merge also offers redo, beyond FUN-08, because redo really works there |
| `Snapshot`, `IRestorable`, `SnapshotHistory` | `undo/snapshot.ts`, `undo/snapshot-history.ts` | **Memento**: the engine is the originator (`IRestorable`: `snapshot()`, `canRestore()` and `restore()`, which does nothing once the match cannot continue); `UndoableMatch` takes a snapshot of its state and stats before and after each accepted move and keeps them in the history (caretaker), bounded by the undo limit, without looking inside. Undo restores the "before", redo the "after", so redo never replays a random draw. Whether an undone move still counts in the stats is the scoring policy's call (`afterRestore`). Undo and redo work only while the match can continue, not after it is won or lost |
| `GameEventBus`, `GameEvent`, `GameWon`, `GameLost` | `game-event-bus.ts`, `game-event.ts` | **Observer** over domain events. The engine publishes the events of each accepted turn in order, the end of the match included |
| `IGameEventVisitor`, `GameEvent.accept` | `game-event.ts`, each variant's `*-event-visitor.ts` | **Visitor** (double dispatch) over the same events, so nobody asks an event its class with `instanceof`. Whoever reacts to events (a scoring policy, a presenter, the view model, the sound listener) writes one handler per event it cares about and calls `event.accept(visitor)`; the event calls its own handler. Every handler is optional, so an event nobody names passes unnoticed. Each variant extends the interface with its own events (`ILinesEventVisitor`, `IFitEventVisitor`, `ISortEventVisitor`, `IMergeEventVisitor`): a fifth variant declares its own and changes none of these |
| `IGameVariantFactory`, `BaseVariantFactory.createMatch` | `variant-factory.ts` | **Abstract Factory** per variant, and the **Factory Method** that assembles the match. Its public face is `gameId`, `createMatch` and `createProgressModel`: rules, scoring, initial state and undo limit are protected, so a match cannot be assembled by hand. A variant that draws at random gets `IRandom` through its factory's constructor and keeps the seed and draw count in its state, so `createMatch` takes no generator |
| `GameState.copy()`, `HexBoard.copy()` | `game-state.ts`, `../hex/hex-board.ts` | **Prototype**: rules work on a copy, never on the state they receive |
| `IPieceSource<TPiece>`, `RandomPieceSource`, `FixedPieceSource` | `../pieces/piece-source.ts`, `../pieces/random-piece-source.ts`, `../pieces/fixed-piece-source.ts` | **Strategy**: where a variant's pieces come from (ENG-05), one abstraction for the four variants (team decision, 2026-12-02). `draw(cursor)` returns the piece and the next cursor, of the same kind, kept in the variant's state, or `undefined` when a fixed list runs out. `FixedPieceSource` gives a level's list in order (Hexa Fit, Hexa Sort levels) and needs only a `DrawCursor` (`{ draw }`); `RandomPieceSource` picks from a weighted catalogue with `IRandom` (Hexa Lines pieces, the Hexa Merge 2 or 4 tile) and needs a `SeededDrawCursor` (`{ seed, draw }`), so only the variants that draw at random carry a seed. A random Hexa Sort stack comes from its own source with the same interface, `RandomStackSource`. Where a new Hexa Merge tile lands is drawn by `TileDrop` with `IRandom`, not by a source |
| `IRandom` | `../pieces/random.ts` | Port for randomness, implemented by `CounterBasedRandom` in `infrastructure/system/` (see "Ports"). Tests use `tests/support/doubles/fake-random.ts`, which returns fixed values by draw |

A move returns the `Turn` it played (the new state and its events, which the screen can animate) or
`undefined` when it was rejected, because the move is not allowed or the match is over (team decision
2026-12-03, replacing `TurnResult`). The bus still delivers the same events to the listeners of every match.

**The score comes from the events** (team decision 2026-12-03). ENG-06 names `IScoringPolicy<TState>`; we drop
the state type on purpose: the rules put in each turn's events everything a score needs (the merges of Hexa
Merge, the lines of Hexa Lines), so the policy never compares two states to guess what happened, and the
section 16 of the statement leaves the names to the team.

**Data and behaviour.** The domain does not use DDD tactical patterns (aggregates, repositories of entities).
Numbers and strings are primitives (`turn`, and the undo limit, where `0` means none and `Infinity`
unlimited); closed sets are string enums (`LevelState`, `Difficulty`). Classes hold
behaviour: the engine, the decorator, `HexBoard`, `HexCoord`, `HexDirection`, the board shapes, `Piece`, the
piece sources, the progress models and the unlock policies. The domain exports no loose functions: behaviour
lives in a class, even one with a single method such as `LineSlider` (team decision, 2026-12-03). A variant's stats are a class of its own that
ranks itself (`IComparable`), so the behaviour lives with the data it reads (team decision, 2026-12-03); the
progress shapes (`GameProgress`, `EndlessProgress`, `LevelProgress`) stay interfaces. The domain trusts its
types:
untrusted data (storage, the API, level files) is validated where it enters, in the adapters, with zod.

**Bounded generics.**

- `TMove extends IMove`: the engine only accepts moves.
- `TState extends GameState<TCell>`: every state has a board and a turn count, and the rules can `copy()` it.
- `TState` is unbounded in `IMatch`, `UndoableMatch` and `Snapshot`: they only hold states, never use them.
- `TStats` is unbounded in the engine, the decorator and the use cases: they only hold and pass it; only
  the variant's scoring policy and progress model read it. Stats and progress are generic, rather than one
  type with optional fields or a union, so an endless game has no stars and a level-based game no
  high score, and nothing has to check which kind of game it is.
- `TStats extends IComparable<TStats>` in `HighScoreProgressModel` (team decision, 2026-12-03): the model
  only needs to ask whether a match beats the best one. The bound names its own type, so a variant's stats
  are compared with stats of the same variant.
- `TStats extends LevelRecord` in `LevelProgress` and `TStats extends LevelRecord & IComparable<TStats>` in
  `LevelProgressModel` (team decision, 2026-12-03): they need each result's level number and state, and the
  model also asks whether one result beats another; the rest of the stats is the variant's.
- `TProgress extends GameProgress` in `IProgressModel`, the variant factories, the progress repository and
  gateway and the use cases that save or sync progress (team decision, 2026-12-03): they only need the game
  id the progress belongs to; the rest of the shape is the game's.
- `TLevel extends LevelDefinition` in the variant factories, `StartGameUseCase`, `GetLevelsUseCase` and
  `ILevelRepository` (team decision, 2026-12-04), `LevelDefinition` by default: the application only needs a
  level's id, game, number and difficulty to list, order and unlock it, while each factory reads its own
  level (Hexa Sort's goals and colours) with no cast. The endless variants keep the default and get no level.
- `SnapshotHistory<TSnapshot>` is unbounded: it never looks inside a snapshot.
- `TCell` is unbounded: a cell can be a colour, a piece id, a stack or a number tile.
- `TCursor extends DrawCursor` in `IPieceSource` and `FixedPieceSource`, `TCursor extends SeededDrawCursor` in
  `RandomPieceSource` (team decision, 2026-12-02): a source only advances the draw count and must hand back
  a cursor of the kind it received, so the variant's state keeps its own cursor type. A variant without
  randomness (Hexa Fit) never carries a seed it would not use; a random source cannot be given a cursor
  without one.
- `T extends IMergeable<T>` in `LineSlider<T>` (ENG-07, team decision 2026-12-02), both in
  `src/domain/variants/hexa-merge/` because only Hexa Merge slides today. `LineSlider.slide` slides one line
  towards its start and merges colliding cells, each at most once per slide (`2 2 2 2 → 4 4`,
  `2 2 2 → 4 2`); it returns the new line, the cells the merges produced (the score, MRG-07) and whether
  anything changed (a slide that changes nothing is not a move, MRG-06). It needs only to ask two cells
  whether they merge and what they become, so it runs on any cell with that capability. The bound names its own type (`IMergeable<T>`) so `mergeWith` returns a `T` that can merge
  again on a later slide. Hexa Merge's cell is therefore a `NumberTile` class holding its value rather
  than a bare `number`, which cannot implement an interface. The test proves the genericity with a fake cell.
- `TPiece` is unbounded in the piece sources: they only hand pieces out, never use them.

**A match changes in one place.** The application starts a match with `factory.createMatch(bus, level?)`, which returns the `IMatch` to play and undo with. It is always the decorator, so no move can skip the undo history, and the application never asks which variant it plays. The match screen shows the undo and redo buttons only while `canUndo()` or `canRedo()` is true, so they never appear in Hexa Lines and Hexa Sort, nor in Hexa Fit before the first move. `tests/architecture/single-entry-point.test.ts` fails if code outside `src/domain/engine/` builds a `GameEngine` or an `UndoableMatch`, or imports `game-engine`, `snapshot` or `snapshot-history`, since TypeScript has no package-private members.

**ISP, a deliberate trade-off.** `IPlayable` (`playable.ts`) and `IUndoable` (`undo/undoable.ts`) stay separate,
and the engine implements only `IPlayable`. But `IMatch` (`match.ts`), what the application plays, joins
both, so every match has the undo methods, even in Hexa Lines and Hexa Sort, whose limit is 0. That bends
ISP on purpose: the application never has to check whether a game can undo, so there is no variant check
outside the factories and the engine stays one generic engine. Undo is a capability whose size is
configured, not a feature some matches lack; the cost is two methods that always answer false there.
`snapshot()` and `restore()` are on every engine, but they work the same in all variants and only the
decorator depends on `IRestorable`.

**Testing with the engine.** `tests/support/doubles/fake-variant.ts` is a complete fake variant (rules, scoring,
progress model and `FakeVariantFactory`) with a one-cell board and a running total. The engine is tested
with it (`tests/unit/domain/engine.test.ts`, through `EngineTestAPI`), which proves it depends on no
concrete variant, and the use cases can use it too.

### Hexagonal board

The board, written once for the four variants, lives in `src/domain/hex/` and uses axial coordinates
`(q, r)` (Red Blob Games, "Hexagonal Grids", https://www.redblobgames.com/grids/hexagons/).

| Piece | File | Role |
|---|---|---|
| `HexCoord` | `hex-coord.ts` | A cell: `neighbor(direction)`, `neighbors()`, `distanceTo`, and `rotate60(steps)` around the origin, counterclockwise for positive steps (FIT-03) |
| `HexDirection` | `hex-direction.ts` | The 6 directions (`ALL`, counterclockwise from East) and one per axis (`AXES`). Names assume pointy-top cells; the domain only uses the steps. A slide in Hexa Merge is one of them |
| `IBoardShape`, `HexagonShape`, `FigureShape` | `board-shape.ts`, `hexagon-shape.ts`, `figure-shape.ts` | **Strategy**: which cells a board has. A hexagon of a radius (Hexa Lines 4, Hexa Sort and Hexa Merge 2) or a level's figure (Hexa Fit). A new board size is a new radius, not a change to the board (ENG-09) |
| `Piece` | `piece.ts` | A polyhex: its cells relative to an anchor, immutable and kept in a canonical form, so `equals` compares shapes wherever they were drawn. `rotate60(steps)` turns it (FIT-03), `orientations()` lists the distinct ways it can face (Hexa Lines, where the player cannot rotate, offers each one as a piece) and `placedAt(origin)` gives the board cells it covers. What a piece carries besides its shape (a Hexa Lines colour, a Hexa Fit id) belongs to the variant |
| `HexBoard.neighbors`, `HexBoard.linesAlong` | `hex-board.ts` | Walk the board without exposing how it is stored. `neighbors(c)` gives the adjacent cells on the board (the Hexa Sort cascade); `linesAlong(direction)` gives every run of cells along a direction, ordered in it, so the lines on the 3 axes are `HexDirection.AXES` (Hexa Lines) and a slide walks the lines of its direction (Hexa Merge) |
| `HexBoard.contains` | `hex-board.ts` | Whether a cell belongs to the shape. `isEmpty` is also true outside it, so a piece that may stick out of the board (Hexa Lines) asks both |

### Hexa Lines

`src/domain/variants/hexa-lines/`, LIN-01…08. Team decisions (2026-12-04):

- **Catalogue**: 8 shapes of 1 to 5 cells (single, domino, straight 3, triangle, bent 3, straight 4, rhombus,
  straight 5), one colour each. The player cannot rotate (LIN-03), so each orientation is its own piece: 24
  pieces. A shape's weight is its chance, split evenly among its orientations; small shapes weigh more.
- **Tray**: 3 independent draws from the catalogue (`RandomPieceSource`), with no check that a piece fits;
  a tray where nothing fits ends the match (LIN-07).
- **Score**: one point per cell placed, plus `10 × L × L × streak × streakMultiplier` when a move clears `L`
  lines; the streak counts the clearing moves in a row, this one included, and a move that clears nothing
  resets it. `streakMultiplier` is configurable and 1 by default. Two lines on the third clearing move in a
  row: `10 × 2 × 2 × 3 × 1 = 120`. The best match is the higher score.

| Piece | File | Role |
|---|---|---|
| `Color` | `color.ts` | The cell: the colour of the piece that filled it. The UI decides how it looks |
| `TrayPiece` | `tray-piece.ts` | A piece on offer: a `Piece` in a fixed orientation plus its colour. The state holds them in a `Tray<TrayPiece>` |
| `Tray<TPiece>`, `TraySlot<TPiece>` | `tray.ts`, `tray-slot.ts` | The pieces on offer. It lives here because only Hexa Lines uses it (team decision 2026-12-10, replacing that of 2026-12-05, which kept it in the engine). A used slot keeps its place, so the others do not move; `slots()` gives every slot with `isUsed`, so the screen reads the tray size from the tray, not from the config. `use(slot)` puts a piece on the board. It has no way to take a piece back, because nothing needs it (ISP). `TPiece` is unbounded: the tray only holds pieces |
| `TrayDealer` | `tray-dealer.ts` | Deals a full tray with `traySize` draws in a row from the piece source, from the `SeededDrawCursor` in the state |
| `PlacePieceMove` | `place-piece-move.ts` | The move: a tray slot and the cell its anchor goes on |
| `LinesState` | `lines-state.ts` | The board, the tray and the cursor of the next tray |
| `LinesRules` | `lines-rules.ts` | **Strategy** (`IGameRules`): places the piece where all its cells are on the board and empty, clears every full line of the 3 axes (all found before any is emptied, so crossing lines all count), deals a new tray when the last piece is used and ends the match with `GameLost` when no piece on offer fits. There is no victory |
| `PiecePlaced`, `LinesCleared` | `piece-placed.ts`, `lines-cleared.ts` | Domain events: the cells a move covered and their colour, and the lines it cleared with every cell they emptied, which the match screen animates |
| `LinesScoring`, `LinesStats` | `lines-scoring.ts`, `lines-stats.ts` | **Strategy** (`IScoringPolicy`): the score above (LIN-08), from the events alone. `LinesStats` holds the score and the streak and implements `IComparable` by score, so `HighScoreProgressModel` keeps the best match |
| `LinesConfig`, `DEFAULT_LINES_CONFIG` | `lines-config.ts` | The radius, tray size, line bonus, streak multiplier and catalogue (shapes as `[q, r]` cells), with the team's values as the default. A new piece shape or another bonus is a config change (ENG-09) |
| `HEXA_LINES` | `hexa-lines-id.ts` | The game id, written once: the factory's `gameId` and the home list read it |
| `HexaLinesFactory` | `hexa-lines-factory.ts` | **Abstract Factory**: turns the catalogue into one weighted piece per orientation and builds the match from its `LinesConfig`, `undoLimit = 0`, receives `IRandom` and `ISeedSource` |

### Hexa Merge

`src/domain/variants/hexa-merge/`, MRG-01…09. Team decisions (2026-12-03): the target tile is **2048**, a new
tile is a **2 with 75 %** chance and a **4 with 25 %**, and the best match is the one with the **higher score**
(a tie keeps the earlier record). A match starts with two tiles.

| Piece | File | Role |
|---|---|---|
| `NumberTile` | `number-tile.ts` | The cell: a power of 2. Implements `IMergeable` (two equal tiles become their double) and knows whether it `reaches` the target |
| `SlideMove` | `slide-move.ts` | The move: one of the 6 `HexDirection`s |
| `MergeState` | `merge-state.ts` | The board plus the `SeededDrawCursor` of the new tiles, so undo rewinds the draws |
| `TileDrop` | `tile-drop.ts` | Drops a new tile on a random empty cell: two draws in a row from `RandomPieceSource`s, the value from the config's catalogue and the cell from the empty ones, all equally likely. It never reads the cursor itself. Used for the starting tiles and after each slide |
| `MergeRules` | `merge-rules.ts` | **Strategy** (`IGameRules`): slides every line of the direction with `LineSlider`, drops a tile, ends the match with `GameWon` at the target or `GameLost` when no slide changes the board. A slide that changes nothing is rejected |
| `TilesSlid`, `TilesMerged` | `tiles-slid.ts`, `tiles-merged.ts` | Domain events: every accepted slide (its direction, and the cell each tile left and reached, which the match screen animates), and the values the merges of one slide produced |
| `MergeScoring`, `MergeStats` | `merge-scoring.ts`, `merge-stats.ts` | **Strategy** (`IScoringPolicy`): the score is the sum of the `TilesMerged` values (MRG-07). `MergeStats` implements `IComparable`, so `HighScoreProgressModel` keeps the best match |
| `MergeConfig`, `DEFAULT_MERGE_CONFIG` | `merge-config.ts` | The radius, starting tiles, target and new-tile chances, with the team's values as the default. Another size or target is a new config, not a code change (ENG-09). It is plain data, not a generic of the factory: only the concrete factory reads it |
| `HEXA_MERGE` | `hexa-merge-id.ts` | The game id, written once: the factory's `gameId` and the home list (`src/main/games.ts`) read it |
| `HexaMergeFactory` | `hexa-merge-factory.ts` | **Abstract Factory**: builds the match from its `MergeConfig`, `undoLimit = 1` (MRG-09), receives `IRandom` and `ISeedSource` |

### Hexa Sort

`src/domain/variants/hexa-sort/`, SRT-01…06; its 10 levels (SRT-07) are in "Level files" below.
Team decisions (2026-12-04):

- **Offer**: one stack at a time (SRT-02 says "the stack"); placing it draws the next one.
- **Stacks**: 2 to 6 tokens in 1 to 3 runs of the level's colours, never the same colour in two runs in a
  row, drawn with `IRandom` from the seed and draw count in the state. No run of a new stack reaches the
  clearing run: only a transfer clears, so a full run there would never leave. Any height works: a stack too
  tall for the runs drawn gets the runs it needs, and only a shape that cannot fit its tallest stack under
  the clearing run with the runs allowed (one, with a one-colour palette) is rejected.
- **Transfer**: only the top run counts. Two adjacent stacks with the same top colour pass the top run to
  the one whose top run is longer; on a tie it goes to the neighbour of the stack being looked at. Both are
  looked at again, in cascade, until nothing moves. When a top run reaches 10, only that run is removed: the
  tokens below stay, and the colour they uncover cascades too.
- **Score**: 1 point per token transferred and 10 per token cleared (a stack of 10 is worth 100). The record
  of a level is the completed result first, then the higher score.
- **Level**: a `SortLevel` gives the goals to win and the colours; how they grow from level to level is in
  "Level files" below.

| Piece | File | Role |
|---|---|---|
| `ColorStack` | `color-stack.ts` | The cell: tokens bottom to top, immutable. Knows its `top`, its `topRun` and moves its top run onto another stack |
| `RandomStackSource` | `random-stack-source.ts` | **Strategy** (`IPieceSource`): draws a new stack of the level's colours as described above, every run shorter than `clearAt` |
| `TransferCascade` | `transfer-cascade.ts` | The resolution rule: runs the transfers from the cell just played and clears every top run of 10, leaving the tokens below in play. It ends because every transfer joins two runs into one and every clear removes one |
| `PlaceStackMove`, `SortState` | `place-stack-move.ts`, `sort-state.ts` | The move (an empty cell) and the state: board, offered stack, cursor of the next one and goals met |
| `SortRules` | `sort-rules.ts` | **Strategy** (`IGameRules`): places, runs the cascade, draws the next stack; `GameWon` at the level's goals, `GameLost` when the board is full |
| `StackPlaced`, `TokensTransferred`, `StackCleared` | `stack-placed.ts`, `tokens-transferred.ts`, `stack-cleared.ts` | Domain events: the cell every move filled, then one per transfer of its cascade (the cells it went from and to, and its tokens) and one per run it cleared (its cell and tokens; one goal each), in the order they happened, which the match screen animates step by step |
| `SortScoring`, `SortStats` | `sort-scoring.ts`, `sort-stats.ts` | **Strategy** (`IScoringPolicy`): the score above from the events; winning marks the level `Completed`. `SortStats` is the level's record (`LevelRecord`) and ranks itself (`IComparable`), so `LevelProgressModel` keeps the best |
| `SortLevel` | `sort-level.ts` | The level: `LevelDefinition` plus `goals` and `colors`. The factory receives it typed through `TLevel` |
| `SortConfig`, `DEFAULT_SORT_CONFIG` | `sort-config.ts` | What every level shares: radius 2, clear at 10, stack sizes and points. A change there is a new config (ENG-09) |
| `HEXA_SORT` | `hexa-sort-id.ts` | The game id, written once: the factory's `gameId` and the home list read it |
| `HexaSortFactory` | `hexa-sort-factory.ts` | **Abstract Factory**: builds the match from a `SortLevel` and its `SortConfig`, `undoLimit = 0`, receives `IRandom` and `ISeedSource`; refuses to start without a level |

### Hexa Fit

`src/domain/variants/hexa-fit/`, FIT-01…06; its 15 levels (FIT-07) are in "Level files" below. Team decisions
(2026-12-05):

- **Moves**: place, remove and rotate a piece (§1.5). Only a piece on offer turns, 60° at a time, and turning
  counts as a move; a placed piece is removed, turned and placed again.
- **Pieces on offer**: the board alone says which pieces are placed; every other piece of the level is on
  offer. There is no tray to keep in step with the board, and no `release` on Hexa Lines' `Tray` (ISP).
- **Stars**: completing the level is 1 star, plus 1 within the level's `parMoves` and 1 within its
  `parSeconds`.
- **Score**: the only criterion of the record and of the leaderboard. `1000 × stars + 500 × max(0, 1 −
  moves / (2 × parMoves)) + 499 × max(0, 1 − seconds / (2 × parSeconds))`, rounded; the two bonuses add up to
  less than 1000, so more stars always score more. A level not completed scores 0, so a completed result always
  beats one that is not.

| Piece | File | Role |
|---|---|---|
| `PieceId`, `FitPiece` | `fit-piece.ts` | The cell is the id of the piece on it. A `FitPiece` is a level's piece: its id and its `Piece`, turned the way the player left it |
| `IFitMove`, `PlaceFitPieceMove`, `RemoveFitPieceMove`, `RotateFitPieceMove` | `fit-move.ts`, `place-fit-piece-move.ts`, `remove-fit-piece-move.ts`, `rotate-fit-piece-move.ts` | **Command**-like moves: each plays itself on the state (`playOn`) and names its own event (`event()`), so the rules never ask which kind of move they got (no `instanceof`) |
| `FitState` | `fit-state.ts` | The figure as the board and every piece of the level. `offered()`, `isCovered`, and `place`, `remove` and `rotate`, each returning the next state or `undefined` when not allowed |
| `FitRules` | `fit-rules.ts` | **Strategy** (`IGameRules`): plays the move, publishes its event, and announces `GameWon` once the figure is covered (FIT-04). There is no defeat (FIT-05) |
| `FitPiecePlaced`, `FitPieceRemoved`, `FitPieceRotated` | `fit-piece-placed.ts`, `fit-piece-removed.ts`, `fit-piece-rotated.ts` | Domain events: the piece each move placed, took off or turned |
| `FitScoring`, `FitStats`, `FitPar` | `fit-scoring.ts`, `fit-stats.ts` | **Strategy** (`IScoringPolicy`): every accepted turn is a move, and an undone one still counts (team decision 2026-12-10); the time comes from `IClock`, read once when the match's scoring is made and again on the win. `FitStats` is the level's record and ranks by score alone |
| `FitLevel` | `fit-level.ts` | The level: `LevelDefinition` plus the figure, the pieces with their ids, `parMoves` and `parSeconds`, as plain data. The factory receives it typed through `TLevel` |
| `HEXA_FIT` | `hexa-fit-id.ts` | The game id, written once: the factory's `gameId` and the home list read it |
| `HexaFitFactory` | `hexa-fit-factory.ts` | **Abstract Factory**: builds the match from a `FitLevel`, `undoLimit = Infinity` (FIT-05, FUN-08), receives `IClock`; refuses to start without a level |

### Level files

The levels of Hexa Fit and Hexa Sort are loaded from configuration files, not written in code (FUN-05, FIT-07,
SRT-07).

**From the API, with the bundled files as fallback (SPEC §10; API-04 and API-05 of UCAB-hexablock-api).** The app
reads the levels from `GET /games/{gameId}/levels`, so a level can be added without updating the app. The API
sends one generic schema, `{ id, gameId, number, difficulty, data }`, with the section of each game in `data`.
`HttpLevelSource` turns each level into the document a bundled file holds, `{ ...data, id, number, difficulty }`
(the common fields win), so the same decoders read both sources. Team decisions (2026-12-08):

- **Fallback (Decorator)**: `FallbackLevelSource` gives the files bundled in `assets/levels/` when the API fails
  (no network, a 5xx, a body off the contract), does not answer within 4 seconds, or has no levels for the game.
  Without `EXPO_PUBLIC_API_URL` the app reads only the bundled files. The games always open offline.
- **A level the decoder rejects does not fall back**: the decorator sees documents, not levels. A downloaded
  level that breaks a rule rejects the whole list, as a broken bundled file does, and the level screen shows its
  error.
- **Cache (Decorator)**: `CachedLevelSource` downloads each game's levels once per session, so the level screen
  and the match it opens make one request. It keeps only downloads: a game opened offline tries the API again
  next time.
- **Timeout**: 4 seconds for the levels (`LEVELS_TIMEOUT_MS`), against 10 for the other requests, so a network
  that does not answer delays the level screen by 4 seconds at most.

The composition is `levelSource()` in `src/main/level-source.ts`:
`FallbackLevelSource(CachedLevelSource(HttpLevelSource), BUNDLED_LEVELS)`, used by `src/main/level-catalog.ts`.
`tests/integration/levels-from-the-backend.test.ts` runs it with `FakeFetch` and the real decoders.

Team decisions (2026-12-05):

- **Format**: JSON, one file per level, in `assets/levels/hexa-fit/` (15) and `assets/levels/hexa-sort/` (10).
  Changing the format must not change the code that uses the levels (OCP): the format lives only in an
  `ILevelSource`.
- **Hexa Fit difficulty**: the figure grows from 4 to 28 cells and the pieces from 2 to 8; from level 6 some
  pieces come turned and must be rotated, on levels 11–15 all of them. Easy 1–5, medium 6–10, hard 11–15.
  `parMoves` is the pieces plus the turns one solution needs; `parSeconds` grows with the pieces and the
  difficulty.
- **Hexa Sort difficulty**: from 2 to 6 colours and from 2 to 10 goals. Easy 1–3, medium 4–7, hard 8–10.

Reading a file goes through three steps, each replaceable on its own:

| Piece | File | Role |
|---|---|---|
| `ILevelSource`, `BundledLevelSource` | `infrastructure/levels/level-source.ts`, `bundled-level-source.ts`, `bundled-levels.ts` | Where the documents come from, already read from their format; asynchronous, so a source may use the network. `bundled-levels.ts` imports the JSON files, which Metro parses when it bundles the app; a new bundled level is its file plus one import line. YAML would be another `ILevelSource` |
| `HttpLevelSource` | `infrastructure/api/http-level-source.ts` | An `ILevelSource` over `HttpClient`: `GET /games/{gameId}/levels`, checked with `levelsSchema`, each level as a level file's document |
| `FallbackLevelSource`, `CachedLevelSource` | `infrastructure/levels/fallback-level-source.ts`, `cached-level-source.ts` | **Decorator**: same interface as the source they wrap. One gives the fallback's documents when the primary fails or is empty; the other keeps each game's documents in memory for the session |
| `ILevelDecoder`, `ZodLevelDecoder`, `FitLevelDecoder`, `SortLevelDecoder` | `level-decoder.ts`, `fit-level-decoder.ts`, `sort-level-decoder.ts` | **Template Method**: the variant's zod schema checks the document's shape where it enters, then the variant's Builder checks the level. A bad file throws `InvalidLevelError` naming the level and the rule |
| `ConfiguredLevelRepository<TLevel>` | `configured-level-repository.ts` | Implements the `ILevelRepository<TLevel>` port for one game: decodes every document, sorts by number, and rejects the list if a file is bad or two share a number |
| `LevelBuilder`, `FitLevelBuilder`, `SortLevelBuilder`, `InvalidLevelError` | `domain/levels/level-builder.ts`, `hexa-fit/fit-level-builder.ts`, `hexa-sort/sort-level-builder.ts`, `domain/levels/invalid-level-error.ts` | **Builder** in the domain: a level is assembled step by step and `build()` checks its invariants. Fit: the figure and each piece are one connected group of distinct cells, the piece ids are distinct, the pieces' area equals the figure's (FIT-01), and the par allows one move per piece and some time. Sort: 1 goal or more and a palette with no repeated colour |

`tests/integration/bundled-levels.test.ts` loads every bundled file through the level repository and the same
decoders and checks that there are at least 15 and 10 levels, numbered from 1 without gaps, growing in size as
the number grows, that a match starts on each one, and that every Hexa Fit level can be solved
(`tests/support/doubles/fit-solver.ts`, an exact-cover search over every orientation of the pieces).

## Design Patterns

The patterns implemented, gathered from the tables above. Strategy and Abstract Factory are the mandatory ones
(PAT-02): they hold up the variability of the engine.

| Pattern | Category | Where | What it is for |
| --- | --- | --- | --- |
| Abstract Factory | Creational (GoF) | [`IGameVariantFactory`, `BaseVariantFactory`](src/domain/engine/variant-factory.ts); one per variant, such as [`HexaLinesFactory`](src/domain/variants/hexa-lines/hexa-lines-factory.ts) | Each variant's factory builds its coherent family: rules, scoring, initial state, undo limit and progress model. The application starts every game the same way |
| Factory Method | Creational (GoF) | [`BaseVariantFactory.createMatch`](src/domain/engine/variant-factory.ts) | Assembles the match (engine wrapped in the undo decorator) from the parts the subclass creates; the parts are protected, so a match cannot be built by hand |
| Builder | Creational (GoF) | [`LevelBuilder`](src/domain/levels/level-builder.ts), [`FitLevelBuilder`](src/domain/variants/hexa-fit/fit-level-builder.ts), [`SortLevelBuilder`](src/domain/variants/hexa-sort/sort-level-builder.ts) | Builds a level from its configuration file step by step; `build()` checks its invariants, so a bad level never reaches a factory |
| Prototype | Creational (GoF) | [`GameState.copy()`](src/domain/engine/game-state.ts), [`HexBoard.copy()`](src/domain/hex/hex-board.ts) | The rules work on a copy of the state, never on the one they receive |
| Decorator | Structural (GoF) | [`UndoableMatch`](src/domain/engine/undo/undoable-match.ts); the aspects over [`UseCaseDecorator`](src/application/aspects/use-case-decorator.ts); [`FallbackLevelSource`](src/infrastructure/levels/fallback-level-source.ts), [`CachedLevelSource`](src/infrastructure/levels/cached-level-source.ts) | Adds undo and redo to the engine, logging, authorization and sync to the use cases (see [AOP](#aop)), and a fallback and a cache to the level source, each behind the same interface it wraps |
| Adapter | Structural (GoF) | [`ExpoSoundPlayer`](src/infrastructure/audio/expo-sound-player.ts), [`SqliteProgressRepository`](src/infrastructure/persistence/sqlite-progress-repository.ts), [`SecureStoreAuthSession`](src/infrastructure/persistence/secure-store-auth-session.ts), [`HttpClient`](src/infrastructure/api/http-client.ts) | Expose expo-audio, Drizzle over expo-sqlite, expo-secure-store and `fetch` through the ports of the application, so no use case sees a library |
| Strategy | Behavioural (GoF) | [`IGameRules`](src/domain/engine/game-rules.ts), [`IScoringPolicy`](src/domain/engine/scoring-policy.ts), [`IProgressModel`](src/domain/progress/progress-model.ts), [`ILevelUnlockPolicy`](src/domain/progress/level-unlock-policy.ts), [`IPieceSource`](src/domain/pieces/piece-source.ts), [`IBoardShape`](src/domain/hex/board-shape.ts), [`IProgressMapper`](src/infrastructure/api/progress/progress-mapper.ts), [`IStatePresenter`](src/presentation/viewmodel/state-presenter.ts), [`IGestureMapper`](src/presentation/viewmodel/gesture-mapper.ts) | The central pattern of the engine: what a move does, how a match scores, how progress is kept, when a level unlocks, where pieces come from, the board's shape, how progress travels to the API and how a game is shown and played are each swapped per variant without touching the engine |
| Observer | Behavioural (GoF) | [`GameEventBus`](src/domain/engine/game-event-bus.ts), [`SoundEffectListener`](src/application/listeners/sound-effect-listener.ts) | The engine publishes each turn's domain events; listeners such as the sound effects react without the variants knowing about them |
| Visitor | Behavioural (GoF) | Events: [`IGameEventVisitor`, `GameEvent.accept`](src/domain/engine/game-event.ts), one visitor per variant such as [`IMergeEventVisitor`](src/domain/variants/hexa-merge/merge-event-visitor.ts), used by [`MergeScoring`](src/domain/variants/hexa-merge/merge-scoring.ts) and [`SoundEffectListener`](src/application/listeners/sound-effect-listener.ts) (its table, `AppEventVisitor`, in [`sound-table.ts`](src/main/sound-table.ts)). Gestures: [`IGestureVisitor`, `Gesture.accept`](src/presentation/viewmodel/gesture.ts), used by each gesture mapper such as [`MergeGestureMapper`](src/presentation/variants/hexa-merge/merge-gesture-mapper.ts) | Double dispatch instead of `instanceof`: each event or gesture calls the handler named after it, and every handler is optional, so the scoring, the presenter, the sounds or a gesture mapper write only the handlers they need, and a new variant's events never reach another variant's visitor |
| Memento | Behavioural (GoF) | [`Snapshot`, `IRestorable`](src/domain/engine/undo/snapshot.ts), [`SnapshotHistory`](src/domain/engine/undo/snapshot-history.ts) | Undo and redo: the engine saves and restores its state and stats, and the history keeps the snapshots without looking inside |
| Command (simplified) | Behavioural (GoF) | [`IFitMove`](src/domain/variants/hexa-fit/fit-move.ts) and its three moves | Each Hexa Fit move plays itself on the state and names its own event, so the rules never ask which kind of move they got. Undo is not done with commands: it is the Memento above |
| Template Method | Behavioural (GoF) | [`ZodLevelDecoder`](src/infrastructure/levels/level-decoder.ts) | The fixed steps of reading a level file (check its shape with the variant's zod schema, then build it with the variant's builder), with the two variant-specific steps left to subclasses |
| Composition root | Architectural (not GoF) | [`src/main/`](src/main), for example [`VARIANTS`](src/main/variant-registry.ts) | The one place that chooses the concrete classes and wires each game's factory, use cases, aspects, presenter and gesture mapper. Everything else receives its dependencies through the constructor |

## SOLID Principles

### Single Responsibility (SRP)

`GameEngine` plays a match and nothing else: it keeps no undo history. Undo and redo are the only reason
[`UndoableMatch`](src/domain/engine/undo/undoable-match.ts) exists, so a change to how undo works never touches
the engine, and a change to how a move is played never touches undo:

```ts
submitMove(move: TMove): Turn<TState> | undefined {
  const before = this.inner.snapshot();
  const turn = this.inner.submitMove(move);
  if (turn) this.history.record(before, this.inner.snapshot());
  return turn;
}
```

### Open/Closed (OCP)

The playable games are a map in [`src/main/variant-registry.ts`](src/main/variant-registry.ts). A new game is a
new builder and one more entry; the engine, the use cases and the match screen are closed to the change
([`docs/EXTENSIBILITY.md`](docs/EXTENSIBILITY.md)):

```ts
/** A new playable game is one entry here. */
export const VARIANTS = new VariantRegistry(
  new Map([
    [HEXA_LINES, buildHexaLines],
    [HEXA_SORT, buildHexaSort],
    [HEXA_FIT, buildHexaFit],
    [HEXA_MERGE, buildHexaMerge],
  ]),
);
```

### Liskov Substitution (LSP)

`HttpLevelSource`, `CachedLevelSource`, `FallbackLevelSource` and `BundledLevelSource` all implement
`ILevelSource`, and each can stand where another is expected. [`src/main/level-source.ts`](src/main/level-source.ts)
nests them, and `ConfiguredLevelRepository` reads levels the same way whichever it receives:

```ts
export function levelSource(bundled: ILevelSource, api?: LevelApi): ILevelSource {
  if (!api) return bundled;
  // …
  return new FallbackLevelSource(new CachedLevelSource(new HttpLevelSource(http)), bundled);
}
```

### Interface Segregation (ISP)

A match is `IPlayable` plus `IUndoable`, but each use case asks only for the part it uses.
[`UndoMoveUseCase`](src/application/use-cases/undo-move.ts) needs only `undo()`, so it takes an `IUndoable` and
no variant types:

```ts
export interface UndoMoveInput {
  /** Only the undo side of the match is needed, so no variant types are. */
  readonly match: IUndoable;
}
```

The deliberate exception, `IMatch` joining both for every game, is explained in "Generic engine".

### Dependency Inversion (DIP)

[`SaveProgressUseCase`](src/application/use-cases/save-progress.ts) depends on two abstractions, the variant's
factory and the `IProgressRepository` port, never on SQLite or a concrete game:

```ts
constructor(
  private readonly factory: IGameVariantFactory<TCell, TMove, TState, TStats, TProgress>,
  private readonly repository: IProgressRepository<TProgress>,
) {}
```

The composition root chooses the concrete ones ([`src/main/save-progress.ts`](src/main/save-progress.ts)), and
tests pass an in-memory repository and the fake variant:

```ts
new SaveProgressUseCase(MERGE_FACTORY, MERGE_PROGRESS)
```

## Visual theme and base components

The look of the app is in one place, `presentation/theme/`, and no file of it knows a game:

| File | What it holds |
|---|---|
| `colors.ts` | `COLORS`: the brand, the texts, the background and the empty cells |
| `game-tones.ts` | `GameTones` (`main`, `light`, `dark`) and `TONES`, named by colour. `GAMES` (`main/games.ts`) gives each game its tones through `GameOption.tones`, so the colour of a game is data and a fifth game needs no conditional |
| `token-colors.ts` | `tokenColor(id)`, how the 8 colour ids of the domain (`color1` to `color8`) look on screen: the only place that knows which colour each one is; `TOKEN_PALETTE`, the same colours in order (Hexa Fit); `VALUE_SCALE`, one hue per step of a value that grows (Hexa Merge) |
| `fonts.ts` | `FONT_FILES`, what `useFonts` loads, and `FONTS`: Fredoka for titles, buttons and numbers, Nunito for the rest. Each weight is a family, so styles set no `fontWeight` |
| `metrics.ts` | `SPACING`, `RADIUS` and `MAX_CONTENT_WIDTH` |

The base components are in `presentation/components/`: `AppButton` (`primary`, `secondary`, `quiet`), `Card`, `Icon`
and `IconButton` (icons drawn with react-native-svg) and `Screen` (safe area, background, optional scroll,
content centred at 480 px at most). They get their texts already translated.

`app/_layout.tsx` shows the app when `startApp()` has finished and the fonts have loaded or failed. If they
fail, the texts use the system font.

## Board rendering and the match screen

The match screen (`presentation/screens/match-screen.tsx`) and the board are written once for the four games
(FUN-03, ARC-06). The screen never knows which game it shows: it gets an `IVariantModule`, sends it gestures and
draws the plain `GameView` it returns.

| Piece | File | Role |
|---|---|---|
| `HexLayout` | `presentation/components/hex-layout.ts` | Pure geometry, no React: `toPixel(coord)` for pointy-top cells (`x = size·√3·(q + r/2)`, `y = size·3/2·r`, Red Blob Games) and its inverse `fromPixel(point)` (cube rounding), the 6 `corners` of a cell, a stack of tokens (`stack(center, count)`, the centre of each token's face, bottom first, the bottom one on the cell and each one `tokenThickness(count)` higher, which is 0.12·size, made thinner so that no stack rises more than 1·size; `side(center, thickness)`, the band under a face that gives a token its volume), the `bounds` of a board, `fitting(coords, room, maxSize, stacked)`, the largest cell size at which that box fits a room by its width and by its height, and `fittingRow(spans, room, maxSize, gap, stacked)`, the same for a row of tray slots (side by side in the width, the tallest in the height). `boardCellSize(view, room, maxSize)` is `fitting` for the board of a view. `bounds(coords, stacked)` keeps a fixed room for stacks (1·size on top, one token at the bottom) whatever their height now, so nothing moves when a stack grows; `boardBounds(layout, view)` is stacked when any cell or piece on offer has `layers`, and is the one box both `BoardRenderer` and `PlayArea` use |
| `GameView`, `CellView`, `ScoreLine`, `PieceView` | `presentation/viewmodel/game-view.ts` | Plain data that knows no variant: every cell of the board (empty ones too) with its coordinate, text and colour, whether it is `raised` (it holds something, so it is drawn in relief), and optional `layers` (colours bottom to top, for a cell that holds a stack), the score lines as i18n key and value, an optional `progress` (`ProgressView`: an i18n key, `current` and `target`) that the screen shows as a bar, and `pieces`, the pieces on offer, one per slot: its cells relative to its anchor (0, 0), its colour and optional `layers`, or `undefined` for a used slot. A game without pieces returns `[]` |
| `Gesture`, `Swipe`, `DropPiece`, `TapSlot`, `TapCell` | `presentation/viewmodel/gesture.ts` | What the player does. A `Swipe` (angle and distance) on the board, a `DropPiece` (the slot and the board cell under the piece's anchor) when a piece is let go over the board, a `TapSlot` (a tray slot touched and let go without moving) or a `TapCell` (the same on a board cell). No names of any game. `IGestureVisitor<T>` is their **Visitor**: a gesture mapper writes one optional handler per gesture its variant reads and `gesture.accept(visitor)` calls it, so no mapper asks a gesture its class |
| `IVariantModule` | `presentation/viewmodel/variant-module.ts` | What the screen sees: `start(level?)`, `play(gesture)`, `undo()`, `redo()`, `canUndo()`, `canRedo()`, `view()`, `outcome()` (`MatchOutcome`: playing, won, lost), `summary()` and `saveUnfinished()`. No type parameters |
| `GameViewModel<TMove, TState, TStats, TLevel>` | `presentation/viewmodel/game-view-model.ts` | Implements `IVariantModule` once for every variant. Holds the `IMatch` from `StartGameUseCase` and the level it started on, which it hands to the presenter, and plays it with `ApplyMoveUseCase`, `UndoMoveUseCase` and `RedoMoveUseCase`, received through `IUseCase` so aspects can wrap them. Learns the match is over from the `GameWon` or `GameLost` of the played turn, never by asking the variant |
| `IStatePresenter<TState, TStats, TLevel>`, `IGestureMapper<TMove, TState>` | `presentation/viewmodel/` | **Strategy**: the only variant-specific parts of the view model. The presenter turns state, stats and the match's level (absent in the endless games) into a `GameView`; `TLevel extends LevelDefinition`, as in `StartGameUseCase`, so a presenter reads its own level's fields without a cast, and the registry closes it (`SortLevel` for Hexa Sort, inferred from the factory and the presenter). The presenter also turns the events of a turn into its film (`frames`: the board step by step and what travels over it, which `BoardRenderer` plays before showing the new view; empty in Fit, and in Lines for a turn that clears nothing) and the final stats into a `MatchSummary`; the mapper turns a `Gesture` and the current state into a move, or `undefined` for a gesture that is no move of that game. The state lets a gesture name what is on screen (the piece in a slot or on a cell) without piece ids in `GameView`; Lines, Sort and Merge ignore it |
| `MergePresenter`, `MergeGestureMapper` | `presentation/variants/hexa-merge/` | Hexa Merge's pair: each tile's value with a colour per value (`VALUE_SCALE` of the theme), the score and the goal tile, and the film of a slide (each tile travelling to its cell); a swipe to the nearest of the 6 directions |
| `LinesPresenter`, `LinesGestureMapper` | `presentation/variants/hexa-lines/` | Hexa Lines' pair: each filled cell in its colour (`tokenColor` of the theme: colour name → screen colour), the tray with used slots left empty, the score and the streak, and the film of a turn that clears lines (the piece on the board and every emptied cell leaving at once); a `DropPiece` to the `PlacePieceMove` of that slot and cell, any other gesture to no move. |
| `FitPresenter`, `FitGestureMapper` | `presentation/variants/hexa-fit/` | Hexa Fit's pair: the level's figure as the board, each covered cell in its piece's colour (by the piece's place in the level), the tray with every piece in level order as it is turned now and a placed piece's slot left empty, so slot n is always the level's n-th piece; the moves while playing, score and stars in the summary. Read with the state: `DropPiece(n, cell)` → `PlaceFitPieceMove`, `TapSlot(n)` → `RotateFitPieceMove`, `TapCell` on a covered cell → `RemoveFitPieceMove` of its piece, on an empty cell → no move |
| `SortPresenter`, `SortGestureMapper` | `presentation/variants/hexa-sort/` | Hexa Sort's pair: every stack as `layers`, its tokens' colours bottom to top (`tokenColor` of the theme), labelled with its top run (`ColorStack.topRun`), the tokens a placement moves; the one stack on offer as a one-cell piece in slot 0, also with its `layers` and its label; the film of a move (one frame per transfer and per clear of the cascade, the run travelling between the stacks or leaving the board); the score, and the goals met against the level's `goals` as `progress` (SRT-04, SRT-05). A `DropPiece` to the `PlaceStackMove` of that cell, any other gesture to no move |
| `HexCell` | `presentation/components/hex-cell.tsx` | One hexagon for the board, the tray and the dragged piece: filled with its colour, with a darker lower edge inside it when it is `raised`, or, with `layers`, a stack of tokens drawn bottom up, each a face over a side band darkened with a translucent black layer, the bottom token on the cell itself. Only polygons, so no SVG ids clash between the several Svgs of one web page |
| `BoardRenderer` | `presentation/components/board-renderer.tsx` | Draws any `GameView` with react-native-svg and `HexLayout`, each cell through `HexCell`, back to front (by screen y) so a tall stack never covers the cell in front of it, with each label on the top face of its stack. A view that comes with `frames` is shown after its film: `useFilm` plays one frame after another and each `Flight` is a cell of its own moved over the board with React Native's `Animated` (a flat cell slides, a stack of tokens hops, what leaves the board rises and fades). It reports swipes through gesture-handler 3 (`usePanGesture` with JS callbacks, `onDeactivate`). A `useTapGesture` competes with the swipe (`useCompetingGestures`); a tap is reported only as its window point, and `PlayArea` names the cell. Works with a finger and with a mouse on the web |
| `PieceTray`, `PieceShape` | `presentation/components/piece-tray.tsx` | A piece that is `taken` (on the board in Hexa Fit) leaves its hollow in its slot, with no gesture. Draws `GameView.pieces` in a row under the board, with cells as large as lets every slot fit in one row, between 0.5 and 0.9 of the board's, and never so large that the tallest slot does not fit in the height left under the board (a short screen makes the pieces smaller, it does not cut them); a row still too long at the smallest size (a Hexa Fit level with many pieces) scrolls sideways, with an arrow on each side that has more pieces. In a tray that scrolls a piece is picked up only by moving it up or down (`activeOffsetY`, `failOffsetX`), so a sideways touch scrolls. Each slot is the box that holds its piece whichever way it is turned (`HexLayout.turningBox`, from the piece's `span`), and a used slot keeps the box of the piece it had, so turning or using a piece never moves the others or the board. The whole slot takes the touch. Each piece has its own `usePanGesture` (test id `piece-<slot>`), which reports the drag in window pixels, competing with a `useTapGesture` (test id `piece-tap-<slot>`): a touch let go without moving is a tap, never a drop. While a piece is dragged its slot only hides it (opacity 0): unmounting it would end its gesture mid-drag. `onFinalize` clears the drag however the gesture ends |
| `PieceDrag` | `presentation/components/piece-drag.ts` | Pure geometry: `anchorAt(finger, cells)`, where the anchor of a dragged piece goes, `cellAt(finger, cells, boardOrigin)`, the board cell it lands on, and `cellUnder(point, boardOrigin)`, the cell under a point, which `cellAt` and a tap on the board both use |
| `PlayArea` | `presentation/components/play-area.tsx` | The board, the tray and the dragged piece, for any game. Fits the cell size to its width and to its share of the height (`boardCellSize`, at most 42 px; with pieces under it the board takes at most 0.65 of the height, which only a short screen reaches), gives the tray the height left, keeps the board at the top and the tray in the middle of the room under it (a game without pieces has its board in the middle), draws the dragged piece at the board's size in an absolute layer, and emits `DropPiece` when it is let go over a board cell, `TapSlot` for a tapped tray slot and `TapCell` for a tapped board cell |
| `ConfirmDialog` | `presentation/components/confirm-dialog.tsx` | A question over the screen with two buttons. The match screen asks with it before the player leaves a match that is still being played (its own back button and the phone's), saying whether the score will be saved (endless games) or the level's progress lost |
| `LevelList`, `Stars` | `presentation/viewmodel/level-list.ts`, `presentation/components/stars.tsx` | The levels as the level selection shows them: a game's `GetLevelsUseCase` with the record of each completed level turned into a `MatchSummary` by the variant's presenter (its type parameters stay inside, like `GameViewModel`'s), so the screen shows the best score and, where the game awards them, the stars earned, with the same row of stars as the end-of-match panel |
| `useVariantModule` | `presentation/hooks/use-variant-module.ts` | Starts the match and makes React draw again after every action. Calls `saveUnfinished()` when the screen closes and when the app goes to the background (`AppState` `'background'`) |
| `VariantRegistry`, `VARIANTS` | `main/variant-registry.ts` | One builder per `gameId`. `app/games/[gameId]/play.tsx` asks it for a module; an id with no builder shows "Coming soon" |

**Why the screen needs no generics.** What goes in (`Gesture`) and what comes out (`GameView`, `MatchOutcome`,
booleans) are the same for every game. The variant's move, state and stats types stay inside
`GameViewModel`; the compiler checks that the factory, the presenter and the mapper agree on them once, where
`VARIANTS` builds the module. Outside, every module is the same type, so the registry holds them in one map
with no `switch` on the game.

**From a swipe to a direction.** `BoardRenderer` measures the swipe with y pointing up
(`angle = atan2(−dy, dx)`, since screen y grows downwards). With pointy-top cells the 6 neighbours lie at:

| Angle | 0° | 60° | 120° | 180° | 240° | 300° |
|---|---|---|---|---|---|---|
| `HexDirection` | East | NorthEast | NorthWest | West | SouthWest | SouthEast |

That is the order of `HexDirection.ALL`, so `MergeGestureMapper` rounds the angle to the nearest multiple
of 60° and takes that index modulo 6 (negative angles and angles near 360° wrap to East). A swipe shorter than
30 px is no move.

**From a finger to a cell.** What the player sees and where the piece lands come from one function,
`PieceDrag`, in one frame, `PlayArea`'s:

1. The finger arrives in window pixels (`absoluteX`, `absoluteY`). When a drag starts, `PlayArea` measures
   itself with `measureInWindow` (web and native) and subtracts that offset.
2. The finger holds the piece by its centroid, lifted 1.5 cells above it so the finger does not hide it:
   `anchor = finger − (0, lift) − centroid`, where the centroid is the mean of `toPixel` of the piece's cells
   and the anchor (0, 0) is at the origin. The dragged piece is drawn with its anchor there.
3. On release, the anchor minus the board's cell (0, 0) (the board's `onLayout` position plus the `origin` of its
   `bounds`, the shift `BoardRenderer` draws with) goes through `HexLayout.fromPixel`. It rounds in cube
   coordinates: round q, r and s = −q − r, and recompute the one that moved most from the other two. Rounding
   q and r on their own picks the wrong cell near a corner.
4. A cell off the board emits nothing. Otherwise `PlayArea` emits `DropPiece(slot, cell)`; if the rules reject
   the move (it does not fit, or in Hexa Sort the cell is taken) the state does not change. In both cases the piece is back in its slot, since
   the tray only hides it while it is dragged.
5. A tap on the board takes the same path without the lift: its window point, minus `PlayArea`'s offset, minus
   the board's cell (0, 0), through `PieceDrag.cellUnder`. One function and one frame, so in Hexa Fit a tap takes
   back the piece the player sees under the finger.

**A variant with pieces.** Its presenter fills `GameView.pieces` (one entry per slot, `undefined` once used)
and its gesture mapper reads `DropPiece`. A variant without pieces returns `pieces: []` and the tray draws
nothing, so the screen has no check on the game. Hexa Fit puts the way each piece faces now in its `cells`;
turning a piece is a tap on its slot and taking it back a tap on the board, two generic gestures. To read them
the mapper needs the state (which piece is in slot n, which piece covers a cell), so `IGestureMapper` gets it;
that was the one change to `GameViewModel` Hexa Fit needed. `IVariantModule` did not change: each game is a
presenter, a gesture mapper and one entry in `VARIANTS`. Hexa Sort offers its
one stack as a one-cell piece, so it is dragged like a Lines piece.

**A cell with several colours.** A Hexa Sort cell holds a stack and only its top run moves, so the player must
see every token. `CellView` and `PieceView` have an optional `layers`, colours from bottom to top, and `HexCell`
draws them as a stack of tokens seen in 3D: one hexagon per token, each one higher than the last, with a darker
side band. The geometry is `HexLayout`'s (`stack`, `side`), pure like the rest. The bottom token sits on the cell, so
where a cell is, where a piece lands and which cell a tap hits do not change (`fromPixel`, `PieceDrag`). The
board's box keeps a fixed room on top for the tallest possible stack (1·size; taller stacks get thinner tokens)
as soon as the view has `layers` anywhere, so the board and the tray never move during a match. The board is
drawn back to front and each label sits on the top face. The name says nothing about stacks, so any game can use
it; Lines, Merge and Fit leave it out, and their filled cells are `raised` instead.

**A bar towards the level's target.** `GameView.progress` is optional: an i18n key and `current/target`. The
screen draws a bar only when it comes. Hexa Sort's goal count is in its level (`SortLevel.goals`), not in its
state, so `IStatePresenter` gets the match's level too, typed with the variant's level (`TLevel`), and
`GameViewModel` keeps the level `start` received. The other presenters ignore it.

The undo and redo buttons appear only while `canUndo()` or `canRedo()` is true (Hexa Fit: unlimited). When the
match ends, `GameViewModel` saves it once through the variant's save use case and the screen shows the
end-of-match panel (FUN-07): the title by the outcome, the score and stars of the saved `MatchSummary`, and Next
level, Play again, Retry or New match depending on whether a level is played.

**Leaving a match without a level.** Hexa Lines and Hexa Merge have no level, so a player who leaves in the
middle, or whose app is closed by the system once in the background, would lose the score (FUN-04, FUN-09).
`useVariantModule` calls `saveUnfinished()` on both, and `GameViewModel` saves through the same save use case
(so it syncs as usual) only when the match has no level, is still being played and has had a move since the
last `start()`; otherwise it does nothing. The condition is whether a level is played, the same fact
`MatchEnd` uses for its buttons, never which game it is. Saving more than once is safe, as the progress keeps
the best result, and the match goes on with no summary. A match on a level is not saved: only finishing a level
counts.

**gesture-handler 3.** `GestureDetector` must be inside `GestureHandlerRootView` on Android and iOS (it throws
in development otherwise), so `app/_layout.tsx` wraps the whole app in it. Jest loads
`react-native-gesture-handler/jestSetup.js` (`setupFiles` in `package.json`) and resolves Reanimated and Worklets
to their web code (`resolver: react-native-reanimated/jest/resolver`, as Reanimated's testing guide says): without
it a composed gesture throws in Jest and no UI test could draw a board. `AppTestAPI` wraps the match screen in
`GestureHandlerRootView`, as the app does.

## Local persistence

FUN-09: each game's progress (completed levels, stars, scores and every other field its stats measure) is kept on
the device with expo-sqlite and Drizzle, so the games work without network or account.

**One table, one JSON per game** (team decision, 2026-12-08). `progress(game_id PK, payload)`
(`infrastructure/persistence/schema.ts`, migrations in `drizzle/` generated by `npx drizzle-kit generate`). The
shape of a game's progress is the serializer's business, so a fifth game needs no table and no migration.

**Serialization written once.** Like the API mappers, two levels:

- Per progress shape, once: `JsonProgressSerializer<TProgress>` (Strategy, `IProgressSerializer`) writes the
  progress as JSON and reads it back through a zod schema; `endlessProgressSchema(stats)` and
  `levelProgressSchema(stats)` (`progress-schemas.ts`) describe the two shapes. Text that is not JSON or does not
  match rejects with `CorruptProgressError`.
- Per variant, only the field list: a zod schema of its stats that reads **every** field and rebuilds the stats
  class (`persistence/variants/*-stats-schema.ts`), since a stored JSON has no `isBetterThan`. Hexa Fit keeps
  all six fields, moves and seconds included (until a sync replaces them, see "HTTP client").

`SqliteProgressRepository<TProgress>` (`IProgressRepository`) is written once: it loads a game's row (or the
progress model's `empty`) and upserts it. `endlessProgressRepository` and `levelProgressRepository`
(`progress-repositories.ts`) build it from a stats schema; the app (`main/progress-repositories.ts`) and the
integration tests use the same functions. The repository asks for the database on each call, and
`main/database.ts` opens and migrates it on the first one, so importing the composition root opens nothing and
no screen waits for a migration hook. It opens the file with `openDatabaseAsync`: on web SQLite runs in a web
worker, and `openDatabaseSync` throws until that worker has loaded.

**Web.** expo-sqlite runs on web as WebAssembly over `SharedArrayBuffer`, so `metro.config.js` bundles `.wasm`
files and the development server sends `Cross-Origin-Embedder-Policy: credentialless` and
`Cross-Origin-Opener-Policy: same-origin`, which make the page cross-origin isolated
([Expo docs](https://docs.expo.dev/versions/latest/sdk/sqlite/#web-setup)). A deployed web build must send them
from its host: `render.yaml` does, with `require-corp` instead of `credentialless`, which Safari does not support.

`ProgressDatabase` is any Drizzle SQLite database, `BaseSQLiteDatabase<'sync' | 'async', unknown>`: the bound
admits expo-sqlite's driver (synchronous) on the device and the proxy driver (asynchronous) in tests; the
repository always `await`s, which works with both.

**Tests without a device.** expo-sqlite does not run in Node. `tests/support/doubles/in-memory-database.ts` uses Node's
own SQLite (`node:sqlite`, built into Node 24, no extra dependency) in memory, reached through Drizzle's
`sqlite-proxy` driver and built by the same `drizzle/` migrations. The repository runs the same Drizzle queries
as on the device; only the driver differs. `tests/integration/progress-on-the-device.test.ts` saves a match of each
variant with the generic `SaveProgressUseCase` and reads it back with a new repository (TST-08, TST-09).

**The session.** `SecureStoreAuthSession` (`IAuthSession`) keeps the signed-in session with **expo-secure-store**
(team decision, 2026-12-08): the JWT is a credential, so it is stored **encrypted** by the platform (Keychain on
iOS, Keystore on Android), not in SQLite where it would sit in plain text. It outlives closing the app; a stored
session that cannot be read counts as none, and the player signs in again. It depends on `ISecureStore`, the
three functions of expo-secure-store it uses, so tests pass `InMemorySecureStore`.

expo-secure-store does not exist on web. There, `WebStorageStore` (another `ISecureStore`) keeps the same
session in the browser's `localStorage`, for the web version. `localStorage` is **not
encrypted** and any script on the page can read it; Android and iOS keep the encrypted store. `sessionStore`
(`main/session-store.ts`) chooses between them by `Platform.OS` in the composition root: neither
`SecureStoreAuthSession` nor the use cases know which platform they run on.

**Composition root.** The screens call, with no type parameters:

- `backend()` (`main/backend.ts`): `login`, `register`, `getLeaderboard` and `syncProgress`, built on first use
  so a missing `EXPO_PUBLIC_API_URL` does not stop the games from opening; it then throws
  `BackendNotConfiguredError` (`application/ports/out`), which the account screen shows as its own message.
  `BACKEND` holds the same use cases, each calling `backend()` only when it runs, so the routes and the save
  aspect can take them without ever throwing. One `HttpClient` with `SESSION` (the ranking has its own, which waits
  60 s instead of 10, because the API on Render takes about 50 s to wake up),
  the gateways, and one `SyncProgressUseCase` per game joined by `UseCaseByGame`, a registry lookup by
  `gameId` (not a branch on the variant), wrapped once by the aspects.
- `SAVE_LINES_PROGRESS`, `SAVE_MERGE_PROGRESS`, `SAVE_FIT_PROGRESS`, `SAVE_SORT_PROGRESS`
  (`main/save-progress.ts`): the generic `SaveProgressUseCase` of each game, typed by its variant, wrapped by
  logging and then by the sync aspect.
- `SIGN_OUT` (`main/sign-out.ts`): `SignOutUseCase` over one `ResetProgressUseCase` per game, wrapped by logging.
- `SESSION`: the device's session, to know whether someone is signed in (home and the settings read it).

## Sound and settings

**Sound (FUN-10) is an Observer of the domain events.** One `GameEventBus` (`main/event-bus.ts`) is injected into
every match. `SoundEffectListener` (`application/listeners/sound-effect-listener.ts`) subscribes to it once, in
`main/audio.ts`, and receives two things by constructor: a table from event to effect and the `ISoundPlayer`
port. The effects have generic names (`SoundEffect.Move`, `Clear`, `Win`, `Lose`) that belong to no variant. The
listener is also a **Visitor** of what it hears: each row of the table is named as the visitor handler of its event,
the listener turns the rows into handlers that play their effect, and `on(event)` is `event.accept(visitor)`. An
event with no row finds no handler and is silent. There is no `if`, `switch` or `instanceof` on the event or on
the variant: a new variant only adds rows to the table, and a row that names no handler does not compile.

```ts
// main/sound-table.ts
export const SOUNDS: SoundTable<AppEventVisitor> = {
  piecePlaced: SoundEffect.Move,
  fitPiecePlaced: SoundEffect.Move,
  fitPieceRemoved: SoundEffect.Move,
  fitPieceRotated: SoundEffect.Move,
  stackPlaced: SoundEffect.Move,
  tokensTransferred: SoundEffect.Move,
  tilesSlid: SoundEffect.Move,
  linesCleared: SoundEffect.Clear,
  stackCleared: SoundEffect.Clear,
  tilesMerged: SoundEffect.Clear,
  gameWon: SoundEffect.Win,
  gameLost: SoundEffect.Lose,
};

// application/listeners/sound-effect-listener.ts
on(event: GameEvent): void {
  event.accept(this.visitor);
}

// main/audio.ts
EVENT_BUS.subscribe(new SoundEffectListener(SOUNDS, SOUND_PLAYER));
```

What sounds is what the rules publish. Every accepted move publishes its own event (`PiecePlaced`,
`FitPiecePlaced`, `FitPieceRemoved`, `FitPieceRotated`, `StackPlaced`, `TilesSlid`) and each has a row, so every
move of the four games sounds. A move that also clears or merges plays both effects. The table is apart from
`audio.ts` so that a test can read it without loading expo-audio.

`ExpoSoundPlayer` (`infrastructure/audio/`) is the **Adapter** of `ISoundPlayer` over expo-audio:

- It keeps one player per effect and **one** music player for the app's whole life, looping, so starting the
  music twice never plays two tracks.
- It starts muted, so nothing sounds before the saved preferences are applied.
- Audio is a nicety: every failure is swallowed and the game goes on silently. A browser blocks sound until the
  first tap, so each effect also gives the music another chance to start.

**Preferences.** The player's language and sound (`Preferences` in `application/ports/out/preferences-repository.ts`)
are kept on the device by `KvPreferencesRepository`, over the key-value store that comes with expo-sqlite
(`expo-sqlite/kv-store`), as JSON checked by zod. With nothing saved, or with data that cannot be read,
`GetPreferencesUseCase` returns the defaults that `main/preferences.ts` gives it: the device language
(`resolveLanguage`) and sound on. `SavePreferencesUseCase` saves the preferences and mutes or unmutes the player.
Both are wrapped in the logging aspect.

**Start of the app.** `app/_layout.tsx` calls `startApp()` (`main/preferences.ts`) and shows the app when it is
done. `startApp()`:

- reads the preferences;
- starts i18n with the saved language;
- asks iOS to play with the silent switch on (`playInSilentMode()` in `main/audio.ts`), without waiting for it;
- applies the sound setting, then starts the music, so with sound off not one instant of music plays.

It runs once and never fails: each step that fails falls back to the defaults, so the app is never left blank.

**Settings screen.** `presentation/screens/settings-screen.tsx` (FUN-01, FUN-10, FUN-11) receives the two use cases
through their input port, with no storage or audio import. It lists every `Language` with its own name and a sound
switch. A new language shows at once on every screen (`i18n.changeLanguage`), and each change is saved. It also
shows the account, the version of the app and the audio credits (TEAM-01).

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
| Sync after save (fallback when offline) | `src/application/aspects/sync-after-save-decorator.ts` | After the wrapped save resolves, and only with a session, starts that game's `SyncProgress` without waiting for it. Its errors never reach the match: the progress is already on the device and the next save syncs again. It does not log; the sync it gets is already wrapped by logging. |

Aspects are applied where the dependencies are wired (`main/aspects.ts`, used by `main/backend.ts`,
`main/save-progress.ts` and `main/sign-out.ts`), with logging outermost so denied calls are logged too. The sync aspect is the
exception: it goes outside logging, so the logged duration of a save is the save alone:

| Use case | Aspects | Why |
|---|---|---|
| `Login`, `Register` | logging | they create the session |
| `SignOut` | logging | it clears the session; it must work even when the session cannot be read |
| `SyncProgress`, `GetLeaderboard` | logging → authorization | they need a signed-in user |
| `SaveProgress` | logging → sync after save | it must work offline and without an account; a signed-in player's progress reaches the backend without waiting |
| `GetPreferences`, `SavePreferences` | logging | the settings screen and the start of the app (`main/preferences.ts`) |

```ts
export const loggedAndAuthorized = <TIn, TOut>(useCase: IUseCase<TIn, TOut>, name: string, session: IAuthSession) =>
  logged(new AuthorizationDecorator(useCase, session), name);

syncProgress: loggedAndAuthorized(sync, 'SyncProgress', SESSION),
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

## Running Tests

```bash
npm test              # every suite: 428 tests in 37 suites
npx jest tests/unit   # one kind alone: tests/unit, tests/integration, tests/ui, tests/contract or tests/architecture
npm run typecheck     # TypeScript check
npm run lint          # ESLint, Prettier included
npm run format:check  # Prettier, without writing
```

The tests need no device, network or backend: SQLite runs in memory on Node's own `node:sqlite`, and the
network is a fake. CI (`.github/workflows/ci.yml`) runs install, lint, format check, typecheck and tests on every
pull request, and a red suite blocks the merge. Running the contract suite rewrites
`pacts/hexablock-game-hexablock-api.json`.

## Testing

How tests are written is in `docs/TESTING.md`; every suite and test, with a checkbox, is in
`docs/TEST_PLAN.md`. The unit tests (domain, application, presentation) and the integration tests are already
written this way, and the contract and architecture suites are in place. Of the UI suites (screens and
navigation, TST-10 and TST-11), six are written: the account screen, the welcome, the settings, the level
selection, the match screen (`tests/ui/account.test.tsx`, `welcome.test.tsx`, `settings.test.tsx`,
`level-selection.test.tsx` and `match.test.tsx`, through `AppTestAPI`) and the ranking (`ranking.test.tsx`,
through `RankingTestAPI`). The old screen and component tests were removed.

A test is the specification of one business rule, in the words of the game, and it has three levels:

| Level | Where | What it knows |
| --- | --- | --- |
| Test | `tests/unit/**/*.test.ts` | **What** happens. Its only import is its Testing API; it has no `expect`, no `new` of production code, no test double |
| Testing API | `tests/support/api/` | **The scenario**: `given…` records a fact, `when…` plays one action on the real system, `then…` asserts on an outcome. It wires the system once, through the entry point the app uses (`createMatch` of the variant factory, `execute` of a use case) |
| Object Mother | `tests/support/mothers/` | **The data**: valid boards, trays, levels and results in named states, built with the real constructors and builders |

```ts
import { HexaLinesTestAPI } from '@tests/support/api/hexa-lines-test-api';

it('should_clear_three_lines_when_piece_completes_all_axes', () => {
  // Arrange
  const game = new HexaLinesTestAPI().givenThreeLinesMissOnlyTheCentre();

  // Act
  game.whenThePlayerPlacesPiece(0, [0, 0]);

  // Assert: 1 cell + 10 per line x 3 lines x 3 lines x streak 1
  game.thenLinesClearedAre(3).thenTheBoardIsEmpty().thenTheScoreIs(91);
});
```

- **Suites belong to aggregates and business areas, not to classes** (TST-01, team decision 2026-12-08): the
  generic engine, each variant and progress have one suite each; the use cases are grouped by what the app
  does (playing a match, saving progress, the account…), so undo and redo are two tests, not two files. `HexCoord`, `HexBoard`, `Piece`, `Tray`, `ColorStack`,
  `LineSlider` or `TransferCascade` have none: the rules that use them cover them, so renaming or splitting
  a class changes no test.
- **Every variant is tested through a real match** (TST-02): rules, scoring and engine together. Its Testing
  API extends the production factory and overrides only `createInitialState`, to start from the position
  the test describes.
- **The engine is tested with the fake variant** (TST-03), `tests/support/doubles/fake-variant.ts`.
- **The use cases are tested with the fake variant too**, so none is tested per game, and each one is the
  `when…` of at least one test. A use case is asynchronous: the test awaits its `when…`.
- **Fakes only at the ports** (TST-04): the random generator (`FakeRandom`, `SeededFakeRandom`), the seed and
  the clock (`FakeClock`) in the domain; the repositories, the gateways, the session, the logger and the
  sound player in the application (`tests/support/doubles/`). No mocking library, no `jest.fn`. They assert on what
  the repository holds, not on calls, unless the call is the behaviour (a sound was played, a line was
  logged, the game was synced).
- Names are `should_[expected_result]_when_[condition]`, with `// Arrange`, `// Act`, `// Assert` and one
  `when…` per test (TST-05, TST-06).

The "Tests" columns count every test Jest runs, each case of an `it.each` included (428 in all).

| Domain suite | Testing API | Tests |
| --- | --- | --- |
| `engine.test.ts` | `EngineTestAPI` | 21 |
| `hexa-lines.test.ts` | `HexaLinesTestAPI` | 28 |
| `hexa-fit.test.ts` | `HexaFitTestAPI` | 35 |
| `hexa-sort.test.ts` | `HexaSortTestAPI` | 33 |
| `hexa-merge.test.ts` | `HexaMergeTestAPI` | 32 |
| `progress.test.ts` | `ProgressTestAPI` | 16 |

| Application suite | Testing API | Use cases and aspects | Tests |
| --- | --- | --- | --- |
| `playing-a-match.test.ts` | `MatchTestAPI` | `StartGame`, `ApplyMove`, `UndoMove`, `RedoMove` | 8 |
| `saving-progress.test.ts` | `StoredProgressTestAPI` | `SaveProgress` | 6 |
| `syncing-progress.test.ts` | `StoredProgressTestAPI` | `SyncProgress` | 3 |
| `level-selection.test.ts` | `LevelsTestAPI` | `GetLevels` | 4 |
| `account.test.ts` | `AccountTestAPI` | `Register`, `Login` | 4 |
| `signing-out.test.ts` | `SigningOutTestAPI` | `SignOut`, `ResetProgress` | 2 |
| `leaderboard.test.ts` | `LeaderboardTestAPI` | `GetLeaderboard` | 3 |
| `preferences.test.ts` | `PreferencesTestAPI` | `GetPreferences`, `SavePreferences` | 3 |
| `aspects.test.ts` | `AspectsTestAPI` | `AuthorizationDecorator`, `LoggingDecorator`, `SyncAfterSaveDecorator` | 8 |
| `sound-effects.test.ts` | `SoundTestAPI` | `SoundEffectListener`, the app's sound table | 8 |

| Presentation suite | Testing API | What it drives | Tests |
| --- | --- | --- | --- |
| `match-view-model.test.ts` | `MatchViewModelTestAPI` | `GameViewModel` over the real use cases, with the fake variant | 15 |
| `gestures.test.ts` | `GesturesTestAPI` | The gesture mapper of each variant | 15 |
| `match-view.test.ts` | `MatchViewTestAPI` | The presenter of each variant, on a real match | 11 |

**Integration** (TST-08, TST-09). The suites of `tests/integration/` run the real adapters and call them
directly, so they import production code and use `expect`; the rest of the rules above still holds. The fakes
are only what is outside the app: the network (`FakeFetch`), SQLite in memory built by the app's migrations
(`tests/support/doubles/in-memory-database.ts`), and in-memory stores for the session.

| Integration suite | What it runs | Tests |
| --- | --- | --- |
| `progress-on-the-device.test.ts` | `SaveProgressUseCase` and `GetLevelsUseCase` on the SQLite repositories: a match of each variant saved and restored | 10 |
| `session-on-the-device.test.ts` | The session in the secure store and in the browser's storage | 9 |
| `backend.test.ts` | `HttpClient`, the gateways, the progress mappers and codecs over a fake network | 30 |
| `bundled-levels.test.ts` | The level files of `assets/levels/` through the repository and the decoders | 16 |
| `levels-from-the-backend.test.ts` | The level source the app builds: backend, cache, bundled fallback | 11 |
| `app-wiring.test.ts` | The composition root of `src/main/`: every registered game starts a match, only the level games offer levels, and the ranking waits for a backend that was asleep | 9 |
| `seeded-random.test.ts` | `CounterBasedRandom`, and the seed the start command gives the app | 6 |
| `sound-on-the-device.test.ts` | `ExpoSoundPlayer` over a fake device player: an effect starts only once it is rewound | 1 |

**Contract** (TST-12). `tests/contract/api.pact.test.ts` is the consumer side of the contract with
`UCAB-hexablock-api`, written with [Pact](https://docs.pact.io/) (`@pact-foundation/pact`, specification 4).
It has 14 interactions, one per call the app makes: register (created, a field breaks its rules, email
taken), log in (right, rejected), sync progress (an endless game, a level game, no session), leaderboard (of
a game, of a level) and levels (Hexa Fit, Hexa Sort, a game with none yet, an unknown game). Each test
describes the request and the answer the app relies on, makes the call with the app's real gateway against
Pact's mock server, and checks what the app gets out of it, so the contract cannot drift from the code. The
generated `pacts/hexablock-game-hexablock-api.json` is committed. The provider side is still to write: the
backend verifying that file, with a handler per provider state (`the player is signed in`, `hexa-fit has
levels`…).

**Architecture.** Three suites scan the source files, so the structure cannot erode unnoticed:

| Architecture suite | What it enforces | Tests |
| --- | --- | --- |
| `dependency-rule.test.ts` | Imports point inward; the two inner rings import no framework | 6 |
| `single-entry-point.test.ts` | A match is built only through `createMatch` | 7 |
| `test-separation.test.ts` | No test under `src/`, production code imports nothing of `tests/`, and a unit test imports only its Testing API and has no `expect`, `jest.fn` or `jest.mock` | 15 |

The commands to run them are in "Running Tests".

## Project structure

```
UCAB-hexablock-game/
├── src/
│   ├── app/                    # Frameworks & drivers — expo-router routes only, thin files that mount screens:
│   │                           #   index (home), welcome, account, settings, ranking, games/[gameId]/levels, games/[gameId]/play
│   ├── domain/                 # Entities — business rules as classes, plain data and enums
│   │   ├── game-id.ts          #   GameId, the one type every domain module names
│   │   ├── hex/                #   HexCoord, HexGeometry, HexBoard<TCell>, IBoardShape, Piece
│   │   ├── engine/             #   IMatch, GameEngine, IGameRules, GameState, Turn, events, IClock,
│   │   │   │                   #   IScoringPolicy, IGameVariantFactory (Abstract Factory)
│   │   │   └── undo/           #   UndoableMatch, IUndoable, Snapshot, SnapshotHistory
│   │   ├── pieces/             #   where pieces and randomness come from: IPieceSource and its sources, IRandom,
│   │   │                       #   ISeedSource
│   │   ├── levels/             #   level definitions: LevelDefinition, Difficulty, LevelBuilder,
│   │   │                       #   InvalidLevelError (FitLevel and SortLevel live in their variants)
│   │   ├── progress/           #   everything a player's progress is: GameProgress, IProgressModel,
│   │   │                       #   IComparable, EndlessProgress, HighScoreProgressModel, LevelProgress,
│   │   │                       #   LevelRecord, LevelState, LevelProgressModel, unlock
│   │   │                       #   policies
│   │   └── variants/           #   one folder per variant: cells, move, state, rules, scoring, factory,
│   │       ├── hexa-lines/     #   domain service and its GameId constant
│   │       ├── hexa-fit/
│   │       ├── hexa-sort/
│   │       └── hexa-merge/
│   ├── application/            # Use cases
│   │   ├── use-cases/          #   generic use cases (start match, play move, undo, redo, save progress,
│   │   │                       #   preferences...)
│   │   ├── listeners/          #   observers of the domain event bus: SoundEffectListener
│   │   ├── ports/
│   │   │   ├── in/             #   driving ports
│   │   │   └── out/            #   driven ports: repositories, level source, API gateways, preferences,
│   │   │                       #   ISoundPlayer, logger
│   │   └── aspects/            #   AOP: decorators over the use cases (logging, authorization)
│   ├── infrastructure/         # Interface adapters — driven side
│   │   ├── persistence/        #   Drizzle schema, SqliteProgressRepository, progress serializer and schemas,
│   │   │   │                   #   SecureStoreAuthSession (expo-secure-store), WebStorageStore (web),
│   │   │   │                   #   KvPreferencesRepository (expo-sqlite/kv-store)
│   │   │   └── variants/       #   each variant's stats schema (every field, read back into its class)
│   │   ├── levels/             #   level sources (bundled files, fallback and cache decorators), zod decoders,
│   │   │                       #   ConfiguredLevelRepository
│   │   ├── api/                #   HttpClient for UCAB-hexablock-api, auth and leaderboard gateways, HttpLevelSource,
│   │   │   ├── progress/       #   HttpProgressGateway, progress mappers (Strategy) and codec interfaces
│   │   │   └── variants/       #   each variant's stats codec
│   │   ├── audio/              #   ExpoSoundPlayer (ISoundPlayer over expo-audio)
│   │   └── system/             #   CounterBasedRandom (IRandom), MathRandomSeedSource and FixedSeedSource
│   │                           #   (ISeedSource), SystemClock (IClock), ConsoleLogger (ILogger)
│   ├── presentation/           # Interface adapters — driving side
│   │   ├── screens/            #   shared screens (home, game and level selection, match, victory, defeat),
│   │   │                       #   no conditionals on the variant
│   │   ├── components/         #   BoardRenderer (react-native-svg, gesture-handler), HexLayout, HexCell;
│   │   │                       #   AppButton, Card, Icon, IconButton, LevelChips, Podium, Screen
│   │   ├── viewmodel/          #   IVariantModule, GameViewModel, GameView, Gesture, MatchOutcome,
│   │   │                       #   IStatePresenter, IGestureMapper
│   │   ├── variants/           #   one folder per variant: state presenter and gesture mapper
│   │   ├── hooks/              #   bridge between the view models and React
│   │   ├── i18n/               #   i18next setup, Language enum (device language, Spanish otherwise) and
│   │   │                       #   locales/ (es, en)
│   │   └── theme/              #   colours, game tones, token colours, fonts, spacing and radii
│   └── main/                   # Frameworks & drivers — composition root: VariantRegistry (one builder per
│                               # game), LevelCatalog, the database, progress repositories, save and backend
│                               # use cases with their aspects, games.ts (the home selector's list), the
│                               # event bus, the sounds (audio.ts, sound-table.ts) and preferences.ts (startApp)
├── assets/
│   ├── levels/                 # level configuration files: hexa-fit/ (15+), hexa-sort/ (10+)
│   └── sounds/                 # effects (move, clear, win, lose) and the background music, see "Audio credits"
├── drizzle/                    # SQL migrations generated by drizzle-kit
├── tests/
│   ├── unit/
│   │   ├── domain/             # one suite per aggregate: the engine, the four variants, progress
│   │   ├── application/        # one suite per business area: the use cases, the aspects, the sound listener
│   │   └── presentation/       # the match view model, the gestures and what the player sees of each game
│   ├── architecture/           # dependency rule, single entry point, test separation
│   ├── integration/            # real adapters: SQLite in memory, the backend over a fake network, the level files,
│   │                           # the composition root
│   ├── contract/               # Pact consumer tests
│   ├── support/                # not tests
│   │   ├── api/                #   Testing APIs: the given… / when… / then… words of each area
│   │   ├── mothers/            #   Object Mothers: valid domain objects in named states
│   │   └── doubles/            #   hand-written fakes of the ports, the fake variant, in-memory SQLite
│   │                           #   (node:sqlite), the Hexa Fit solver
├── pacts/                      # generated contract, verified by UCAB-hexablock-api
└── docs/
```

Every test is under `tests/` (see "Testing"): `src/` holds no test file, Jest looks only in `tests/`, and an
architecture test fails if a test is added next to the code.

`VariantRegistry` lives in `main/` because each game's builder joins pieces from both sides of the adapters
ring: the presenter and gesture mapper from `presentation/`, the random generator and seed source from
`infrastructure/` (through `main/variant-factories.ts`). Those two folders never import each other; the
screens only see the non-generic `IVariantModule`.

Adding a fifth variant: every file it creates, every line it adds in `src/main/` and the locales, and what it
does not modify are in [`docs/EXTENSIBILITY.md`](docs/EXTENSIBILITY.md).

### Navigation and the game selector

The home screen (`presentation/screens/home-screen.tsx`, FUN-01) greets the player and shows a Settings button
and one `GameCard` per game, in the game's own tones. It does not hold the list of games: it receives `games: readonly GameOption[]`.
`GameOption` (`{ gameId, hasLevels, tones }`, `tones` being the game's colour in three tones) is declared in `presentation/screens/game-option.ts`; `main/games.ts`
imports it and builds the list (`GAMES`), and the route `app/index.tsx` passes it to the screen. So the
dependencies point inward (app → main → presentation) and `presentation/` never imports `main/`.

Tapping a game opens `/games/[gameId]/levels` when `hasLevels` is true and `/games/[gameId]/play`
otherwise: the route comes from the data, never from the id, so the screen has no conditional on the variant.
Every visible text comes from `t()`, the name and the description of each game included (`games.<gameId>` and
`gameDescriptions.<gameId>` in each locale).

**Welcome.** `/` is always home. When home reads the session and there is none, it opens `/welcome`
(`presentation/screens/welcome-screen.tsx`): sign in, create an account or play as a guest. A guest is only a
player with no session: saving and syncing do not change. "Play as guest" goes to `/?guest=1`, which tells home
the player already chose; the welcome never redirects, so the two cannot loop. Home draws only the background
until its first read of the session; later reads, when it comes back into focus, keep what is on screen until the
answer arrives. A session that cannot be read counts as a guest's, so the app never opens blank.

Signing in, signing out and entering as a guest go through `startOver` (`presentation/screens/start-over.ts`),
which closes every screen before opening the next one: Back never returns to the welcome or to an account that was
signed out.

**Account.** With no session, home and the settings show "Sign in"; with one, the settings show the username and
"Sign out", which runs `SignOutUseCase` (`SIGN_OUT`, passed in by `app/settings.tsx`, see "Progress and sync") and
leads to the welcome. If it fails, the player stays on the settings, still signed in. "Sign in" opens `/account` (`presentation/screens/account-screen.tsx`): sign in with email and password, or register
with username, email and password (`/account?mode=register` opens it that way). The route `app/account.tsx` passes `BACKEND.login`, `register`,
`syncProgress` and `GAMES` as ports, so the screen imports nothing from `main/`. Each port error has its
own message (wrong credentials, account taken, invalid data, no connection, backend not configured). Once
signed in, it syncs every game in one pass over `games` and goes back home; if any sync fails, the session
stays and home shows a notice (`?sync=failed`).

**Adding a game to the selector:** one entry in `GAMES` (`src/main/games.ts`) with its name under `games`
its short name for the ranking tabs under `ranking.tabs` and its description under `gameDescriptions` in `src/presentation/i18n/locales/es.json` and `en.json`. The home screen and the routes do not change. `GAMES`
is not derived from the `VariantRegistry`: a new game is added to both. An id with no builder in `VARIANTS` shows
"Coming soon".

### Ranking

"Ranking" on home opens `/ranking` (`presentation/screens/ranking-screen.tsx`, SPEC §10): one tab per game of `GAMES`
and the best 20 players of the chosen one, each with rank, username and score. The first three stand on the `Podium`
(`presentation/components/podium.tsx`) and the rest go on a list. A tab opens on the
whole game's ranking, asked for with no `level`: the backend ranks the high score of the endless games and the sum of
all levels of the level-based ones. Tied players share a rank, as the backend sends it.

**Per level.** Under the tabs, a game with levels has a row of chips that scrolls sideways (`LevelChips`,
`presentation/components/level-chips.tsx`): "Overall" and one per level, locked ones included. Choosing a level asks
for the same ranking with its `level`; changing game goes back to "Overall". The chips are there when the catalog has
levels for the game, so the screen has no conditional on the variant and a level added in the API gets its chip. If
the levels cannot be loaded, only "Overall" is offered and the game's ranking still works.

The route `app/ranking.tsx` passes `GAMES`, `BACKEND.getLeaderboard` and `levelsOf`, which looks a game up in `LEVELS`
(`main/level-catalog.ts`) and gives `undefined` for a game without levels; the screen only knows the input ports
`IUseCase<GetLeaderboardInput, readonly LeaderboardEntry[]>` and `IUseCase<GetLevelsInput, readonly LevelView[]>`. While it waits it says the server may be waking up. With no
session (`NotAuthenticatedError`, from the authorization aspect) or an expired one (`SessionExpiredError`) it offers to
sign in; any other error offers a retry. A retry asks for
the same level again. An answer that arrives after the player chose another tab or level is dropped.

### Level selection

The level selection screen (`presentation/screens/levels-screen.tsx`, FUN-02) is the same for Hexa Fit and
Hexa Sort. It lists every level with its number, its difficulty and its state (locked, unlocked, completed), and a
progress indicator ("3/15 completed"). A locked level is shown but disabled. Tapping an unlocked or completed level
opens `/games/[gameId]/play?level=<number>`. The list is loaded again each time the screen comes back into focus
(`useFocusEffect`), so a level won in the match shows up completed on return.

The screen does not know which game it shows. It receives `getLevels`, the game's `GetLevelsUseCase` through its
input port `IUseCase<GetLevelsInput, readonly LevelWithState[]>`, with no type parameters left. `main/level-catalog.ts`
builds one entry per level-based game in `LEVELS` (a `LevelCatalog`, keyed by game id like the `VariantRegistry`):
a `ConfiguredLevelRepository` over `BUNDLED_LEVELS` with the game's decoder, the progress repository and
`PreviousLevelCompletedUnlock`. The route `app/games/[gameId]/levels.tsx` takes the use case from `LEVELS` and
passes it to the screen.

**Starting a level.** The route `app/games/[gameId]/play.tsx` reads `?level=n` and gives `MatchScreen` a
`findLevel` that calls `LEVELS.findLevel(gameId, n)`. The list and the lookup read the same typed repository, so the
level always belongs to that game. `useVariantModule` resolves the level once, starts the match with
`variant.start(level)` and keeps it, so "Play again" starts the same level again. A number with no level shows
"This level does not exist". The endless games open with no `level` and start as before.

**Progress.** `LEVELS` reads each game's progress from its SQLite repository (`main/progress-repositories.ts`),
the same instance the match saves to, so a level completed in a match is shown completed on return. See
"Local persistence".

**Adding a level-based game:** one builder in `LEVELS` (`src/main/level-catalog.ts`) with its decoder and stats
type. The screens and the routes do not change.

## AI Usage Documentation

The team uses **Claude Code** (Anthropic), with the models Claude Fable 5.2 and Claude Opus 5.5, as an
implementation and consultation tool, and **Claude (chat)** to plan and organise the tasks and to help write and refine the prompts for Claude Code.
Claude Code has helped set up the repository harness (git hooks, CI, prompt logging), write the specification
and testing rules, and implement the engine, the four variants, the screens, persistence and sync test first.
Architecture, generics, patterns and principles are team decisions: the AI proposes plans and options, and the
team reviews them before any code is written, then reviews the code and tries the result by hand.

- [`AI_USAGE.md`](AI_USAGE.md): the tools and their role, one log entry per main use (task, prompts, result,
  team modifications), the critical evaluation and the lessons learned.
- [`docs/ai-usage/prompts/`](docs/ai-usage/prompts/): the raw prompt log of each team member, written
  automatically by a Claude Code hook and committed with every change.

## Contributing

The full guide is [`CONTRIBUTING.md`](CONTRIBUTING.md). The rules are enforced by local git hooks
(`.githooks/`), by Claude Code hooks (`.claude/`) and by CI.

**Branches.** `main` holds releases and `develop` is the integration branch; both are protected and change only
through pull requests.

```
main  ←  develop  ←  <type>/<kebab-case-description>
```

Working branches start from `develop`, with a type of `feature`, `fix`, `docs`, `chore`, `refactor`, `test`
or `ci` (for example `fix/tray-clipped-on-short-screens`). In Claude Code, `/start-task` creates the branch from
an up-to-date `develop`.

**Commits.** [Conventional Commits](https://www.conventionalcommits.org), in English:
`type(scope): description`, lowercase start, no final period, at most 100 characters, one logical change per
commit. Examples from this repository:

```
fix(ui): fit the board and the tray to the height of the screen
test(ui): resolve reanimated to its web code in jest so a ui test can draw a board
docs(readme): describe how the board and the tray fit the height and the jest resolver
```

**Pull requests.** Into `develop` (in Claude Code, `/open-pr`), with a Conventional Commit title and the
template checklist. The `conventions` and `ci` checks must pass before merging. `develop` reaches `main` through
a pull request titled `chore(release): <version>`.

## Audio credits

The sounds in `assets/sounds/` are third-party works, credited here (TEAM-01). All are CC0 (public domain).

| Work | Author | Source | License | Used for |
|---|---|---|---|---|
| "Interface Sounds" and "Music Jingles" | Kenney | https://kenney.nl | CC0 | the effects: `move.mp3`, `clear.mp3`, `win.mp3`, `lose.mp3` |
| "Cozy Puzzle Title" | MintoDog | https://opengameart.org/content/cozy-puzzle-title | CC0 | the background music: `music.mp3` |

## License

[MIT](LICENSE) © 2026 Andrea Torres, Matias Leon, Isabella Napolitano.
