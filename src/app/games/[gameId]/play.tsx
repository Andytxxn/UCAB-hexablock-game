import { Stack, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';

import { GAMES } from '@/main/games';
import { LEVELS } from '@/main/level-catalog';
import { VARIANTS } from '@/main/variant-registry';
import { MatchScreen } from '@/presentation/screens/match-screen';

export default function Play() {
  const { gameId, level } = useLocalSearchParams<{ gameId: string; level?: string }>();
  const variant = useMemo(() => VARIANTS.create(gameId), [gameId]);
  // `?level=n` comes from the level selection or the next-level button; the endless games open without it,
  // so the screen gets no level at all (never NaN).
  const levelNumber = level === undefined ? undefined : Number(level);
  const findLevel = useMemo(() => (number: number) => LEVELS.findLevel(gameId, number), [gameId]);
  const tones = GAMES.find((game) => game.gameId === gameId)?.tones;
  return (
    <>
      {/* The match draws its own top row, and its back button asks before leaving: no header, no swipe back. */}
      <Stack.Screen options={{ headerShown: false, gestureEnabled: false }} />
      <MatchScreen
        gameId={gameId}
        variant={variant}
        level={levelNumber}
        findLevel={findLevel}
        tones={tones}
      />
    </>
  );
}
