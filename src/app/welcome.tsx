import { GAMES } from '@/main/games';
import { WelcomeScreen } from '@/presentation/screens/welcome-screen';

const COLORS_OF_THE_GAMES = GAMES.map(({ tones }) => tones.main);

export default function Welcome() {
  return <WelcomeScreen colors={COLORS_OF_THE_GAMES} />;
}
