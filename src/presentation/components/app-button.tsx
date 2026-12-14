import { Pressable, StyleSheet, Text } from 'react-native';

import { COLORS } from '@/presentation/theme/colors';
import { FONTS } from '@/presentation/theme/fonts';
import { RADIUS, SPACING } from '@/presentation/theme/metrics';

/** `primary` is the one thing to do on a screen, `secondary` the rest, `quiet` what should not stand out. */
export type ButtonKind = 'primary' | 'secondary' | 'quiet';

type Props = {
  /** Already translated. */
  label: string;
  onPress: () => void;
  kind?: ButtonKind;
  disabled?: boolean;
};

const LOOKS: Record<ButtonKind, { background: string; edge: string; text: string }> = {
  primary: { background: COLORS.yellow, edge: COLORS.yellowDark, text: COLORS.ink },
  secondary: { background: COLORS.lilac, edge: COLORS.lilacDark, text: COLORS.violetDark },
  quiet: { background: 'transparent', edge: 'transparent', text: COLORS.violet },
};

const DISABLED_LOOKS: Record<ButtonKind, { background: string; edge: string; text: string }> = {
  primary: { background: COLORS.disabled, edge: COLORS.disabled, text: COLORS.disabledText },
  secondary: { background: COLORS.disabled, edge: COLORS.disabled, text: COLORS.disabledText },
  quiet: { background: 'transparent', edge: 'transparent', text: COLORS.disabledText },
};

/** The app's button. It shrinks a little while it is pressed. */
export function AppButton({ label, onPress, kind = 'primary', disabled = false }: Props) {
  const look = (disabled ? DISABLED_LOOKS : LOOKS)[kind];
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: look.background, borderBottomColor: look.edge },
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.label, { color: look.text }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderRadius: RADIUS.button,
    borderBottomWidth: 4,
  },
  pressed: { transform: [{ scale: 0.96 }] },
  label: { fontFamily: FONTS.button, fontSize: 18, textAlign: 'center' },
});
