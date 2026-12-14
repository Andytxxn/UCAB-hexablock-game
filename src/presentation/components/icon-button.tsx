import { Pressable, StyleSheet } from 'react-native';

import { COLORS } from '@/presentation/theme/colors';
import { RADIUS } from '@/presentation/theme/metrics';

import { Icon, IconName } from './icon';

type Props = {
  icon: IconName;
  /** What the button does, already translated: an icon alone says nothing to a screen reader. */
  label: string;
  onPress: () => void;
  disabled?: boolean;
};

/** A round button with an icon. It shrinks a little while it is pressed. */
export function IconButton({ icon, label, onPress, disabled = false }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      <Icon name={icon} color={disabled ? COLORS.disabledText : COLORS.violetDark} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.lilac,
  },
  disabled: { backgroundColor: COLORS.disabled },
  pressed: { transform: [{ scale: 0.96 }] },
});
