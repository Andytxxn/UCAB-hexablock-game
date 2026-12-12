import { useEffect, useState } from 'react';
import { Animated, Easing } from 'react-native';

import { USE_NATIVE_DRIVER } from '@/presentation/theme/motion';
import { Frame } from '@/presentation/viewmodel/game-view';

type Playing = { readonly frames: readonly Frame[]; readonly index: number };

/**
 * Plays the film of a turn: one frame after another, each for `frameMs`, starting again whenever another film
 * arrives (a turn played before the last one finished showing cuts it). It gives the frame on screen, none when
 * there is nothing left to play, and how far that frame is, from 0 to 1, for whoever draws what travels in it.
 * A film already there when the component mounts is not played: it is of a turn shown before.
 */
export function useFilm(frames: readonly Frame[] | undefined, frameMs: number) {
  const [seen, setSeen] = useState(frames);
  const [playing, setPlaying] = useState<Playing>();
  const [progress] = useState(() => new Animated.Value(0));

  // Decided while rendering, so the first frame is on screen at once and the new board never flashes before it.
  if (frames !== seen) {
    setSeen(frames);
    setPlaying(frames && frames.length > 0 ? { frames, index: 0 } : undefined);
  }

  useEffect(() => {
    if (!playing) return;
    progress.setValue(0);
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: frameMs,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: USE_NATIVE_DRIVER,
    });
    animation.start(({ finished }) => {
      if (!finished) return;
      const next = playing.index + 1;
      // Only if this frame is still the one playing: another film may have taken its place.
      setPlaying((current) =>
        current !== playing
          ? current
          : next < playing.frames.length
            ? { frames: playing.frames, index: next }
            : undefined,
      );
    });
    return () => animation.stop();
  }, [playing, progress, frameMs]);

  return { frame: playing?.frames[playing.index], progress };
}
