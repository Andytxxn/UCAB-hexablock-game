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
  repositories, the level source, the API client, the clock and the random generator. `infrastructure/`
  implements them.

Driven ports today: `IProgressRepository`, `ILevelRepository`, `ILeaderboardGateway`, `IAuthGateway`,
`IAuthSession`, `IClock` and `ILogger`. Every I/O operation returns a `Promise`; `IClock` and `ILogger` are
synchronous.

### Progress and sync

`PlayerProgress` (`src/domain/progress/player-progress.ts`) is the aggregate root of a player's progress in
one game; `LevelRecord` holds the best result on one level. Both are immutable and validate on creation
(stars are integers from 0 to 3, scores are never negative).

`PlayerProgress.merge(other)` is the sync conflict rule and **must stay identical to the backend's**:

- `highScore`: the higher one.
- Per level: the higher `stars`, the higher `bestScore`, and `completed` if it is true on either side.
- A level present on one side only is kept.

Every field is a maximum (or an OR), so the merge is commutative (local/remote order does not matter),
idempotent (syncing twice changes nothing), and `PlayerProgress.empty(gameId)` is its identity. Merging
progress of two different games throws `ProgressMismatchError`.

`GameId` (`src/domain/progress/game-id.ts`) is a **branded string**, created with `toGameId()`. The domain
only checks its format (lowercase kebab-case). Which ids exist (`hexa-lines`, `hexa-fit`, `hexa-sort`,
`hexa-merge`) is decided by the variant modules registered in `main/`, so a fifth variant needs no domain
change. Trade-off: there is no compile-time exhaustiveness over the ids, so the registry catches an unknown
but well-formed id at runtime.

`LevelDefinition` (`src/domain/levels/level-definition.ts`) is an interface, not the abstract class of the
first approach: it has no behaviour, and each variant's level type extends it.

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
│   ├── domain/                 # Entities
│   │   ├── engine/             #   HexBoard<TCell>, GameEngine, IGameRules, IPieceSource, IScoringPolicy,
│   │   │                       #   hex coordinates, IVariantFactory (Abstract Factory)
│   │   └── variants/           #   one folder per variant, each implementing the engine interfaces
│   │       ├── hexa-lines/
│   │       ├── hexa-fit/
│   │       ├── hexa-sort/
│   │       └── hexa-merge/
│   ├── application/            # Use cases
│   │   ├── use-cases/          #   generic use cases (start match, play move, save progress, load level...)
│   │   ├── ports/
│   │   │   ├── in/             #   driving ports
│   │   │   └── out/            #   driven ports
│   │   └── aspects/            #   AOP: decorators over the use cases (logging, authorization)
│   ├── infrastructure/         # Interface adapters — driven side
│   │   ├── persistence/        #   Drizzle schema, SQLite and in-memory repositories
│   │   ├── levels/             #   loads level files from assets/levels and validates them with zod
│   │   ├── api/                #   HTTP client for UCAB-hexablock-api
│   │   └── audio/              #   expo-audio adapter
│   ├── presentation/           # Interface adapters — driving side
│   │   ├── screens/            #   shared screens, no conditionals on the variant
│   │   ├── components/         #   hex board (react-native-svg), pieces, buttons
│   │   ├── hooks/              #   bridge between the use cases and React
│   │   ├── i18n/               #   i18next setup and locales/ (es, en)
│   │   └── theme/
│   └── main/                   # Frameworks & drivers — composition root: variant registry and dependency wiring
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

Unit tests live next to the code they test (`*.test.ts`). Adding a fifth variant means adding a folder under
`domain/variants/` with its factory and registering it in `main/`; no other layer changes.
