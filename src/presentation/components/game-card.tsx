import { Pressable, StyleSheet, Text } from 'react-native';

import { COLORS } from '@/presentation/theme/colors';
import { FONTS } from '@/presentation/theme/fonts';
import type { GameTones } from '@/presentation/theme/game-tones';
import { RADIUS, SPACING } from '@/presentation/theme/metrics';

type Props = {
  /** Already translated, like the description. */
  name: string;
  description: string;
  tones: GameTones;
  onPress: () => void;
};

/** A game to choose, in its own colour. It shrinks a little while it is pressed. */
export function GameCard({ name, description, tones, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: tones.light, borderColor: tones.main },
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.name, { color: tones.dark }]}>{name}</Text>
      <Text style={styles.description}>{description}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: SPACING.lg,
    gap: SPACING.xs,
    borderRadius: RADIUS.card,
    borderWidth: 2,
    borderBottomWidth: 5,
  },
  pressed: { transform: [{ scale: 0.97 }] },
  name: { fontFamily: FONTS.subtitle, fontSize: 22 },
  description: { fontFamily: FONTS.text, fontSize: 15, color: COLORS.ink },
});
