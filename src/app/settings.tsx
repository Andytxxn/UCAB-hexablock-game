import Constants from 'expo-constants';

import { SESSION } from '@/main/backend';
import { PREFERENCES } from '@/main/preferences';
import { SIGN_OUT } from '@/main/sign-out';
import { SettingsScreen } from '@/presentation/screens/settings-screen';

export default function Settings() {
  return (
    <SettingsScreen
      getPreferences={PREFERENCES.get}
      savePreferences={PREFERENCES.save}
      session={SESSION}
      signOut={SIGN_OUT}
      version={Constants.expoConfig?.version}
    />
  );
}
