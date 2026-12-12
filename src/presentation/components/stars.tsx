import { StyleSheet, View } from 'react-native';

import { COLORS } from '@/presentation/theme/colors';
import { SPACING } from '@/presentation/theme/metrics';

import { Icon } from './icon';

type Props = {
  /** How many of them were earned. */
  earned: number;
  /** What a screen reader says of them, already translated. */
  label: string;
  /** Width and height of each star, in pixels. */
  size?: number;
};

/** The most stars a level awards (FIT-06). */
const MAX_STARS = 3;

/** The stars of a level in a row: as many as a level can award, the ones earned in yellow. */
export function Stars({ earned, label, size = 24 }: Props) {
  return (
    <View style={styles.stars} accessible accessibilityLabel={label}>
      {Array.from({ length: MAX_STARS }, (_, i) => (
        <Icon
          key={i}
          name="star"
          size={size}
          color={i < earned ? COLORS.yellow : COLORS.disabledText}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  stars: { flexDirection: 'row', gap: SPACING.xs },
});
