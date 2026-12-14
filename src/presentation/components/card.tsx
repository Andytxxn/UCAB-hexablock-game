import { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';

import { COLORS } from '@/presentation/theme/colors';
import { RADIUS, SPACING } from '@/presentation/theme/metrics';

/** A white box with rounded corners that groups what goes together. */
export function Card({ children }: PropsWithChildren) {
  return <View style={styles.card}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    padding: SPACING.lg,
    borderRadius: RADIUS.card,
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: COLORS.white,
  },
});
