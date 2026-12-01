/**
 * Domain event: an immutable fact of a match, named in the past tense and made of plain data.
 * Each variant adds its own (lines cleared, stacks transferred...).
 */
export abstract class GameEvent {}

export class GameWon extends GameEvent {}

export class GameLost extends GameEvent {}
