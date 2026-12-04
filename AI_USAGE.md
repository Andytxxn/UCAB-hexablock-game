# AI Usage Documentation

**Repository:** UCAB-hexablock-game — HexaBlock Suite mobile client (generic engine + four variants)
**Last updated:** 2026-12-02

This file is the curated record of how AI tools are used in this project.
The raw, automatic prompt logs (one file per team member) live in [`docs/ai-usage/prompts/`](docs/ai-usage/prompts/).

## Tools Used

| Tool | Version / Model | Role in the team workflow |
| --- | --- | --- |
| Claude Code (Anthropic) | Claude Fable 5.2 (`claude-fable-5-2`), Claude Opus 5.5 (`claude-opus-5-5`) | Repository harness setup: git hooks, conventions check in CI, automatic AI prompt logging; first-approach design document; testing rules; Expo project scaffold, Clean Architecture folders and dependency-rule test; progress domain, merge rule and driven ports; requirements specification; application use cases and test fakes; AOP aspects (logging and authorization decorators); domain model design with DDD tactical patterns, later simplified; generic engine; pull-request CI pipeline; home screen, navigation and i18n; progress models; game variants (Hexa Merge) |

## Usage Log

<!-- One entry per MAIN use of AI (a theme of work such as "agentic harness", "generic engine",
"auth"), not one per session or pull request. When new work continues an existing theme, update that
entry instead of adding a new one: extend the dates and branches, add one line to Prompts and to Result.
Add a new entry only for a new theme. Keep each field short; the raw prompts are in the logs.

### Entry NNN — <theme>

