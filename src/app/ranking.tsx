import { BACKEND } from '@/main/backend';
import { GAMES } from '@/main/games';
import { LEVELS } from '@/main/level-catalog';
import { RankingScreen } from '@/presentation/screens/ranking-screen';

export default function Ranking() {
  return (
    <RankingScreen
      games={GAMES}
      getLeaderboard={BACKEND.getLeaderboard}
      levelsOf={(gameId) => LEVELS.getLevels(gameId)}
    />
  );
}
