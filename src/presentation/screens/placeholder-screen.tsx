import { StyleSheet, Text, View } from 'react-native';

import { COLORS } from '@/presentation/theme/colors';
import { FONTS } from '@/presentation/theme/fonts';

type Props = { title: string; subtitle?: string };

/** Temporary screen body: a title and an optional subtitle, until the real screen replaces it. */
export function PlaceholderScreen({ title, subtitle }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title} accessibilityRole="header">
        {title}
      </Text>
      {subtitle !== undefined && <Text style={styles.subtitle}>{subtitle}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 24 },
  title: { fontFamily: FONTS.title, fontSize: 28, color: COLORS.ink },
  subtitle: { fontFamily: FONTS.text, fontSize: 18, color: COLORS.inkSoft },
});
