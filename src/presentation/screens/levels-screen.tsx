import { useTranslation } from 'react-i18next';

import type { GameId } from '@/domain/shared/game-id';

import { PlaceholderScreen } from './placeholder-screen';

/** Placeholder: level selection (FUN-02) comes in its own branch. */
export function LevelsScreen({ gameId }: { gameId: GameId }) {
  const { t } = useTranslation();
  return <PlaceholderScreen title={t('levels.title')} subtitle={t(`games.${gameId}`)} />;
}
