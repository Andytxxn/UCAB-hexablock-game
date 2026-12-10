import { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { COLORS } from '@/presentation/theme/colors';
import { MAX_CONTENT_WIDTH, SPACING } from '@/presentation/theme/metrics';

type Props = PropsWithChildren<{
  /** Lets the content scroll when it is taller than the screen. */
  scroll?: boolean;
}>;

/**
 * The frame of every screen: the theme's background, clear of the notch and the system bars, with the content
 * centred and never wider than MAX_CONTENT_WIDTH.
 */
export function Screen({ scroll = false, children }: Props) {
  const content = <View style={styles.content}>{children}</View>;
  return (
    <SafeAreaView style={styles.safe}>
      {scroll ? (
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {content}
        </ScrollView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.cream },
  scroll: { flexGrow: 1 },
  content: {
    flexGrow: 1,
    flexShrink: 1,
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    padding: SPACING.lg,
    gap: SPACING.lg,
  },
});
