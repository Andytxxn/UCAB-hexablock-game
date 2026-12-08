import { useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';

import { LEVELS } from '@/main/level-catalog';
import { VARIANTS } from '@/main/variant-registry';
import { MatchScreen } from '@/presentation/screens/match-screen';

export default function Play() {
  const { gameId, level } = useLocalSearchParams<{ gameId: string; level?: string }>();
  const variant = useMemo(() => VARIANTS.create(gameId), [gameId]);
  // `?level=n` comes from the level selection; the endless games open without it.
  const findLevel = useMemo(
    () => (level === undefined ? undefined : () => LEVELS.findLevel(gameId, Number(level))),
    [gameId, level],
  );
  return <MatchScreen gameId={gameId} variant={variant} findLevel={findLevel} />;
}
