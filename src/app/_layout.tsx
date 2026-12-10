import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { startApp } from '@/main/preferences';
import { COLORS } from '@/presentation/theme/colors';
import { FONT_FILES, FONTS } from '@/presentation/theme/fonts';

// gesture-handler 3 throws on Android and iOS when a GestureDetector is not inside the root view.
export default function RootLayout() {
  const [started, setStarted] = useState(false);
  const [fontsLoaded, fontError] = useFonts(FONT_FILES);

  // The saved language and sound are applied before the first screen; the app shows even if that fails.
  useEffect(() => {
    void startApp().finally(() => setStarted(true));
  }, []);

  // Fonts that fail to load do not stop the app: the texts use the system font.
  const ready = started && (fontsLoaded || fontError !== null);
  if (!ready) return null;
  return (
    <GestureHandlerRootView style={styles.root}>
      {/* Dark icons on every phone: the header is cream in dark mode too. */}
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          title: '',
          headerStyle: styles.header,
          headerShadowVisible: false,
          headerTintColor: COLORS.violet,
          headerTitleStyle: styles.headerTitle,
          contentStyle: styles.content,
        }}
      >
        {/* Home has its own top row, with the settings button; the welcome has nowhere to go back to. */}
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="welcome" options={{ headerShown: false }} />
      </Stack>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  header: { backgroundColor: COLORS.cream },
  headerTitle: { color: COLORS.ink, fontFamily: FONTS.title, fontSize: 20 },
  content: { backgroundColor: COLORS.cream },
});
