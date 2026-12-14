import { useLocalSearchParams } from 'expo-router';

import { BACKEND } from '@/main/backend';
import { GAMES } from '@/main/games';
import { AccountScreen } from '@/presentation/screens/account-screen';

/** `?mode=register` opens it ready to create an account. */
export default function Account() {
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  return (
    <AccountScreen
      login={BACKEND.login}
      register={BACKEND.register}
      syncProgress={BACKEND.syncProgress}
      games={GAMES}
      startRegistering={mode === 'register'}
    />
  );
}
