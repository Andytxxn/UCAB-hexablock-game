import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { startApp } from '@/main/preferences';

// gesture-handler 3 throws on Android and iOS when a GestureDetector is not inside the root view.
export default function RootLayout() {
  const [ready, setReady] = useState(false);

  // The saved language and sound are applied before the first screen; the app shows even if that fails.
  useEffect(() => {
    void startApp().finally(() => setReady(true));
  }, []);

  if (!ready) return null;
  return (
    <GestureHandlerRootView style={styles.root}>
      <Stack screenOptions={{ title: '' }} />
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({ root: { flex: 1 } });
