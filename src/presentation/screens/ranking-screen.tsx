import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { IUseCase } from '@/application/ports/in/use-case';
import { LeaderboardEntry } from '@/application/ports/out/leaderboard-gateway';
import { GetLeaderboardInput } from '@/application/use-cases/get-leaderboard';
import { Card } from '@/presentation/components/card';
import { Podium } from '@/presentation/components/podium';
import { Screen } from '@/presentation/components/screen';
import { COLORS } from '@/presentation/theme/colors';
import { FONTS } from '@/presentation/theme/fonts';
import { RADIUS, SPACING } from '@/presentation/theme/metrics';

import type { GameOption } from './game-option';

type Props = {
  games: readonly GameOption[];
  getLeaderboard: IUseCase<GetLeaderboardInput, readonly LeaderboardEntry[]>;
};

/** How many players a ranking shows. */
const LIMIT = 20;

/** How many of them stand on the podium; the rest go on the list. */
const ON_PODIUM = 3;

/** The best players of each game (SPEC §10). Knows no variant: it only gets the list of games. */
export function RankingScreen({ games, getLeaderboard }: Props) {
  const { t } = useTranslation();
  const [{ gameId, tones }, setGame] = useState(games[0]);
  const [entries, setEntries] = useState<readonly LeaderboardEntry[]>([]);

  useEffect(() => {
    let active = true;
    void getLeaderboard.execute({ gameId, limit: LIMIT }).then((loaded) => {
      // An answer that arrives after the player chose another game is not for this tab.
      if (active) setEntries(loaded);
    });
    return () => {
      active = false;
    };
  }, [gameId, getLeaderboard]);

  const choose = (game: GameOption) => {
    if (game.gameId === gameId) return;
    setGame(game);
    setEntries([]);
  };

  const listed = entries.slice(ON_PODIUM);

  return (
    <Screen scroll>
      <View style={[styles.top, { backgroundColor: tones.main }]}>
        <Text style={styles.title} accessibilityRole="header">
          {t('ranking.title')}
        </Text>
        <View style={styles.tabs} accessibilityRole="tablist">
          {games.map((game) => {
            const selected = game.gameId === gameId;
            return (
              <Pressable
                key={game.gameId}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                style={[styles.tab, selected && styles.selectedTab]}
                onPress={() => choose(game)}
              >
                <Text style={[styles.tabName, selected && { color: tones.dark }]}>
                  {t(`ranking.tabs.${game.gameId}`)}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {entries.length > 0 && <Podium entries={entries} tones={tones} />}
      </View>
      {listed.length > 0 && (
        <Card>
          <View testID="ranking-list">
            {listed.map(({ rank, username, score }) => (
              <View key={username} testID="ranked-player" accessible style={styles.row}>
                <Text style={styles.rank}>{rank}</Text>
                <Text style={styles.username} numberOfLines={1}>
                  {username}
                </Text>
                <Text style={styles.score}>{score}</Text>
              </View>
            ))}
          </View>
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  // Reaches the edges of the screen, over the padding Screen gives its content.
  top: {
    marginTop: -SPACING.lg,
    marginHorizontal: -SPACING.lg,
    paddingTop: SPACING.sm,
    paddingHorizontal: SPACING.lg,
    gap: SPACING.lg,
    borderBottomLeftRadius: RADIUS.card,
    borderBottomRightRadius: RADIUS.card,
  },
  title: { fontFamily: FONTS.title, fontSize: 28, color: COLORS.ink, textAlign: 'center' },
  tabs: { flexDirection: 'row', gap: SPACING.xs },
  tab: {
    flex: 1,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADIUS.pill,
  },
  selectedTab: { backgroundColor: COLORS.white },
  tabName: { fontFamily: FONTS.button, fontSize: 16, color: COLORS.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, paddingVertical: SPACING.sm },
  rank: { minWidth: 28, fontFamily: FONTS.number, fontSize: 16, color: COLORS.inkSoft },
  username: { flex: 1, fontFamily: FONTS.textSemiBold, fontSize: 16, color: COLORS.ink },
  score: { fontFamily: FONTS.number, fontSize: 16, color: COLORS.ink },
});
