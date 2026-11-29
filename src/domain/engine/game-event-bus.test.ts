import { RecordingListener } from '../../../tests/fakes/recording-listener';

import { GameWon } from './game-event';
import { GameEventBus } from './game-event-bus';

describe('GameEventBus', () => {
  it('should_deliver_the_event_to_every_subscribed_listener', () => {
    // Arrange
    const bus = new GameEventBus();
    const audio = new RecordingListener();
    const analytics = new RecordingListener();
    bus.subscribe(audio);
    bus.subscribe(analytics);

    // Act
    bus.publish(new GameWon());

    // Assert
    expect(audio.heard).toStrictEqual([new GameWon()]);
    expect(analytics.heard).toStrictEqual([new GameWon()]);
  });
});
