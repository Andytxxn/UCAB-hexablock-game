import { PREFERENCES } from '@/main/preferences';
import { SettingsScreen } from '@/presentation/screens/settings-screen';

export default function Settings() {
  return <SettingsScreen getPreferences={PREFERENCES.get} savePreferences={PREFERENCES.save} />;
}
