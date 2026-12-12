import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';

import { GAMES } from '@/main/games';
import { LEVELS } from '@/main/level-catalog';
import { LevelsScreen } from '@/presentation/screens/levels-screen';
import { PlaceholderScreen } from '@/presentation/screens/placeholder-screen';

export default function Levels() {
  const { gameId } = useLocalSearchParams<{ gameId: string }>();
  const { t } = useTranslation();
  const getLevels = LEVELS.getLevels(gameId);
  // A game with no entry in the catalog has no levels to show.
  if (!getLevels) {
    return <PlaceholderScreen title={t(`games.${gameId}`)} subtitle={t('match.comingSoon')} />;
  }
  const tones = GAMES.find((game) => game.gameId === gameId)?.tones;
  return <LevelsScreen gameId={gameId} getLevels={getLevels} tones={tones} />;
}
