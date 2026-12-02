import { StyleSheet, Text, View } from 'react-native';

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
  title: { fontSize: 28, fontWeight: 'bold' },
  subtitle: { fontSize: 18 },
});
