import { SoundEffectListener } from '@/application/listeners/sound-effect-listener';
import { SoundEffect } from '@/application/ports/out/sound-player';
import { ExpoSoundPlayer } from '@/infrastructure/audio/expo-sound-player';
import { EVENT_BUS } from './event-bus';
import { SOUNDS } from './sound-table';
import clearSound from '../../assets/sounds/clear.ogg';
import loseSound from '../../assets/sounds/lose.ogg';
import moveSound from '../../assets/sounds/move.ogg';
import musicSound from '../../assets/sounds/music.ogg';
import winSound from '../../assets/sounds/win.ogg';

/** The app's only sound player (FUN-10): the listener plays through it and the preferences mute it. */
export const SOUND_PLAYER = new ExpoSoundPlayer(
  {
    [SoundEffect.Move]: moveSound,
    [SoundEffect.Clear]: clearSound,
    [SoundEffect.Win]: winSound,
    [SoundEffect.Lose]: loseSound,
  },
  musicSound,
);

EVENT_BUS.subscribe(new SoundEffectListener(SOUNDS, SOUND_PLAYER));
