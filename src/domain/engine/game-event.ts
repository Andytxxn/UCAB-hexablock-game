/**
 * Visitor of the domain events: whoever reacts to events writes one handler per event it cares about, and each
 * event calls its own handler. Every handler is optional, so an event nobody names passes unnoticed. These are
 * the events of every variant; each variant extends the interface with its own (`ILinesEventVisitor`...).
 */
export interface IGameEventVisitor {
  gameWon?(event: GameWon): void;
  gameLost?(event: GameLost): void;
}

/**
 * Domain event: an immutable fact of a match, named in the past tense and made of plain data.
 * Each variant adds its own (lines cleared, stacks transferred...).
 */
export abstract class GameEvent {
  /** Double dispatch: calls the handler the visitor has for this event, if it has one. Nobody asks an event its class. */
  abstract accept(visitor: IGameEventVisitor): void;
}

export class GameWon extends GameEvent {
  accept(visitor: IGameEventVisitor): void {
    visitor.gameWon?.(this);
  }
}

export class GameLost extends GameEvent {
  accept(visitor: IGameEventVisitor): void {
    visitor.gameLost?.(this);
  }
}
