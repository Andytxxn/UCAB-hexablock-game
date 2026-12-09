import { BACKEND } from '@/main/backend';
import { GAMES } from '@/main/games';
import { AccountScreen } from '@/presentation/screens/account-screen';

export default function Account() {
  return (
    <AccountScreen
      login={BACKEND.login}
      register={BACKEND.register}
      syncProgress={BACKEND.syncProgress}
      games={GAMES}
    />
  );
}
