# HexaBlock Suite — Game specification

Requirements of the mobile client, taken from the project statement (v1.0, 2026-10-23).

This file says **what** must be built. **How** it is built is decided elsewhere:

| Document | Holds |
| --- | --- |
| `CLAUDE.md` | Stack, commands and working rules (TDD, git workflow, AI usage) |
| `README.md` | What is actually built: architecture, structure, patterns in use |
| `docs/SOLUTION_FIRST_APPROACH.md` | A non-binding design proposal. Nothing in it is decided |
| `docs/SPEC.md` in `UCAB-hexablock-api` | Requirements of the backend |

How to read it:

- **must** is required by the statement. **Recommended** is suggested by it. Section 16 lists what the
  statement leaves to the team.
- Class and interface names are the statement's own and are **indicative**: the team may rename them.
- Every requirement has an id (`ENG-03`, `FUN-06`). Cite the ids in plans and pull requests.
- `§` refers to a section of the statement.

## Index

1. [Product](#1-product-2)
2. [Variants](#2-variants-1)
3. [Generic engine and extensibility](#3-generic-engine-and-extensibility-31)
4. [SOLID](#4-solid-32)
5. [Design patterns](#5-design-patterns-33)
6. [Clean Architecture](#6-clean-architecture-34)
7. [AOP](#7-aop-35)
8. [Testing](#8-testing-36)
9. [Functional requirements](#9-functional-requirements-51)
10. [Backend the app depends on](#10-backend-the-app-depends-on-52)
11. [Diagrams](#11-diagrams-4)
12. [README](#12-readme-61)
13. [Git](#13-git-2-62)
14. [AI usage](#14-ai-usage-7)
15. [Deliverables and team](#15-deliverables-and-team-8-9)
16. [Left to the team](#16-left-to-the-team)
17. [References](#17-references-10)

## 1. Product (§2)

HexaBlock Suite is a mobile application with four casual puzzle games played on boards of hexagonal
cells. All four share the board; each one has its own mechanics (placement and resolution rules) and
dynamics (match flow, win and lose conditions, scoring).

| Id | Requirement |
| --- | --- |
| PRD-01 | One single mobile application contains the four variants |
| PRD-02 | The app is built on a **generic game engine** that models what is common once and lets new variants be added without modifying existing code |
| PRD-03 | Two independent repositories: the game (engine, four variants, screens) and the backend (REST API for users, progress, scores and level definitions of every variant) |
| PRD-04 | Both repositories are on GitHub, with protected branches, pull requests and a clean, semantic commit history |
| PRD-05 | The language must support generic programming (generics / templates) |
| PRD-06 | **One engine, not four games.** Four independent modules that repeat the board, the rendering, the persistence or the match flow do not meet the requirements on generics, SOLID and architecture, even if the four games work |

## 2. Variants (§1)

### 2.1 Hexa Lines — endless match (§1.1)

| Id | Rule |
| --- | --- |
| LIN-01 | Hexagonal board of radius 4 (61 cells) |
| LIN-02 | A tray offers 3 pieces. Pieces are polyhexes of 1 to 5 cells |
| LIN-03 | The player drags a piece to any free position where it fits completely. There is no gravity |
| LIN-04 | Completing a line on any of the 3 axes of the board clears that line and scores points |
| LIN-05 | Several lines cleared at once produce combos |
| LIN-06 | When the 3 pieces are used, a new tray is generated |
| LIN-07 | The match ends when none of the available pieces fits on the board |
| LIN-08 | Score: cells placed + bonus per line + multiplier for combo and streak |

### 2.2 Hexa Fit — exact-fit levels (§1.2)

| Id | Rule |
| --- | --- |
| FIT-01 | Each level defines a closed figure (an arbitrary set of hexagonal cells) and a fixed set of pieces whose total area equals the area of the figure |
| FIT-02 | The player must place all the pieces inside the figure with no gaps and no overlaps |
| FIT-03 | Pieces can be rotated in multiples of 60° |
| FIT-04 | Victory: the figure is completely covered |
| FIT-05 | There is no defeat. The player can remove and relocate pieces freely (undo / redo) |
| FIT-06 | Score per level: stars according to the number of moves and the time |
| FIT-07 | At least 15 hand-designed levels, with progressive difficulty |

### 2.3 Hexa Sort — stacking and merging by colour (§1.3)

| Id | Rule |
| --- | --- |
| SRT-01 | Small hexagonal board of radius 2 (19 cells). Each cell can hold a stack of coloured tokens |
| SRT-02 | The player places the stack offered by the tray on an empty cell |
| SRT-03 | After the placement, tokens of the same colour on top of adjacent stacks are transferred to the stack that has more tokens of that colour, in cascade, until no more moves are possible |
| SRT-04 | A stack that reaches 10 tokens of the same colour is removed from the board and counts as one goal met |
| SRT-05 | Victory: reach the number of goals of the level |
| SRT-06 | Defeat: the board fills up with no valid moves |
| SRT-07 | At least 10 hand-designed levels, with progressive difficulty (§5.1) |

### 2.4 Hexa Merge — numeric merge in 6 directions (§1.4)

| Id | Rule |
| --- | --- |
| MRG-01 | Hexagonal board of radius 2 with numeric tiles (powers of 2) |
| MRG-02 | The player slides in one of the 6 directions. All tiles move until they reach the edge |
| MRG-03 | Two equal tiles that collide merge into one tile with double the value |
| MRG-04 | After each valid move a new tile (2 or 4) appears on a random empty cell |
| MRG-05 | Victory: the target tile appears (for example 2048) |
| MRG-06 | Defeat: no move is left that changes the board |
| MRG-07 | Score: sum of the values produced by each merge |
| MRG-08 | Random generation must be injectable and reproducible (seed), so the game can be tested deterministically |
| MRG-09 | Undo of one move (§1.5, §5.1) |

### 2.5 What is common and what varies (§1.5)

The four variants share the hexagonal board, the geometry (axial coordinates, neighbourhood, rotation),
the rendering, the navigation and the persistence. They differ only in the table below. Telling apart
what is common from what varies is the core of the design.

| Dimension | Hexa Lines | Hexa Fit | Hexa Sort | Hexa Merge |
| --- | --- | --- | --- | --- |
| Cell content | Colour | Piece id | Stack of colours | Integer |
| Board shape | Hexagon, radius 4 | Arbitrary figure per level | Hexagon, radius 2 | Hexagon, radius 2 |
| Move type | Place piece | Place / remove / rotate piece | Place stack | Slide in a direction |
| Resolution rule | Clear lines on 3 axes | None (coverage validation) | Cascade transfer | Merge on collision |
| Piece source | Random generator | Defined by the level | Random generator | Random generator (2 / 4) |
| End of match | No piece fits | Figure covered | Goals met / board full | Target tile / no moves |
| Progress model | High score | Levels with stars | Levels | High score |
| Undo | No | Yes (unlimited) | No | Yes (1 move) |

## 3. Generic engine and extensibility (§3.1)

| Id | Requirement |
| --- | --- |
| ENG-01 | The engine is built with generic types parameterised by **cell content**, **move type** and **match state**. Each variant is an instantiation of the engine, not a copy |
| ENG-02 | `HexBoard<TCell>`: hexagonal board in axial coordinates `(q, r)` with configurable shape, neighbourhood, traversal by axes and rotation. Written once and reused by the four variants with `TCell` = `Color`, `PieceId`, `ColorStack` and `int` |
| ENG-03 | `IGameRules<TCell, TMove, TState>`: contract that defines the valid moves, applies a move, runs the resolution rule (lines, cascade, merge) and evaluates the end-of-match condition. Each variant implements it |
| ENG-04 | `GameEngine<TCell, TMove, TState>`: generic orchestrator of the match cycle (initialise, receive move, validate, apply, resolve, evaluate, notify). Independent of the variant and of the UI framework |
| ENG-05 | `IPieceSource<TPiece>`: abstraction of the piece source (seeded random generator, fixed list per level) |
| ENG-06 | `IScoringPolicy<TState>` and `IProgressModel`: interchangeable scoring policy and progress model (high score vs. levels with stars) |
| ENG-07 | **Bounded generics**: use bounds on the type parameters wherever the engine needs a capability of the content (for example `TCell: IMergeable<TCell>` for the merge in Hexa Merge). The README documents why each constraint was chosen |
| ENG-08 | `docs/EXTENSIBILITY.md` explains, step by step and with references to the real classes, which files would be **created** and which would **not be modified** to add a fifth variant (for example Hexa Fill: painting cells under constraints) |
| ENG-09 | A small rule variation (a new board size, a different scoring policy, a new piece shape) must be implementable in new classes or in configuration only, **without touching the engine**. The team must be able to point, in the code, to where each such change would go |

The elements in ENG-02 to ENG-07 are the minimum; the team may add more generic elements.

## 4. SOLID (§3.2)

| Id | Requirement |
| --- | --- |
| SOL-01 | All the code of the project shows the SOLID principles |
| SOL-02 | Each principle used is documented in the README with at least one concrete example taken from the project's code, naming the class or module and justifying its use |

| Principle | Meaning | Example given by the statement |
| --- | --- | --- |
| SRP | Each class or module has one reason to change | Board geometry (`HexGeometry`), each variant's rules (`HexaLinesRules`), rendering (`BoardRenderer`) and persistence (`ProgressRepository`) are separate |
| OCP | Open to extension, closed to modification | A new variant is added by implementing `IGameRules`, without changing `GameEngine` or the existing screens |
| LSP | Any implementation can replace its abstraction without changing the program's behaviour | `HexaSortRules` and `HexaMergeRules` are interchangeable wherever `IGameRules` is expected. **The engine has no conditionals on the variant type** |
| ISP | No class depends on methods it does not use | `IUndoable`, `ITimed` and `IRandomSeeded` are separate interfaces. Hexa Lines does not implement `IUndoable` |
| DIP | High-level and low-level modules both depend on abstractions | Use cases depend on `IProgressRepository` and `IPieceSource`, not on a concrete database or random generator |

## 5. Design patterns (§3.3)

| Id | Requirement |
| --- | --- |
| PAT-01 | The project implements several Gang of Four patterns, spread over the three categories (creational, structural, behavioural) |
| PAT-02 | **Strategy** and **Abstract Factory** (or an equivalent) are mandatory: they hold up the variability of the engine |
| PAT-03 | For each pattern used, the team justifies the choice in the context of the game, shows a representative code fragment and documents it in the README |

Catalogue proposed by the statement. Apart from the two mandatory patterns, which ones to implement is a
team decision.

| Category | Pattern | Use proposed by the statement |
| --- | --- | --- |
| Creational | **Abstract Factory** (mandatory) | One factory per variant (`HexaLinesFactory`, `HexaFitFactory`…) that produces the whole family of coherent objects: rules, piece source, scoring policy and board shape |
| Creational | Builder | Build Hexa Fit and Hexa Sort levels from JSON or YAML files, assembling the figure, the pieces and the goals step by step |
| Creational | Singleton (or single-scope dependency injection) | Managers with a single life cycle, such as `AudioManager` or `SessionManager` |
| Creational | Prototype | Clone pieces and board states for rotations, previews and undo |
| Structural | Composite | Pieces as compositions of cells; level figures as compositions of regions |
| Structural | Decorator | Add behaviour to the rules at run time (`TimedRulesDecorator`, `BonusMultiplierDecorator`) without modifying the base rule |
| Structural | Adapter | Wrap external database, analytics or network libraries so they satisfy the project's internal interfaces |
| Structural | Facade | A simplified interface over the audio, persistence or network subsystem (`GameServiceFacade`) |
| Behavioural | **Strategy** (mandatory) | Swap at run time the resolution rules, the scoring policy and the piece source. The central pattern of the generic engine |
| Behavioural | Observer | Notify listeners (UI, scoring, audio, analytics) of events such as `LineCleared`, `StackMerged`, `TileMerged` or `GameOver` |
| Behavioural | Command | Each move is a `Command` object, to support history, undo and redo in the variants that need them |
| Behavioural | State | Explicit match life-cycle states: `MenuState`, `PlayingState`, `ResolvingState`, `PausedState`, `GameOverState`, `VictoryState` |
| Behavioural | Template Method | The skeleton of a turn (validate, apply, resolve, evaluate) in an abstract class, delegating the specific steps to each variant |
| Behavioural | Iterator | Traverse the board by axes, rings or neighbourhood without exposing its internal representation |

## 6. Clean Architecture (§3.4)

| Id | Requirement |
| --- | --- |
| ARC-01 | The project follows Clean Architecture (Robert C. Martin): concentric layers |
| ARC-02 | **Dependency rule:** dependencies always point inward, toward the domain. No inner layer knows anything about an outer layer |
| ARC-03 | Frameworks, databases and user interfaces are details whose choice can be deferred |
| ARC-04 | The domain has no external dependencies and can be tested in total isolation, with no UI and no database. The whole generic engine lives there |
| ARC-05 | Use cases depend only on interfaces (ports) defined in their own layer, never on concrete implementations |
| ARC-06 | Use cases are generic or parameterised by variant. **No use case is duplicated per game** |
| ARC-07 | The outermost layer can be replaced without affecting the inner ones |

| Layer | Contains |
| --- | --- |
| 1. Entities (domain) | The fundamental business objects, independent of any framework or library: `HexBoard<TCell>`, `HexCoord`, `Piece`, `GameEngine`, each variant's `IGameRules` implementation and the scoring policies |
| 2. Use cases (application) | Application logic: `StartGameUseCase`, `ApplyMoveUseCase`, `UndoMoveUseCase`, `SaveProgressUseCase`, `SyncLeaderboardUseCase`. Orchestrates the flow between entities and defines what the system does |
| 3. Interface adapters | Converts data between the domain format and the format of external frameworks: presenters, view models and controllers for each screen; repository implementations (adapting the data layer to the port defined by the use cases); mappers between domain entities and DTOs, including the serialisation of each variant's state |
| 4. Frameworks and infrastructure | The most volatile, replaceable details: the game engine or UI framework, the local and remote databases, network libraries, authentication services and external APIs |

## 7. AOP (§3.5)

| Id | Requirement |
| --- | --- |
| AOP-01 | Cross-cutting concerns are separated from business code with Aspect-Oriented Programming, so infrastructure logic does not leak into the domain and application layers |
| AOP-02 | **At least one** aspect from the list below is implemented |
| AOP-03 | It is implemented with a SOLID-based strategy, for example **decorators or proxies over the use cases**. An AOP library is not required |
| AOP-04 | The strategy is documented in the README |
| AOP-05 | An aspect that works over the generic use case applies automatically to the four variants. This is taken as evidence of good design |

| Aspect | What it does |
| --- | --- |
| Logging and traceability | Record entry, exit and duration of the critical use case methods without logger calls in business code. Example: intercept `ApplyMoveUseCase.execute()` to record the board state before and after the move, for any variant |
| Centralised exception handling | Catch and manage exceptions of network or persistence operations in one place, applying retries or fallbacks without the use case knowing |
| Performance metrics / profiling | Measure the run time of expensive operations (cascade resolution in Hexa Sort, search for valid moves in Hexa Lines) without instrumenting each method by hand |
| Security and authorisation | Check that the user has an active session before running use cases that need authentication, such as saving progress or reading the global ranking |
| Result cache | Memoise expensive queries such as `GetLeaderboardUseCase` while the data has not changed within a time interval |

## 8. Testing (§3.6)

The suite must be complete and automated. `CLAUDE.md`, "Testing", adds the team's own rule on top of
these: TDD is mandatory.

| Id | Requirement |
| --- | --- |
| TST-01 | **Unit:** every entity, use case and service is tested in isolation |
| TST-02 | **Unit:** each variant's rules have their own tests: line clearing on the 3 axes, exact coverage of the figure, transfer cascade, merge on collision |
| TST-03 | **Unit:** the generic engine is tested with a test cell type (test double), proving it depends on no concrete variant |
| TST-04 | **Unit:** mocks or stubs replace external dependencies (repositories, network services, random generator with a fixed seed) |
| TST-05 | Every test follows AAA (Arrange – Act – Assert) |
| TST-06 | Test names follow `should_[expected_result]_when_[condition]`, for example `should_clear_three_lines_when_piece_completes_all_axes` |
| TST-07 | Tests are not fragile: they test behaviour, not implementation details |
| TST-08 | **Integration:** use cases work with real repositories, on an in-memory database |
| TST-09 | **Integration:** saving and restoring progress works end to end for each variant |
| TST-10 | **Widget / UI:** the visual components of the game render correctly and respond to user interaction |
| TST-11 | **Widget / UI:** navigation between screens is tested: home, game selection, level selection, match, victory, defeat |
| TST-12 | **Contract (recommended):** Pact or an equivalent tool verifies that the contract between the game client and the backend holds when either changes (https://docs.pact.io/) |
| TST-13 | Tests run in the CI/CD pipeline (GitHub Actions or equivalent), automatically on every pull request |

## 9. Functional requirements (§5.1)

Minimum functionality of the application.

| Id | Requirement |
| --- | --- |
| FUN-01 | Home screen with the name of the suite, access to settings and a game selector with the four variants |
| FUN-02 | Level selection screen for the level-based variants (Hexa Fit and Hexa Sort), with a progress indicator and locked levels |
| FUN-03 | Working generic engine: hexagonal board, pieces, moves, resolution and end of match, shared by the four variants |
| FUN-04 | Hexa Lines and Hexa Merge fully playable in endless mode, recording the high score |
| FUN-05 | Hexa Fit with at least 15 levels and Hexa Sort with at least 10, designed by hand and **loaded from configuration files**, with progressive difficulty |
| FUN-06 | A scoring system per variant, based on criteria the team defines and documents |
| FUN-07 | Victory screen with the score obtained and the option of next level or new match. Defeat screen with the option to retry |
| FUN-08 | Undo and redo in Hexa Fit. Undo of one move in Hexa Merge |
| FUN-09 | Local persistence of the player's progress per variant: completed levels, stars and scores |
| FUN-10 | Sound effects and background music, with an option to mute |
| FUN-11 | At least two languages: Spanish and English |

## 10. Backend the app depends on (§5.2)

The full requirements are in `docs/SPEC.md` of `UCAB-hexablock-api`. The app consumes:

- Registration and login with JWT.
- Progress synchronisation, with `gameId` as a mandatory dimension: one progress entry per user and per
  variant.
- Global leaderboard per `gameId` and, for the level-based variants, per level.
- Level definitions of Hexa Fit and Hexa Sort, so levels can be added without updating the app. One
  generic level schema with a section specific to each `gameId`.

## 11. Diagrams (§4)

| Id | Requirement |
| --- | --- |
| DIA-01 | Each diagram is included as a high-resolution image in the README and as an editable source file (`.drawio`, `.puml`…) in `docs/` |
| DIA-02 | **Class diagram:** all the main classes (entities, use cases, repositories, services, presenters). Generic types and their parameters shown explicitly (UML template notation), and how each variant instantiates them. Inheritance, interface implementation, association, aggregation and composition. The Clean Architecture layer of each class (colour or stereotype). The design patterns implemented. Low-level UI classes are not needed |
| DIA-03 | **Layer diagram:** the four concentric layers with their main components, placing each main component of the engine and of each variant in its layer. Dependency arrows pointing to the centre. A legend mapping layers to colours. The ports (interfaces) and adapters between layers. Made with draw.io, PlantUML, Lucidchart or an equivalent tool |
| DIA-04 | **Extensibility diagram:** the generic engine in the centre and the four variants as extensions, highlighting the extension points (the interfaces a fifth variant would implement). It accompanies `docs/EXTENSIBILITY.md` |

## 12. README (§6.1)

`README.md` is written in English: clear, complete and professional. Minimum sections:

| Id | Section | Content |
| --- | --- | --- |
| DOC-01 | Project Title & Badges | Project name; badges for build status (CI/CD), test types and licence |
| DOC-02 | Description | What it is, what it is for, which technologies it uses |
| DOC-03 | Demo / Screenshots | Screenshots or animated GIF of the four variants running |
| DOC-04 | Architecture | The Clean Architecture applied, with the layer diagram embedded |
| DOC-05 | Generic Engine | The generic types of the engine, their parameters and constraints, and how each variant instantiates them, with a link to `docs/EXTENSIBILITY.md` |
| DOC-06 | Design Patterns | Table or list of the patterns implemented, with a short description and a link to the code file |
| DOC-07 | SOLID Principles | How each principle is applied, with a code example |
| DOC-08 | AOP | The aspects implemented and the SOLID-based strategy used |
| DOC-09 | Getting Started | Prerequisites, step-by-step installation and the command to run the project locally |
| DOC-10 | Running Tests | The command to run the tests |
| DOC-11 | AI Usage Documentation | Mandatory section documenting the use of AI tools (section 14) |
| DOC-12 | Contributing | Commit conventions (Conventional Commits), branch workflow and pull request process |
| DOC-13 | License | The licence of the project |

## 13. Git (§2, §6.2)

| Id | Requirement |
| --- | --- |
| GIT-01 | The history follows Conventional Commits, for example `feat(engine): add generic HexBoard with axial coordinates`, `fix(hexa-merge): correct slide direction on north-west axis`, `refactor(hexa-lines): extract line detection to Strategy` |
| GIT-02 | Commit messages are in English |
| GIT-03 | Protected branches and pull requests (PRD-04) |
| GIT-04 | Recommended: a hook that validates the commit format automatically |

The working rules that implement these are in `CONTRIBUTING.md` and are enforced by `.githooks/` and CI.

## 14. AI usage (§7)

AI tools are allowed, on the condition that their use is documented rigorously and transparently.

| Id | Requirement |
| --- | --- |
| AI-01 | The team is responsible for all the code delivered, generated with AI or not. "The AI generated it" does not justify errors, technical debt or unmet requirements |
| AI-02 | The team understands, reviews, validates and can explain any fragment of the code. In particular it can justify the design of the generic types and the split of responsibilities between the engine and the variants |
| AI-03 | `AI_USAGE.md` at the repository root lists the **tools used**: name, version or model when identifiable, and the role of each in the team's workflow |
| AI-04 | `AI_USAGE.md` has a **usage log** with one entry per significant use: task or problem, tool, prompt (literal or faithful paraphrase), result obtained, modifications made by the team, and lessons learned or limitations found |
| AI-05 | `AI_USAGE.md` has a **critical evaluation**: approximate percentage of code that had AI assistance; cases where the AI produced incorrect or suboptimal results and how they were detected and fixed; the team's reflection on the impact of AI on productivity and code quality |
| AI-06 | Effective prompting: clear prompts with enough context, explicit constraints and examples when needed. The prompts that gave the best results are documented |
| AI-07 | Critical review: AI-generated code is never accepted without review. It must comply with SOLID, the design patterns and the Clean Architecture of the project |
| AI-08 | All AI-generated code is covered by unit tests, preferably written by the team |
| AI-09 | Granular version control: frequent commits, so it is possible to trace what was introduced with AI assistance and what was changed afterwards |
| AI-10 | No blind dependence: decisions on architecture, generics, patterns and principles are taken by the team. The AI is a tool for implementation or consultation |
| AI-11 | No confidential information in prompts: credentials, user data or API keys |
| AI-12 | Non-trivial algorithms, explanations or fragments provided by the AI are referenced in code comments or in the documentation |

Note on AI-04: the entry template of `AI_USAGE.md` does not have the "lessons learned or limitations"
field yet. The team records it separately and will add it later.

## 15. Deliverables and team (§8, §9)

Delivery date: Monday 2026-12-14.

| Id | Deliverable | Where |
| --- | --- | --- |
| DEL-01 | The game repository on GitHub | — |
| DEL-02 | Class diagram (image + source file) | `docs/` |
| DEL-03 | Clean Architecture layer diagram (image + source file) | `docs/` |
| DEL-04 | Extensibility diagram and `docs/EXTENSIBILITY.md` | `docs/` |
| DEL-05 | Complete README | `main` branch |
| DEL-06 | `AI_USAGE.md` | `main` branch |
| DEL-07 | A working executable of the game (Android or iOS) with the four variants | GitHub Release |

| Id | Requirement |
| --- | --- |
| TEAM-01 | Code copied from other teams or from public projects must cite its source |
| TEAM-02 | Every member contributes actively. The commit history must show meaningful commits from each member |

## 16. Left to the team

The statement leaves these open. They are team decisions: lay out the options and ask, do not decide
silently. Once decided, record them in the README.

- The scoring criteria of each variant (FUN-06): the bonus per line and the combo and streak multipliers
  of Hexa Lines, the move and time thresholds for the stars of Hexa Fit, how Hexa Sort is scored.
- The piece catalogue and the random generation of Hexa Lines; the stack generation of Hexa Sort.
- The target tile of Hexa Merge ("for example 2048") and the probability of a 2 or a 4.
- The number of goals of each Hexa Sort level and what makes the difficulty progressive in both
  level-based variants.
- When a level is locked or unlocked (FUN-02).
- The format of the level configuration files (JSON or YAML are the statement's examples).
- Which aspects (AOP-02) and which optional patterns (section 5) are implemented.
- Whether contract tests are adopted (TST-12). `CLAUDE.md` currently requires them.
- Names: every class and interface name in this file is indicative.

## 17. References (§10)

- Hexagonal Grids, Red Blob Games — axial coordinates, neighbourhood, rotation:
  https://www.redblobgames.com/grids/hexagons/
- R. C. Martin, *Clean Architecture* (2017) and the Clean Architecture post:
  https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html
- Gamma, Helm, Johnson, Vlissides, *Design Patterns* (1994); pattern catalogue:
  https://refactoring.guru/design-patterns
- R. C. Martin, *Clean Code* (2008).
- B. C. Pierce, *Types and Programming Languages* (2002), chapters on parametric and bounded polymorphism.
- Conventional Commits: https://www.conventionalcommits.org
- Pact, contract testing: https://docs.pact.io/
- GitHub Actions: https://docs.github.com/en/actions
- OWASP best practices: https://owasp.org
