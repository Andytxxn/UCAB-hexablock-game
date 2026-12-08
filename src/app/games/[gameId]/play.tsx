import { useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';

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
  return (
    <MatchScreen gameId={gameId} variant={variant} level={levelNumber} findLevel={findLevel} />
  );
}
