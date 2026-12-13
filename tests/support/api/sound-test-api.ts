import { GameEventType, SoundEffectListener } from '@/application/listeners/sound-effect-listener';
import { SoundEffect } from '@/application/ports/out/sound-player';
import { GameEvent, GameLost, GameWon } from '@/domain/engine/game-event';
import { GameEventBus } from '@/domain/engine/game-event-bus';
import { HexCoord } from '@/domain/hex/hex-coord';
import { HexDirection } from '@/domain/hex/hex-direction';
import { FitPiecePlaced } from '@/domain/variants/hexa-fit/fit-piece-placed';
import { FitPieceRemoved } from '@/domain/variants/hexa-fit/fit-piece-removed';
import { FitPieceRotated } from '@/domain/variants/hexa-fit/fit-piece-rotated';
import { PiecePlaced } from '@/domain/variants/hexa-lines/piece-placed';
import { TilesSlid } from '@/domain/variants/hexa-merge/tiles-slid';
import { StackPlaced } from '@/domain/variants/hexa-sort/stack-placed';
import { SOUNDS } from '@/main/sound-table';
import { RecordingSoundPlayer } from '@tests/support/doubles/recording-sound-player';

/** Something a match announces. */
export type Announcement =
  | 'the victory'
  | 'the defeat'
  | 'a_piece_placed_in_hexa_lines'
  | 'a_piece_placed_in_hexa_fit'
  | 'a_piece_removed_in_hexa_fit'
  | 'a_piece_rotated_in_hexa_fit'
  | 'a_stack_placed_in_hexa_sort'
  | 'a_slide_in_hexa_merge';

const EVENTS: Record<Announcement, () => GameEvent> = {
  'the victory': () => new GameWon(),
  'the defeat': () => new GameLost(),
  a_piece_placed_in_hexa_lines: () => new PiecePlaced([HexCoord.of(0, 0)], 'color1'),
  a_piece_placed_in_hexa_fit: () => new FitPiecePlaced('a'),
  a_piece_removed_in_hexa_fit: () => new FitPieceRemoved('a'),
  a_piece_rotated_in_hexa_fit: () => new FitPieceRotated('a'),
  a_stack_placed_in_hexa_sort: () => new StackPlaced(HexCoord.of(0, 0)),
  a_slide_in_hexa_merge: () => new TilesSlid(HexDirection.ALL[0], []),
};

/**
 * Testing API of the sound effects (FUN-10): the listener that plays the effect of what a match announces.
 * By default only the victory has an effect, the one of winning; `givenTheSoundsOfTheApp` takes the app's own
 * table instead. The sound player records what it is asked to
 * play, because playing a sound is the behaviour.
 */
export class SoundTestAPI {
  private readonly player = new RecordingSoundPlayer();
  private sounds: ReadonlyMap<GameEventType, SoundEffect> = new Map<GameEventType, SoundEffect>([
    [GameWon, SoundEffect.Win],
  ]);

  /** The effects are the ones the app plays, from its own table. */
  givenTheSoundsOfTheApp(): this {
    this.sounds = SOUNDS;
    return this;
  }

  /** The match announces it on the bus the sound listener is subscribed to. */
  whenTheMatchAnnounces(announcement: Announcement): this {
    const bus = new GameEventBus();
    bus.subscribe(new SoundEffectListener(this.sounds, this.player));
    bus.publish(EVENTS[announcement]());
    return this;
  }

  thenTheEffectsPlayedAre(...effects: `${SoundEffect}`[]): this {
    expect(this.player.played).toEqual(effects);
    return this;
  }

  thenNothingIsPlayed(): this {
    expect(this.player.played).toEqual([]);
    return this;
  }
}
