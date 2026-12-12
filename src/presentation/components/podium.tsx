import { StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import type { LeaderboardEntry } from '@/application/ports/out/leaderboard-gateway';
import { COLORS } from '@/presentation/theme/colors';
import { FONTS } from '@/presentation/theme/fonts';
import type { GameTones } from '@/presentation/theme/game-tones';
import { RADIUS, SPACING } from '@/presentation/theme/metrics';

type Props = {
  /** From first to last; only the first three get on the podium, or fewer when there are fewer. */
  entries: readonly LeaderboardEntry[];
  /** The colours of the game, for the second and third steps. */
  tones: GameTones;
};

/** How high each step is, in pixels, from the first place to the third. */
const STEP_HEIGHTS = [148, 116, 96];

/** The places from left to right: the winner stands in the middle. */
const LEFT_TO_RIGHT = [1, 0, 2];

/**
 * The best three players. Each step shows the rank the backend gave, so tied players show the same one. Every text
 * is dark, as the theme asks on `main`, `light` and yellow.
 */
export function Podium({ entries, tones }: Props) {
  return (
    <View testID="podium" style={styles.podium}>
      {LEFT_TO_RIGHT.filter((place) => place < entries.length).map((place) => {
        const { rank, username, score } = entries[place];
        const winner = place === 0;
        return (
          <View key={username} testID="ranked-player" accessible style={styles.place}>
            {winner && <Crown />}
            <View
              style={[
                styles.step,
                {
                  minHeight: STEP_HEIGHTS[place],
                  backgroundColor: winner ? COLORS.yellow : tones.light,
                },
              ]}
            >
              <Text style={styles.rank}>{rank}</Text>
              <Text style={styles.username} numberOfLines={1}>
                {username}
              </Text>
              <Text style={styles.score}>{score}</Text>
            </View>
          </View>
        );
      })}
    </View>
  );
}

/** Only a drawing: the rank already says who is first. */
function Crown() {
  return (
    <Svg width={40} height={32} viewBox="0 0 40 32">
      <Path
        d="M5 27 L2 8 L12 16 L20 3 L28 16 L38 8 L35 27 Z"
        fill={COLORS.yellow}
        stroke={COLORS.ink}
        strokeWidth={2}
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  podium: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  place: { flex: 1, maxWidth: 140, alignItems: 'center', gap: SPACING.xs },
  step: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.sm,
    borderTopLeftRadius: RADIUS.button,
    borderTopRightRadius: RADIUS.button,
  },
  rank: { fontFamily: FONTS.number, fontSize: 32, color: COLORS.ink },
  username: { fontFamily: FONTS.textBold, fontSize: 15, color: COLORS.ink },
  score: { fontFamily: FONTS.number, fontSize: 16, color: COLORS.ink },
});
