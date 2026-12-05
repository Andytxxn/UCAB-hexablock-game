import { getLocales } from 'expo-localization';
import { Stack } from 'expo-router';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { initI18n } from '@/presentation/i18n/i18n';
import { resolveLanguage } from '@/presentation/i18n/language';

initI18n(resolveLanguage(getLocales()[0]?.languageCode ?? undefined));

// gesture-handler 3 throws on Android and iOS when a GestureDetector is not inside the root view.
export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <Stack screenOptions={{ title: '' }} />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
