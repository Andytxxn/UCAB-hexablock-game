import Constants from 'expo-constants';

import { SESSION } from '@/main/backend';
import { PREFERENCES } from '@/main/preferences';
import { SettingsScreen } from '@/presentation/screens/settings-screen';

export default function Settings() {
  return (
    <SettingsScreen
      getPreferences={PREFERENCES.get}
      savePreferences={PREFERENCES.save}
      session={SESSION}
      version={Constants.expoConfig?.version}
    />
  );
}
