import { getLocales } from 'expo-localization';
import { Stack } from 'expo-router';

import { initI18n } from '@/presentation/i18n/i18n';
import { resolveLanguage } from '@/presentation/i18n/language';

initI18n(resolveLanguage(getLocales()[0]?.languageCode ?? undefined));

export default function RootLayout() {
  return <Stack screenOptions={{ title: '' }} />;
}
