import { SESSION } from '@/main/backend';
import { GAMES } from '@/main/games';
import { HomeScreen } from '@/presentation/screens/home-screen';

export default function Index() {
  return <HomeScreen games={GAMES} session={SESSION} />;
}
