import { useLocalSearchParams } from 'expo-router';

import { LevelsScreen } from '@/presentation/screens/levels-screen';

export default function Levels() {
  const { gameId } = useLocalSearchParams<{ gameId: string }>();
  return <LevelsScreen gameId={gameId} />;
}
