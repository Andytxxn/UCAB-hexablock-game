import { ISoundPlayer, SoundEffect } from '@/application/ports/out/sound-player';
import { GameEvent, IGameEventVisitor } from '@/domain/engine/game-event';
import { IGameEventListener } from '@/domain/engine/game-event-bus';

/**
 * Which effect each domain event plays: one row per event, under the name of the handler the visitor `TVisitor`
 * has for it (`linesCleared`, `gameWon`). A name that is no handler of `TVisitor` does not compile.
 */
export type SoundTable<TVisitor extends IGameEventVisitor = IGameEventVisitor> = {
  readonly [THandler in keyof TVisitor]?: SoundEffect;
};

/**
 * Observer of the game event bus (FUN-10) and Visitor of what it hears: each event calls the handler of its
 * name, which plays the effect the table gives it. The table is built in the composition root, so a new variant
 * only adds rows to it; an event with no row finds no handler and plays nothing.
 */
export class SoundEffectListener<
  TVisitor extends IGameEventVisitor = IGameEventVisitor,
> implements IGameEventListener {
  private readonly visitor: IGameEventVisitor;

  constructor(sounds: SoundTable<TVisitor>, player: ISoundPlayer) {
    const handlers: Record<string, () => void> = {};
    for (const [handler, effect] of Object.entries<SoundEffect | undefined>(sounds)) {
      if (effect !== undefined) handlers[handler] = () => player.play(effect);
    }
    this.visitor = handlers;
  }

  on(event: GameEvent): void {
    event.accept(this.visitor);
  }
}
