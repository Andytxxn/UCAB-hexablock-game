import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { COLORS } from '@/presentation/theme/colors';
import { FONTS } from '@/presentation/theme/fonts';
import type { GameTones } from '@/presentation/theme/game-tones';
import { RADIUS, SPACING } from '@/presentation/theme/metrics';

type Props = {
  /** The numbers of the game's levels, in order. */
  levels: readonly number[];
  /** The chosen level, or `undefined` for the whole game. */
  chosen: number | undefined;
  onChoose: (level: number | undefined) => void;
  /** The game's colour: the chips go on its `main` tone. */
  tones: GameTones;
};

/** One choice out of the whole game and each of its levels, in a row that scrolls sideways. */
export function LevelChips({ levels, chosen, onChoose, tones }: Props) {
  const { t } = useTranslation();
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="radiogroup"
      style={styles.row}
      contentContainerStyle={styles.chips}
    >
      {[undefined, ...levels].map((level) => {
        const checked = level === chosen;
        return (
          <Pressable
            key={level ?? 'game'}
            accessibilityRole="radio"
            accessibilityState={{ checked }}
            style={[styles.chip, { backgroundColor: checked ? COLORS.white : tones.dark }]}
            onPress={() => onChoose(level)}
          >
            <Text style={[styles.name, { color: checked ? tones.dark : COLORS.white }]}>
              {level === undefined ? t('ranking.overall') : t('levels.number', { number: level })}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  // Reaches the edges of the screen, over the padding of the part it is in, so the chips scroll out of sight there.
  row: { flexGrow: 0, marginHorizontal: -SPACING.lg },
  chips: { gap: SPACING.sm, paddingHorizontal: SPACING.lg },
  chip: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.pill,
  },
  name: { fontFamily: FONTS.button, fontSize: 15 },
});
