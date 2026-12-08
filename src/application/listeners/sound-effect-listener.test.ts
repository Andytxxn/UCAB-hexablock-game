import { SoundEffect } from '@/application/ports/out/sound-player';
import { GameLost, GameWon } from '@/domain/engine/game-event';
import { GameEventBus } from '@/domain/engine/game-event-bus';
import { RecordingSoundPlayer } from '../../../tests/fakes/recording-sound-player';

import { SoundEffectListener } from './sound-effect-listener';

describe('SoundEffectListener', () => {
  it('should_play_only_the_mapped_effect_when_known_and_unknown_events_arrive', () => {
    // Arrange
    const player = new RecordingSoundPlayer();
    const bus = new GameEventBus();
    bus.subscribe(new SoundEffectListener(new Map([[GameWon, SoundEffect.Win]]), player));

    // Act
    [new GameWon(), new GameLost()].forEach((event) => bus.publish(event));

    // Assert
    expect(player.played).toEqual([SoundEffect.Win]);
  });
});
