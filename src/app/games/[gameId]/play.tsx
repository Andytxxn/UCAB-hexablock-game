import { useLocalSearchParams } from 'expo-router';

import { MatchScreen } from '@/presentation/screens/match-screen';

export default function Play() {
  const { gameId } = useLocalSearchParams<{ gameId: string }>();
  return <MatchScreen gameId={gameId} />;
}
