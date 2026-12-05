import { useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';

import { VARIANTS } from '@/main/variant-registry';
import { MatchScreen } from '@/presentation/screens/match-screen';

export default function Play() {
  const { gameId } = useLocalSearchParams<{ gameId: string }>();
  const variant = useMemo(() => VARIANTS.create(gameId), [gameId]);
  return <MatchScreen gameId={gameId} variant={variant} />;
}
