import { useTranslation } from 'react-i18next';

import type { GameId } from '@/domain/shared/game-id';

import { PlaceholderScreen } from './placeholder-screen';

/** Placeholder: the match screen comes in its own branch. */
export function MatchScreen({ gameId }: { gameId: GameId }) {
  const { t } = useTranslation();
  return <PlaceholderScreen title={t('match.title')} subtitle={t(`games.${gameId}`)} />;
}
