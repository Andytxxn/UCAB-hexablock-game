import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { IUseCase } from '@/application/ports/in/use-case';
import { GetLevelsInput } from '@/application/use-cases/get-levels';
import { LevelState } from '@/domain/progress/level-state';
import type { GameId } from '@/domain/shared/game-id';
import { Icon, IconName } from '@/presentation/components/icon';
import { Screen } from '@/presentation/components/screen';
import { Stars } from '@/presentation/components/stars';
import { COLORS } from '@/presentation/theme/colors';
import { FONTS } from '@/presentation/theme/fonts';
import type { GameTones } from '@/presentation/theme/game-tones';
import { RADIUS, SPACING } from '@/presentation/theme/metrics';
import type { LevelView } from '@/presentation/viewmodel/level-list';

type Props = {
  gameId: GameId;
  /** The game's levels as the screen shows them: the screen never learns which game it shows. */
  getLevels: IUseCase<GetLevelsInput, readonly LevelView[]>;
  /** The game's colour, for the title, the bar and the levels; the brand's when absent. */
  tones?: GameTones;
};

const BRAND_TONES: GameTones = {
  main: COLORS.violet,
  light: COLORS.lilac,
  dark: COLORS.violetDark,
};

/** The icon that says a level's state at a glance; an unlocked level, the one to play, has none. */
const STATE_ICONS: Partial<Record<LevelState, { name: IconName; color: string }>> = {
  [LevelState.Locked]: { name: 'lock', color: COLORS.disabledText },
  [LevelState.Completed]: { name: 'star', color: COLORS.yellow },
};

/**
 * Level selection (FUN-02), the same screen for every level-based game: each level with its difficulty and state,
 * and how many are completed. A completed level shows its best score and, in a game that awards them, its stars.
 * A locked level is shown but cannot be opened.
 */
export function LevelsScreen({ gameId, getLevels, tones = BRAND_TONES }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const [levels, setLevels] = useState<readonly LevelView[]>([]);

  // Reloads every time the screen comes back into focus, so a level won in the match shows up completed.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      void getLevels.execute({ gameId }).then((loaded) => {
        if (active) setLevels(loaded);
      });
      return () => {
        active = false;
      };
    }, [gameId, getLevels]),
  );

  const completed = levels.filter(({ state }) => state === LevelState.Completed).length;

  const openLevel = (number: number) =>
    router.push({
      pathname: '/games/[gameId]/play',
      params: { gameId, level: String(number) },
    });

  return (
    <Screen scroll>
      <Text style={[styles.title, { color: tones.dark }]} accessibilityRole="header">
        {t(`games.${gameId}`)}
      </Text>
      <View style={styles.progress}>
        <Text style={styles.progressText}>
          {t('levels.progress', { completed, total: levels.length })}
        </Text>
        <View style={styles.track}>
          <View
            style={[
              styles.fill,
              {
                backgroundColor: tones.main,
                width: `${levels.length > 0 ? (completed / levels.length) * 100 : 0}%`,
              },
            ]}
          />
        </View>
      </View>
      <View style={styles.levels}>
        {levels.map(({ level, state, best }) => {
          const locked = state === LevelState.Locked;
          const icon = STATE_ICONS[state];
          return (
            <Pressable
              key={level.id}
              accessibilityRole="button"
              accessibilityState={{ disabled: locked }}
              disabled={locked}
              style={({ pressed }) => [
                styles.level,
                locked ? styles.locked : { backgroundColor: tones.light, borderColor: tones.main },
                pressed && styles.pressed,
              ]}
              onPress={() => openLevel(level.number)}
            >
              <View style={styles.levelTop}>
                <Text style={[styles.levelName, locked && styles.lockedText]}>
                  {t('levels.number', { number: level.number })}
                </Text>
                {best?.stars !== undefined ? (
                  <Stars
                    earned={best.stars}
                    label={`${t('match.stars')}: ${best.stars}`}
                    size={18}
                  />
                ) : (
                  icon && <Icon name={icon.name} color={icon.color} size={22} />
                )}
              </View>
              <Text style={[styles.detail, locked && styles.lockedText]}>
                {t(`levels.difficulty.${level.difficulty}`)}
              </Text>
              {best ? (
                <Text style={styles.best}>{t('levels.best', { score: best.score })}</Text>
              ) : (
                <Text style={[styles.detail, locked && styles.lockedText]}>
                  {t(`levels.state.${state}`)}
                </Text>
              )}
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: FONTS.title, fontSize: 28, textAlign: 'center' },
  progress: { gap: SPACING.xs },
  progressText: {
    fontFamily: FONTS.textSemiBold,
    fontSize: 15,
    color: COLORS.inkSoft,
    textAlign: 'center',
  },
  track: {
    height: 12,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.cellEmpty,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: RADIUS.pill },
  levels: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md },
  // Two levels in a row.
  level: {
    flexGrow: 1,
    flexBasis: '45%',
    gap: 2,
    padding: SPACING.md,
    borderRadius: RADIUS.button,
    borderWidth: 2,
    borderBottomWidth: 5,
  },
  locked: { backgroundColor: COLORS.disabled, borderColor: COLORS.disabled },
  lockedText: { color: COLORS.disabledText },
  pressed: { transform: [{ scale: 0.97 }] },
  levelTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  levelName: { fontFamily: FONTS.subtitle, fontSize: 19, color: COLORS.ink },
  detail: { fontFamily: FONTS.text, fontSize: 14, color: COLORS.ink },
  best: { fontFamily: FONTS.textBold, fontSize: 14, color: COLORS.ink },
});