- **Dates:** YYYY-MM-DD → YYYY-MM-DD · **Authors:** <members> · **Branches / PRs:** `<branch>` (#PR), …
- **Task:** <what this use of AI was for>
- **Tool:** <tool and model>
- **Prompts:** <one line per main prompt: date and a faithful one-line summary; literal text in the raw log>
- **Result obtained:** <what the AI produced, one line per prompt above>
- **Team modifications:** <what the team changed in the AI output, and why>
-->

### Entry 001 — Agentic harness and project setup

- **Dates:** 2026-11-21 → 2026-11-29 · **Authors:** Matias Leon, Andrea Torres · **Branches / PRs:** `chore/project-harness` (#1), `docs/solution-first-approach` (#3), `docs/testing-guidelines` (#4), `chore/condense-ai-usage`, `docs/project-spec`, `chore/ci-pipeline`
- **Task:** Prepare both repositories so the team can work with Claude Code under shared rules (git conventions, pull requests, testing, AI usage documentation) before any stack is chosen, plus a first design proposal to discuss.
- **Tool:** Claude Code — Claude Fable 5.2, Claude Opus 5.5
- **Prompts** (literal text in [`docs/ai-usage/prompts/matias-leon.md`](docs/ai-usage/prompts/matias-leon.md) and [`docs/ai-usage/prompts/andrea-torres.md`](docs/ai-usage/prompts/andrea-torres.md)):
  - 2026-11-21: review the project statement and two reference repositories, then set up a harness that validates commit, branch and PR names, prevents direct pushes and logs every prompt per member.
  - 2026-11-21: from the team's design notes, write one non-binding "solution first approach" document per repository, clearly labelled as AI-generated.
  - 2026-11-22: add the TDD and testing rules of statement section 3.6 to `CLAUDE.md`, and keep `AI_USAGE.md` short by grouping entries by main use instead of by session.
  - 2026-11-28: write `docs/SPEC.md` with every requirement of the statement (features, generics, SOLID, patterns, AOP, tests, deliverables) and make `CLAUDE.md` point agents to it.
  - 2026-11-29: add a CI workflow like the backend's (Node from `.nvmrc`, npm cache; install, lint, format check, typecheck and tests on every pull request, typecheck instead of build because the APK is built with EAS), create `.nvmrc` with 24.20, require the `ci` check in `scripts/setup-github.sh`, and run the commands locally first, reporting any failure instead of fixing other members' code.
- **Result obtained:**
  - `.githooks/` (commit-msg, pre-commit, pre-push), `.claude/` (prompt-logging and git guard hooks, `/start-task`, `/open-pr`), `.github/workflows/conventions.yml`, the PR template, `CLAUDE.md`, `CONTRIBUTING.md`, `scripts/setup-github.sh` and this file.
  - [`docs/SOLUTION_FIRST_APPROACH.md`](docs/SOLUTION_FIRST_APPROACH.md): proposed layers, ports, patterns, how to add a fifth variant, open questions. Nothing in it is decided.
  - "Testing (TDD)" section in `CLAUDE.md`; this grouped entry format and the matching `/open-pr` instructions.
  - [`docs/SPEC.md`](docs/SPEC.md): the requirements by statement section, each with an id, plus the points the statement leaves to the team; a "Specification" section in `CLAUDE.md`.
  - `.github/workflows/ci.yml`, `.nvmrc`, `ci` added to the required checks in `scripts/setup-github.sh`, and `CONTRIBUTING.md` listing both required checks. All commands passed locally (a first `npm ci` hit a transient network error).
- **Team modifications:** _Pending — to be completed by the author after reviewing the generated files._ On `chore/ci-pipeline`, the team asked for the same CI as the backend with typecheck instead of build, and for a report instead of a fix if other members' code failed (nothing failed); the team accepted, after review, the AI's extra `CONTRIBUTING.md` update.

### Entry 002 — Project scaffold and Clean Architecture structure

- **Dates:** 2026-11-27 → 2026-11-27 · **Authors:** Matias Leon · **Branches / PRs:** `chore/scaffold-expo-app`
- **Task:** Turn the decided stack into a runnable Expo project laid out by Clean Architecture rings, with a test that keeps dependencies pointing inward.
- **Tool:** Claude Code — Claude Opus 5.5
- **Prompts** (literal text in [`docs/ai-usage/prompts/matias-leon.md`](docs/ai-usage/prompts/matias-leon.md)):
  - 2026-11-27: suggest a Clean Architecture folder structure for the chosen stack, the commands to initialise the project, and the subfolders of `src/`; then deliver the proposal as a Markdown file.
  - 2026-11-27: run the initialisation, install the stack, create the folders (with `application/ports` split into `in` and `out`), add a first architecture test for the inward dependency rule, and document the structure mapping domain → entities, application → use cases, presentation and infrastructure → interface adapters.
  - 2026-11-27: split the work into small commits and add a shared Prettier configuration.
- **Result obtained:**
  - A Markdown proposal of the structure, the init commands and the open team decisions (not committed).
  - Expo SDK 58 app with expo-router and the stack dependencies, the `src/` ring folders, `tests/architecture/dependency-rule.test.ts`, and the "Architecture" and "Project structure" sections of the README.
  - `.prettierrc.json`, `.prettierignore`, Prettier wired into ESLint, `format` scripts and VS Code format-on-save settings.
- **Team modifications:** the AI proposed a single `application/ports/` folder; the team split it into `ports/in/` (driving ports) and `ports/out/` (driven ports).

### Entry 003 — Progress domain and driven ports

- **Dates:** 2026-11-28 → 2026-12-03 · **Authors:** Isabella Napolitano, Matias Leon · **Branches / PRs:** `feature/driven-ports` (#7), `refactor/progress-value-objects`, `refactor/simplify-domain` (#16), `refactor/generic-game-stats`, `feature/progress-models`
- **Task:** Model player progress with the sync merge rule shared with the backend, a minimal level definition, and the driven ports the use cases need (progress, levels, leaderboard, auth, clock, logger).
- **Tool:** Claude Code — Claude Opus 5.5
- **Prompts** (literal text in [`docs/ai-usage/prompts/isabella-napolitano.md`](docs/ai-usage/prompts/isabella-napolitano.md) and [`docs/ai-usage/prompts/matias-leon.md`](docs/ai-usage/prompts/matias-leon.md)):
  - 2026-11-28: plan, without code, `GameId`, `LevelRecord` and `PlayerProgress.merge()` (same rule as the backend), a minimal `LevelDefinition` and seven driven ports, with interface signatures and the list of merge tests.
  - 2026-11-28: split the auth inputs into register and login, trim the tests to the essential ones, then implement the plan with TDD.
  - 2026-11-28: add the negative high score and duplicate level cases to `PlayerProgress.create`, test first; leave `recordFor()` for later.
  - 2026-11-28: explain every file of the branch and one merge test, in Spanish, to defend it in class.
  - 2026-11-29: apply the agreed design to the progress code: value objects and the design rules, and remove the repeated stars logic.
  - 2026-12-01: explain how progress works and why the merge exists; then let the backend merge synced progress instead of the client.
  - 2026-12-01: type progress by the kind of game (`GameProgress<TProgress>`, `IProgressModel<TProgress, TStats>`) and ask what it changes for the application layer and the API leaderboard.
  - 2026-12-03: carry out phase 3 of the domain plan (concrete progress models); then regroup `levels/` and `progress/`, rename `TRecord` to `TStats`, rank level records with the stats' own `isBetterThan`, make `GameProgress` a bound, and merge PR #22 into this branch so both phases ship in one PR.
- **Result obtained:**
  - A plan with signatures and test list; three design questions put to the team (`GameId` model, difficulty type, empty load).
  - `src/domain/progress/` (`game-id`, `level-record`, `player-progress`, `progress-errors`, with tests), `src/domain/levels/level-definition.ts`, seven ports in `src/application/ports/out/`, and the "Progress and sync" README section.
  - The `PlayerProgress.create` validation and its two table cases.
  - An explanation of each file (what, example, why that layer) and of the AAA parts of the commutativity test (not committed).
  - A single `Stars` value object; `GameId` as a shared value object; `LevelId`, `LevelNumber`, `Difficulty` and `LevelState`; `LevelDefinition` as an abstract entity; `LevelRecord` and `PlayerProgress` holding value objects only; the unlock rule moved from `GetLevelsUseCase` to `PlayerProgress.stateOf()`; ports taking a `LevelNumber`; README and first approach updated.
  - An explanation of progress, the unlock rule and the sync merge; then `mergeProgress` and `ProgressMismatchError` removed, `IProgressGateway.sync` (`PUT /games/{gameId}/progress`) added and `SyncProgressUseCase` reduced to send the local progress and keep what the backend returns.
  - An impact analysis (application layer moderate, API progress JSON unchanged, game-wide ranking of level-based games to compute on the server); then `GameProgress<TProgress>`, `EndlessProgress`, `LevelProgress`, `IProgressModel` with `empty()`, and repositories, gateway and use cases typed by `TProgress`.
  - Four team decisions asked before coding, then, test first: `IComparable`, `HighScoreProgressModel`, `LevelProgressModel` over stats that extend `LevelRecord { number, state }`, the unlock rule as the `ILevelUnlockPolicy` strategy (`PreviousLevelCompletedUnlock`) injected into `GetLevelsUseCase`; after review, `levels/` holds only level definitions, `GameProgress` is `{ gameId }` extended by each progress shape, `empty(gameId)`, the record-order classes removed; PR #22 merged in with the README conflict resolved; README updated.
- **Team modifications:** the AI proposed a single `Credentials { username, password }`; the team split it into `RegisterInput { username, email, password }` and `LoginInput { email, password }` to match the backend. The team cut the 13 proposed merge tests down to 8, dropping the associativity test and repeated cases. The team chose a branded open `GameId`, `'easy' | 'medium' | 'hard'` difficulty and an empty `PlayerProgress` on load, asked for the `create()` validations, and deferred `recordFor()` until `GetLevels` needs it. On the second branch the team chose which divergences from the design to fix (value objects, the unlock rule in the aggregate, `LevelDefinition` as an entity, ports with `LevelNumber`) and identified `LevelRecord` by `LevelNumber` instead of the design's `LevelId`, to match the backend's progress JSON. The team questioned why the client merged progress and chose to let the backend's PUT merge it, so the rule exists only once. The team asked for progress typed by the kind of game (`GameProgress<TProgress>`, `IProgressModel<TProgress, TStats>`) and chose that the server computes the game-wide ranking of the level-based games. For phase 3 the team rejected the AI's recommended injected comparator and level parameter: stats rank themselves (`IComparable`, dropping the plain-data rule) and level stats extend a `LevelRecord` without `TStats`; it asked for swappable unlock and record-ranking strategies. In review it moved all progress types from `levels/` to `progress/`, renamed `TRecord` to `TStats`, replaced the record-order strategy with the stats' own `isBetterThan`, and made `GameProgress` a bound (`{ gameId }`) each progress shape extends instead of a wrapper. It then asked to merge PR #22 into this branch and ship both phases in one PR.

### Entry 004 — Application use cases

- **Dates:** 2026-11-28 → 2026-12-02 · **Authors:** Isabella Napolitano · **Branches / PRs:** `feature/account-use-cases`, `feature/match-use-cases`
- **Task:** Add the `IUseCase` input port and the use cases that do not need the game engine (levels, sync, leaderboard, login, register), then the match use cases over the engine (start, apply move, undo, redo, save progress), all generic over the game, with hand-written fakes for the ports.
- **Tool:** Claude Code — Claude Opus 5.5
- **Prompts** (literal text in [`docs/ai-usage/prompts/isabella-napolitano.md`](docs/ai-usage/prompts/isabella-napolitano.md) and [`docs/ai-usage/prompts/matias-leon.md`](docs/ai-usage/prompts/matias-leon.md)):
  - 2026-11-28: plan, without code, `IUseCase<TIn, TOut>`, five use cases (`GetLevels` with `recordFor()`, `SyncProgress` with two progress repositories, `GetLeaderboard`, `Login`, `Register`) and hand-written fakes, with signatures and 2–3 tests each; then implement it with TDD.
  - 2026-11-28: define typed `InvalidCredentialsError` and `AccountAlreadyExistsError` in the auth port, throw them from the fake and assert the error type in the tests.
  - 2026-11-28: explain each use case, its constructor-injected ports, the SOLID principle behind it, what a fake is, and the sync test with the server down, in Spanish, to defend it in class.
  - 2026-12-02: plan, then implement with TDD, `StartGame`, `ApplyMove`, `UndoMove`, `RedoMove` and `SaveProgress` over `IGameVariantFactory` and `IMatch`, with given inputs, ~10 essential tests on the fake variant, one commit per use case, no domain changes, and a README section; the plan must give each generic signature and list what in the domain does not fit.
  - 2026-12-02: explain in Spanish, to defend it in class, each match use case, why each takes only `IUndoable` or `IPlayable` (ISP), why `SaveProgress` calls `finalStats()` once, and what each test proves.
- **Result obtained:**
  - A plan with signatures and 13 tests; `PlayerProgress.recordFor()`, `src/application/ports/in/use-case.ts`, five use cases in `src/application/use-cases/` with tests, and six fakes in `tests/fakes/`.
  - `src/application/ports/out/auth-errors.ts`, the documented error contract on `IAuthGateway`, and the updated fake and tests.
  - An explanation of the use cases, DIP/OCP/LSP/SRP/ISP, fakes versus mocks and the sync failure test (not committed).
  - A plan with the generic signatures and five open domain points (played level and outcome not reaching `IProgressModel.record`, no "is over" on `IMatch`, saving on defeat in the endless games, level passing untested); five use cases in `src/application/use-cases/` with 10 tests, and a "Use cases" section in the README.
  - An explanation of the match use cases, ISP, the single `finalStats()` call and the 10 tests (not committed).
- **Team modifications:** the team fixed the scope before any code: five use cases, `recordFor()` added only now, two `IProgressRepository` injected into `SyncProgress`, 2–3 essential tests per use case and fakes in `tests/fakes/`. The AI left auth failures as plain `Error` and flagged it as a team decision; the team chose typed `InvalidCredentialsError` and `AccountAlreadyExistsError` in the port, with a taken username also rejected on registration.
  For the match use cases, the team fixed the scope before any code: the five use cases and their inputs, `StartGame` receiving the `LevelDefinition` from `GetLevels` instead of a level number, Undo and Redo as two classes instead of one with a direction flag, `SaveProgress` calling `finalStats()` once, returning those stats and not syncing, no changes to domain or infrastructure, and 2–3 essential tests per use case. The team accepted the AI's proposal of typing Undo/Redo with `IUndoable` and ApplyMove/SaveProgress with `IPlayable` instead of `IMatch` (ISP). The team chose not to add a test for level passing, to avoid changing the fake variant shared with the domain owner. Before the PR, Isabella reviewed the code and checked that the `SaveProgress` and `StartGame` tests fail when the behaviour they cover is broken. The open domain points (played level and won/lost in `TStats`, no "is over" on `IMatch`) were left as questions for the domain owner.

### Entry 005 — AOP aspects over the use cases

- **Dates:** 2026-11-28 → 2026-11-28 · **Authors:** Isabella Napolitano · **Branches / PRs:** `feature/use-case-aspects`
- **Task:** Separate cross-cutting concerns from business code (SPEC AOP-01 to AOP-05) with decorators over the generic `IUseCase`, without an AOP library.
- **Tool:** Claude Code — Claude Opus 5.5
- **Prompts** (literal text in [`docs/ai-usage/prompts/isabella-napolitano.md`](docs/ai-usage/prompts/isabella-napolitano.md) and [`docs/ai-usage/prompts/matias-leon.md`](docs/ai-usage/prompts/matias-leon.md)):
  - 2026-11-28: plan, without code, `UseCaseDecorator`, a `LoggingDecorator` (name, duration with `IClock`, outcome, rethrow, no passwords or tokens) and an `AuthorizationDecorator` (`NotAuthenticatedError` without a session), with a test wrapping `SyncProgressUseCase` with both and the README AOP section; then implement it with TDD and only green commits.
  - 2026-11-28: explain AOP, the Decorator pattern and OCP/SRP/DIP, both decorators with an example, why logging goes outermost and what the combined test proves, in Spanish, to defend it in class.
- **Result obtained:**
  - A plan with signatures and 6 tests; `src/application/aspects/` (`use-case-decorator`, `logging-decorator`, `authorization-decorator`, `not-authenticated-error`, with tests), the `FakeClock`, `RecordingLogger` and `StubUseCase` fakes, `tests/integration/use-case-aspects.test.ts` and the "AOP" README section.
  - An explanation of AOP, Decorator, the SOLID principles involved, the composition order and the integration test (not committed).
- **Team modifications:** The team fixed the scope in the prompt: two aspects (logging and authorization) as decorators over `IUseCase` with no AOP library, never logging passwords or tokens, no existing use case modified, a test wrapping `SyncProgressUseCase` with both decorators, and the README AOP section. The AI planned separate commits for failing tests; the team required every commit to hold tests with their code and a green suite. The team reviewed and accepted the AI's proposals to log only the error class name, to pass the use case name explicitly (class names are minified in production) and to put logging outermost.

### Entry 006 — Domain model design with DDD tactical patterns

- **Dates:** 2026-11-27 → 2026-11-30 · **Authors:** Matias Leon · **Branches / PRs:** `docs/ddd-domain-model`, `refactor/simplify-domain`
- **Task:** Settle the domain contracts so domain and application can be built in parallel, review the first-approach design, and model the domain with DDD tactical patterns before coding the engine.
- **Tool:** Claude Code — Claude Opus 5.5
- **Prompts** (literal text in [`docs/ai-usage/prompts/matias-leon.md`](docs/ai-usage/prompts/matias-leon.md)):
  - 2026-11-27: which domain contracts must exist so the application layer is not blocked, and what exactly `GameId` is.
  - 2026-11-28: clarify six points of the first approach (`validMoves`, `pause`/`snapshot`, who calls `IPieceSource`, where `MoveCommand` and `CommandHistory` live, how the variant factory works, why the application would use `HexCoord`).
  - 2026-11-28: apply the resulting proposals except the DIP one, and apply DDD tactical patterns with no loose primitives in the domain (only inside value objects; the outer layers may use them).
  - 2026-11-28: align the README with the `presentation/` and `infrastructure/` folders, drop the SOLID examples from the spec, create the new folders and commit on a new branch.
  - 2026-11-30: drop DDD tactical patterns to simplify the domain while keeping the statement's patterns, Clean Architecture and AOP; use string enums instead of unions of string literals.
- **Result obtained:**
  - A list of the domain contracts the application consumes, a delivery order, and an explanation of `GameId` with typing options (not committed).
  - Answers to the six points, with three issues found: `validMoves` has no consumer, stateful piece sources break rule purity and undo, and the factory interface hides shared state (not committed).
  - [`docs/SOLUTION_FIRST_APPROACH.md`](docs/SOLUTION_FIRST_APPROACH.md) section 3.0 (value objects, entities, aggregates, domain events, domain services); `validMoves` replaced by a protected `hasAnyValidMove`; pure piece sources with a `SourceCursor` in the state; a counter-based `IRandom`; `TurnResult` as accepted/rejected; a factory that receives a `Seed`; five new open questions.
  - README project structure with `domain/shared`, `hex`, `presentation/viewmodel`, `presentation/variants`, `infrastructure/system` and `VariantModule` in `main/`; the first-approach layout aligned with it; `docs/SPEC.md` SOLID table without examples; the new folders with `.gitkeep`.
  - A design doc and plan ([`docs/superpowers/specs/2026-11-30-simplify-domain-design.md`](docs/superpowers/specs/2026-11-30-simplify-domain-design.md)); value objects replaced by primitives, string enums (`GameStatus`, `LevelState`, `Difficulty`, `RejectionReason`) and interfaces; progress rules as pure functions; README and first approach marked superseded.
- **Team modifications:** The team rejected the AI's proposal to change the DIP example (`IPieceSource` used by the use cases) to match the design: it only illustrates depending on interfaces instead of concrete implementations. The team added the rule that the domain uses DDD tactical patterns and holds no loose primitives, which the AI had not proposed. The team asked to remove the statement's SOLID examples from the spec to avoid confusion and contradictions, keeping only the principles. The team later dropped DDD tactical patterns to simplify the domain, keeping the statement's patterns, Clean Architecture and AOP, and chose string enums over unions of string literals.

### Entry 007 — Generic engine

- **Dates:** 2026-11-28 → 2026-12-03 · **Authors:** Matias Leon · **Branches / PRs:** `feature/generic-engine` (#12), `refactor/engine-single-entry-point`, `refactor/simplify-domain` (#16), `refactor/generic-game-stats` (#17), `refactor/single-match-interface` (#18), `feature/hex-geometry` (#19), `feature/counter-based-random` (#22, shipped through `feature/progress-models`), `refactor/engine-turn-and-scoring`
- **Task:** Build, with TDD and DDD tactical patterns, the part of the generic engine the application layer needs (start a match, play a move, undo and redo, save progress), so the use cases can be written in parallel.
- **Tool:** Claude Code — Claude Opus 5.5
- **Prompts** (literal text in [`docs/ai-usage/prompts/matias-leon.md`](docs/ai-usage/prompts/matias-leon.md)):
  - 2026-11-28: following the first approach, develop the generic engine of the domain with TDD and DDD tactical patterns, without going into `IGameRules`, only what unblocks the application layer.
  - 2026-11-28: explain who runs the scoring policy and what `points` and `finalScore` do.
  - 2026-11-28: ask whether `GameStatus` and the lifecycle could be unified, and point out that `canUndo` and `canRedo` have no consumer; then apply the unification inside the engine.
  - 2026-11-28: point out that the application could play a move in two ways (`CommandHistory.run` or `GameEngine.submitMove`); then apply option A (the engine owns the history), document its ISP cost, log the mistake as an AI failure, and check that the implementation offers only one way to do each thing.
  - 2026-11-28: say that `CommandTarget` makes the undo design hard to follow; then replace Command with Memento, and soften the "one way to do each thing" rule because the AI applies corrections too rigidly.
  - 2026-11-30: `GameEngine` must not implement `IUndoable` (ISP); choose the Decorator and give Hexa Merge redo too.
  - 2026-12-01: review the result: one `TurnResult` instead of `instanceof`, a lifecycle that changes itself, undo only while playing, `Score` as a value object, why `finalScore` needs the elapsed time, why `NewMatch` exists, and the seed out of `createMatch`.
  - 2026-12-01: rethink score and progress so the two kinds of game are not forced into one type; then remove the lifecycle, let the rules end the match, and keep generic `TStats` in the scoring policy with the time read from a clock in the domain.
  - 2026-12-01: drop `NewMatch` so the application plays one generic match without knowing whether it can undo; keep `IUndoable` apart, hide (not disable) the undo and redo buttons while they cannot be used; then split `IPlayable` and `IMatch` into their own files and document the ISP trade-off.
  - 2026-12-01: report the status of the domain layer, write a local (uncommitted) plan to finish it, and start with phase 1, the hexagonal geometry; then ask why `linesAlong` takes a direction instead of an axis.
  - 2026-12-02: continue the domain plan through phase 2 (random generator, pieces, piece sources, bounded generic); then move the merge to the Hexa Merge variant and bound the draw cursor so a variant without randomness takes no seed.
  - 2026-12-03: review the engine after Hexa Merge: score from the events alone, drop `isValid` so `playTurn` validates, drop `TurnResult` for the `Turn`, and no loose `export function` in the domain; then implement it in a refactor stacked on the Hexa Merge pull request.
- **Result obtained:**
  - Test-first value objects in `src/domain/shared/`, `HexCoord` and a minimal `HexBoard`, `GameEngine` with its lifecycle (State), scoring (Strategy), snapshots and domain events (Observer), `MoveCommand` and `CommandHistory`, `GameResult` and `IProgressModel`, `IGameVariantFactory` with `BaseVariantFactory.createEngine`, the fake variant in `tests/fakes/fake-variant.ts`, and the README "Generic engine" section. A mutation check showed `toEqual` ignored event classes; the tests use `toStrictEqual`.
  - An explanation of the scoring flow through the engine (not committed).
  - The engine keeps only its lifecycle state, each state exposing its `GameStatus`; two tests pin the paused behaviour.
  - Three options with trade-offs; then `GameEngine` owns `CommandHistory` and implements `IUndoable`, `snapshot`/`restore` are private, the factory only exposes `gameId`, `createEngine` and `createProgressModel`, `Score.zero` and `Points.none` were removed, and `tests/architecture/single-entry-point.test.ts` fails if an engine is built or its internals imported outside `src/domain/engine/`. The ISP cost is in the README and the first approach.
  - An explanation of `CommandTarget` versus `MoveCommand`, then undo rewritten as a Memento: `SnapshotHistory` keeps before/after snapshots and the engine restores them; `MoveCommand`, `CommandHistory` and `CommandTarget` were deleted, with the same behaviour tests green. The rule was reworded in this file, the README and the first approach.
  - `UndoableMatch` (Decorator) with `IMatch`, `IRestorable` and `createMatch` returning `{ match, undo }`; the engine keeps no history; the single-entry-point test extended to the decorator.
  - `TurnResult` with `accepted()`/`ifAccepted`, a `Lifecycle` State context whose finished states publish `GameWon`/`GameLost`, `canRestore()` true only while playing, the `Score` value object, `createMatch(bus, level?)` with the seed in the factory constructor, and answers on `elapsedMs` (FIT-06) and `NewMatch` (ISP without type checks).
  - A proposal with generics per kind of game and two ways to keep the stats (stateful or immutable), then a review of the team's design with five adjustments; then `IGameRules.canContinue` and `Turn`, the engine validating before `playTurn`, `GameWon`/`GameLost` from the rules, `IScoringPolicy<TState, TStats>` (`initialStats`, `update`, `final`), `IClock` in the domain, snapshots of state and stats, and `Lifecycle`, `GameStatus`, `Score`, `FinalScore` and `GameResult` removed.
  - Every factory returns an `UndoableMatch` as `IMatch` (`IPlayable` + `IUndoable`), with an undo limit of 0 where there is no undo, and `NewMatch` is gone; `IPlayable` lives in `playable.ts` and `IMatch` in `match.ts`; the ISP trade-off is documented on `IMatch` and in the README.
  - `HexDirection` (6 directions and one per axis), `HexCoord` neighbours, distance and 60° rotation, `HexagonShape` and `FigureShape`, `HexBoard.neighbors` and `HexBoard.linesAlong` (Iterator, ordered in the direction, split at gaps), test first, and the README "Hexagonal board" section; an explanation that a direction also fixes the order a Hexa Merge slide needs.
  - Options with trade-offs for each open decision, then, test first: the pure `IRandom` port (`at(seed, draw)`) and `CounterBasedRandom` (SplitMix step and MurmurHash3 finalizer, sources cited); `Piece` (canonical polyhex: rotate, place, compare by shape); `IPieceSource<TPiece, TCursor extends DrawCursor>` with `FixedPieceSource` and `RandomPieceSource` (weighted catalogue, `SeededDrawCursor`); `IMergeable<T>` and `slideAndMerge` in `src/domain/variants/hexa-merge/`; `tests/fakes/fake-random.ts`; README updated.
  - An opinion and verdict per point (with the ENG-06 deviation flagged), then: `IGameRules.playTurn` returns `Turn | undefined` and `isValid` is gone; `submitMove` and `ApplyMoveUseCase` return that `Turn` and `TurnResult`/`RejectionReason` are deleted; `IScoringPolicy<TStats>.update(stats, events)`; `slideAndMerge` became the `LineSlider` class; README and CLAUDE.md updated, tests rewritten first.
- **Team modifications:** The team limited the scope to what unblocks the application layer, leaving `IGameRules` without detail (no `BaseGameRules`, piece sources or variants). The team proposed unifying `GameStatus` and the lifecycle; the AI argued for keeping `GameStatus` as the value the rules and results carry, and the team accepted deriving the engine's status from its lifecycle state instead. The team pointed out that `canUndo` and `canRedo` have no consumer yet; they were kept for the future view model. The team found, in review, that the AI's engine had two ways to play a move, chose option A among the three the AI laid out, and asked to check the whole implementation for other duplicate paths. The team found the resulting `CommandTarget` convoluted and chose Memento over keeping Command with a renamed receiver. The team also judged that the AI had turned the "one way" correction into too rigid a rule (for example, removing `Score.zero`) and asked to soften it. The team found that `GameEngine` implementing `IUndoable` broke ISP and the documented exception was not justified; it chose the Decorator among the three options and gave Hexa Merge redo too. In review it asked for one `TurnResult` instead of `instanceof`, the lifecycle as a State context that changes itself, undo only while playing (`canRestore`), `Score` as the one value object, and the seed injected through the factory constructor instead of `createMatch`. The team found that one score type forced both kinds of game into the same shape (nullable stars, optional level) and designed the replacement: no lifecycle or pause (not a requirement), rules that say whether the match can continue and announce its end among their events, the engine validating before playing, and generic `TStats` kept by the scoring policy (`initialStats`, `update`, `final`) with the elapsed time read from a clock in the domain. Of the AI's adjustments it accepted dropping `GameStatus`, storing the start time instead of the elapsed time, and undo subtracting moves. The team asked for one match type without `NewMatch`, so the application never checks whether a variant can undo; kept `IUndoable` as its own interface; chose to hide the undo and redo buttons instead of disabling them (so they do not show in Hexa Fit before the first move); and asked to split `IPlayable` and `IMatch` into their own files and to document undo on every match as a deliberate ISP trade-off that keeps one generic engine. The team questioned why `linesAlong` takes a direction instead of an axis and whether `HexDirection` should map a direction to its axis; after the AI explained that a direction also fixes the order Hexa Merge needs, the team kept the direction and added no axis type yet. For phase 2 the team chose a pure generator whose seed and draw count live in the state over a stateful one, so Hexa Merge's undo cannot re-roll the new tile; one piece-source abstraction for the four variants over sources only for polyhexes; and `IMergeable` with a generic slide now, accepting a `NumberTile` class instead of a bare `number`. It then asked to move the merge from the engine to the Hexa Merge variant, and proposed bounding the draw cursor so only random sources require a seed and Hexa Fit carries none; the AI kept the name `DrawCursor` (rejecting `Drawable`, which would describe the piece) and added `SeededDrawCursor`. Reviewing Hexa Merge, the team proposed scoring from the events alone, accepting that `IScoringPolicy` no longer takes ENG-06's `TState`; removing `isValid` so validating and playing cannot disagree (Hexa Merge computed the slide twice); removing `TurnResult` and returning the `Turn`; and banning loose `export function`s in the domain, so behaviour always lives in a class.

### Entry 008 — Navigation, home screen and i18n

- **Dates:** 2026-12-02 → 2026-12-02 · **Authors:** Isabella Napolitano · **Branches / PRs:** `feature/home-and-game-selection`
- **Task:** Build the app's navigation: the home screen with the game selector (FUN-01), the routes it leads to with placeholder screens, and Spanish/English support (FUN-11), with the essential UI and navigation tests (TST-10, TST-11).
- **Tool:** Claude Code — Claude Opus 5.5
- **Prompts** (literal text in [`docs/ai-usage/prompts/isabella-napolitano.md`](docs/ai-usage/prompts/isabella-napolitano.md)):
  - 2026-12-02: plan the home screen with the game selector, the game list built in `main/` and passed to the screen, navigation by `hasLevels`, thin routes with placeholder screens, i18n with the device language and Spanish fallback, and 3–4 essential tests; report files and layers, how the list reaches the screen and any clash with the spec or the configuration.
  - 2026-12-02: change the plan so the language test also covers `'en'` and `'es'`, and `Language` is a string enum; then implement it.
  - 2026-12-02: explain in Spanish, simply, how the game list reaches the screen without breaking the dependency rule, why the route depends on `hasLevels`, how i18n works and what each test proves.
- **Result obtained:**
  - A plan with the files per layer, the list flowing app → main → presentation as a prop, four tests, and the notes on typed routes, jest-expo and TST-11.
  - Five commits: `Language` and `resolveLanguage` with an i18next instance and es/en locales; `GameOption` and `HomeScreen` with three `renderRouter` tests (using game ids that are not variants, so the route can only come from `hasLevels`); placeholder settings, levels and match screens; `main/games.ts` and the routes in `src/app/`; and the README "Navigation and the game selector" section. Typecheck also checked against the generated typed routes.
  - An explanation in Spanish of the dependency flow, the `hasLevels` decision, i18n and each test (not committed).
- **Team modifications:** The team fixed the scope before any code: one home screen with the game selector (FUN-01); the game list built in `main/` and passed to the screen, so presentation never imports main and a fifth game is one entry; navigation decided by `hasLevels`, never by the game id; thin routes with placeholder screens; i18n from the start with Spanish as the fallback; and 3–4 essential tests that find elements by text or role. Reviewing the plan, the team saw that the language test only covered unsupported languages, so a `resolveLanguage` that always returned Spanish would pass; it asked for the `'en'` and `'es'` cases, and for `Language` as a string enum, following the team convention. Before the PR, Isabella reviewed the code: the suite, typecheck, lint and an Android bundle pass, and the tests fail when the language rule, the `hasLevels` navigation or the received game list is broken.

### Entry 009 — Game variants

- **Dates:** 2026-12-03 → 2026-12-03 · **Authors:** Matias Leon · **Branches / PRs:** `feature/hexa-merge` (#24), `refactor/engine-turn-and-scoring`
- **Task:** Build each puzzle variant on the generic engine (phase 4 of the domain plan), starting with Hexa Merge (MRG-01…09).
- **Tool:** Claude Code — Claude Opus 5.5
- **Prompts** (literal text in [`docs/ai-usage/prompts/matias-leon.md`](docs/ai-usage/prompts/matias-leon.md)):
  - 2026-12-03: continue with phase 4, activity 4.1 (Hexa Merge), in a pull request stacked on #23.
  - 2026-12-03: review Hexa Merge: group the factory's constants (perhaps a `TOptions` generic), take the game id from one place, explain the slide and `TilesMerged`, and separate `TileDrop`'s two draws; then implement it with the engine refactor.
- **Result obtained:**
  - Four questions on the open decisions (target tile, 2 vs 4 odds, where each match's seed comes from, which match is best), then, test first: `NumberTile` (implements `IMergeable`), `SlideMove`, `MergeState` (board plus seeded draw cursor), `TileDrop`, `MergeRules` (slide every line, drop a tile, win at the target, lose with no slide left, reject a slide that changes nothing), the `TilesMerged` event, `MergeScoring` and `MergeStats` (`IComparable`), `HexaMergeFactory` (`undoLimit = 1`) and the `ISeedSource` port; README "Hexa Merge" section.
  - An explanation of the slide and the merge (several merges per slide), then: `MergeConfig` with `DEFAULT_MERGE_CONFIG` in the factory's constructor instead of a generic of the abstract factory (ENG-09); the `HEXA_MERGE` id constant read by the factory and `src/main/games.ts`; `TileDrop` drawing the cell from a `RandomPieceSource` of the empty cells, so it never reads the cursor.
- **Team modifications:** The team decided the open points of section 16: the target tile is 2048; a new tile is a 2 with 75 % chance and a 4 with 25 %, departing from the AI's suggested 90/10; the seed of each match comes from an `ISeedSource` port injected into the factory, over `IClock.now()` or a seed derived from a base seed; and the best match is the one with the higher score. The team asked to review the code before opening the pull request. In that review it proposed a `TOptions` generic for the factory's constants and accepted a plain config passed to the concrete factory instead; asked for the game id to come from a single place; and found that `TileDrop` mixed the piece source with reading the cursor by hand.

## Critical Evaluation

_To be completed before the final release._

- **Approximate percentage of code written with AI assistance:**
- **Cases where the AI produced incorrect or suboptimal results, and how they were detected and fixed:**
  - 2026-11-21: the first version of the `commit-msg` hook let an invalid commit through on Windows when the output of git was piped (`git commit ... | head`). The verification run exposed it; fixed in `fix(git): keep hooks failing when their output pipe is closed`.
  - 2026-11-27: `npx expo install <packages> -- --save-dev`, run from Git Bash on Windows, put Jest and Prettier in `dependencies` instead of `devDependencies`. Detected by reading `package.json` after the install; the packages were reinstalled with `npm install -D` before committing.
  - 2026-11-28: the AI designed and implemented the generic engine with **two ways to play a move**: `CommandHistory.run(new MoveCommand(move, engine))` and `GameEngine.submitMove(move)`, with `snapshot()` and `restore()` public. A move played through the engine directly skipped the undo history, so a later undo could wipe it out, and every use case had to branch on whether the variant has undo. The AI also left the factory's `createRules`, `createScoring` and `createInitialState` public, a second way to assemble an engine. The tests passed because each path was tested on its own. **Detected** by the team in review, not by the AI. **Fixed** in `refactor(engine): make the engine the only way to play, undo and redo a move` and the commits after it, with an architecture test that keeps it fixed. **Lesson for future prompts:** when two public paths can change the same aggregate state and one of them skips an invariant (here, recording the move for undo), keep only the one through the aggregate root. Two ways to build the same value (`Score.of(0)` and a `Score.zero` constant) are harmless and need no fix. A first over-correction removed such constants and wrapped undo in a Command with a receiver object; the team found it too rigid and convoluted, and it was simplified to a Memento.
- **Team reflection on the impact of AI on productivity and code quality:**
