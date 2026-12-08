import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { MatchOutcome } from '@/presentation/viewmodel/match-outcome';
import type { MatchSummary } from '@/presentation/viewmodel/match-summary';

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
};

/**
 * The end-of-match panel (FUN-07), the same for every game. The title follows the outcome; the buttons follow
 * whether a level was played, never which game it is. A won game is "won" even without levels (Hexa Merge
 * reaches its target tile); a lost game without levels is simply over.
 */
export function MatchEnd({ outcome, onLevel, summary, onRestart, onNextLevel }: Props) {
  const { t } = useTranslation();
  const won = outcome === MatchOutcome.Won;
  const title = won ? 'match.won' : onLevel ? 'match.lost' : 'match.gameOver';
  const restart = !onLevel ? 'match.newMatch' : won ? 'match.playAgain' : 'match.retry';

  return (
    <View style={styles.overlay}>
      <Text style={styles.title} accessibilityRole="alert">
        {t(title)}
      </Text>
      {summary && (
        <Text style={styles.line}>
          {t('match.score')}: {summary.score}
        </Text>
      )}
      {summary?.stars !== undefined && (
        <Text style={styles.line}>
          {t('match.stars')}: {summary.stars}
        </Text>
      )}
      {onNextLevel && (
        <Pressable accessibilityRole="button" style={styles.button} onPress={onNextLevel}>
          <Text style={styles.buttonText}>{t('match.nextLevel')}</Text>
        </Pressable>
      )}
      <Pressable accessibilityRole="button" style={styles.button} onPress={onRestart}>
        <Text style={styles.buttonText}>{t(restart)}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
  },
  title: { fontSize: 32, fontWeight: 'bold' },
  line: { fontSize: 20, fontWeight: '600' },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#208AEF',
  },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});
