import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';

import { COLORS } from '@/presentation/theme/colors';
import { FONTS } from '@/presentation/theme/fonts';
import { RADIUS, SPACING } from '@/presentation/theme/metrics';
import { USE_NATIVE_DRIVER } from '@/presentation/theme/motion';
import { MatchOutcome } from '@/presentation/viewmodel/match-outcome';
import type { MatchSummary } from '@/presentation/viewmodel/match-summary';

import { AppButton } from './app-button';
import { Icon } from './icon';

type Props = {
  /** How the match ended: Won or Lost. */
  outcome: MatchOutcome;
  /** Whether the match was played on a level; the endless games have none. */
  onLevel: boolean;
  /** Absent when the result could not be saved: the panel then shows no score. */
  summary?: MatchSummary;
  /** Starts the match again, on the same level if there is one. */
  onRestart: () => void;
  /** Opens the next level; absent when a level was not won or the game has no next one. */
  onNextLevel?: () => void;
  /** Leaves the match screen. */
  onExit: () => void;
};

/** The most stars a level awards (FIT-06): the panel draws that many, the ones earned in yellow. */
const MAX_STARS = 3;
/** The panel waits this long, in milliseconds, so the last move is seen before it covers the board. */
const ENTRANCE_DELAY = 350;
const ENTRANCE_MS = 260;

/**
 * The end-of-match panel (FUN-07), the same for every game. The title follows the outcome; the buttons follow
 * whether a level was played, never which game it is. A won game is "won" even without levels (Hexa Merge
 * reaches its target tile); a lost game without levels is simply over. It fades in, the panel growing a little.
 */
export function MatchEnd({ outcome, onLevel, summary, onRestart, onNextLevel, onExit }: Props) {
  const { t } = useTranslation();
  const won = outcome === MatchOutcome.Won;
  const title = won ? 'match.won' : onLevel ? 'match.lost' : 'match.gameOver';
  const restart = !onLevel ? 'match.newMatch' : won ? 'match.playAgain' : 'match.retry';
  const stars = summary?.stars;
  const [entrance] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const animation = Animated.timing(entrance, {
      toValue: 1,
      delay: ENTRANCE_DELAY,
      duration: ENTRANCE_MS,
      easing: Easing.out(Easing.back(1.4)),
      useNativeDriver: USE_NATIVE_DRIVER,
    });
    animation.start();
    return () => animation.stop();
  }, [entrance]);

  return (
    <Animated.View style={[styles.overlay, { opacity: entrance }]}>
      <Animated.View
        style={[
          styles.panel,
          {
            transform: [
              { scale: entrance.interpolate({ inputRange: [0, 1], outputRange: [0.85, 1] }) },
            ],
          },
        ]}
      >
        <Text style={styles.title} accessibilityRole="alert">
          {t(title)}
        </Text>
        {stars !== undefined && (
          <View
            style={styles.stars}
            accessible
            accessibilityLabel={`${t('match.stars')}: ${stars}`}
          >
            {Array.from({ length: MAX_STARS }, (_, i) => (
              <Icon
                key={i}
                name="star"
                size={44}
                color={i < stars ? COLORS.yellow : COLORS.disabled}
              />
            ))}
          </View>
        )}
        {summary && (
          <View style={styles.score}>
            <Text style={styles.scoreLabel}>{t('match.score')}</Text>
            <Text style={styles.scoreValue}>{summary.score}</Text>
          </View>
        )}
        <View style={styles.buttons}>
          {onNextLevel && <AppButton label={t('match.nextLevel')} onPress={onNextLevel} />}
          <AppButton
            kind={onNextLevel ? 'secondary' : 'primary'}
            label={t(restart)}
            onPress={onRestart}
          />
          <AppButton kind="quiet" label={t('match.leaveMatch')} onPress={onExit} />
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
    backgroundColor: 'rgba(42, 27, 74, 0.55)',
  },
  panel: {
    alignSelf: 'stretch',
    alignItems: 'center',
    gap: SPACING.lg,
    padding: SPACING.xl,
    borderRadius: RADIUS.card,
    backgroundColor: COLORS.white,
  },
  title: { fontFamily: FONTS.title, fontSize: 32, color: COLORS.ink, textAlign: 'center' },
  stars: { flexDirection: 'row', gap: SPACING.sm },
  score: { alignItems: 'center' },
  scoreLabel: { fontFamily: FONTS.textSemiBold, fontSize: 14, color: COLORS.inkSoft },
  scoreValue: { fontFamily: FONTS.number, fontSize: 44, color: COLORS.violet },
  buttons: { alignSelf: 'stretch', gap: SPACING.sm },
});
