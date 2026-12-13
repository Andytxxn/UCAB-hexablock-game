import { Stack, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { NotAuthenticatedError } from '@/application/aspects/not-authenticated-error';
import { IUseCase } from '@/application/ports/in/use-case';
import { SessionExpiredError } from '@/application/ports/out/auth-errors';
import { LeaderboardEntry } from '@/application/ports/out/leaderboard-gateway';
import { NetworkError } from '@/application/ports/out/network-error';
import { GetLeaderboardInput } from '@/application/use-cases/get-leaderboard';
import { GetLevelsInput } from '@/application/use-cases/get-levels';
import type { GameId } from '@/domain/game-id';
import { AppButton } from '@/presentation/components/app-button';
import { Card } from '@/presentation/components/card';
import { LevelChips } from '@/presentation/components/level-chips';
import { Podium } from '@/presentation/components/podium';
import { Screen } from '@/presentation/components/screen';
import { COLORS } from '@/presentation/theme/colors';
import { FONTS } from '@/presentation/theme/fonts';
import { RADIUS, SPACING } from '@/presentation/theme/metrics';
import type { LevelView } from '@/presentation/viewmodel/level-list';

import type { GameOption } from './game-option';

type Props = {
  games: readonly GameOption[];
  getLeaderboard: IUseCase<GetLeaderboardInput, readonly LeaderboardEntry[]>;
  /** How to get the levels of a game, or `undefined` for a game without levels. */
  levelsOf: (gameId: GameId) => IUseCase<GetLevelsInput, readonly LevelView[]> | undefined;
};

/** The ranking of the chosen game: on its way, here, or why it did not come. */
type Ranking =
  | { readonly status: 'loading' }
  | { readonly status: 'ready'; readonly entries: readonly LeaderboardEntry[] }
  | { readonly status: 'failed'; readonly error: unknown };

/** The level numbers of one game: those of the game chosen before are not for this one. */
type GameLevels = { readonly gameId: GameId; readonly numbers: readonly number[] };

const LOADING: Ranking = { status: 'loading' };

/** How many players a ranking shows. */
const LIMIT = 20;

/** How many of them stand on the podium; the rest go on the list. */
const ON_PODIUM = 3;

/** No session, or one the backend no longer accepts: the ranking needs the player to sign in. */
const needsSignIn = (error: unknown): boolean =>
  error instanceof NotAuthenticatedError || error instanceof SessionExpiredError;

/**
 * The best players of each game and, where the game has levels, of each level (SPEC §10). Knows no variant: it only
 * gets the list of games and how to get the levels of one.
 */
export function RankingScreen({ games, getLeaderboard, levelsOf }: Props) {
  const { t } = useTranslation();
  const [{ gameId, tones }, setGame] = useState(games[0]);
  /** The level whose ranking is shown, or `undefined` for the whole game's. */
  const [level, setLevel] = useState<number>();
  const [loadedLevels, setLoadedLevels] = useState<GameLevels>();
  const router = useRouter();
  const [ranking, setRanking] = useState<Ranking>(LOADING);
  /** Goes up with each retry, which asks for the same ranking again. */
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    // An answer that arrives after the player chose another game or level is not for this ranking.
    const show = (answer: Ranking) => {
      if (active) setRanking(answer);
    };
    getLeaderboard.execute({ gameId, level, limit: LIMIT }).then(
      (entries) => show({ status: 'ready', entries }),
      (error: unknown) => show({ status: 'failed', error }),
    );
    return () => {
      active = false;
    };
  }, [gameId, level, getLeaderboard, attempt]);

  const getLevels = levelsOf(gameId);

  useEffect(() => {
    let active = true;
    getLevels?.execute({ gameId }).then(
      (views) => {
        if (active) setLoadedLevels({ gameId, numbers: views.map((view) => view.level.number) });
      },
      () => {
        // Without its levels the game still has its own ranking, the one already on screen.
      },
    );
    return () => {
      active = false;
    };
  }, [gameId, getLevels]);

  const choose = (game: GameOption) => {
    if (game.gameId === gameId) return;
    setGame(game);
    setLevel(undefined);
    setRanking(LOADING);
  };

  const chooseLevel = (chosen: number | undefined) => {
    if (chosen === level) return;
    setLevel(chosen);
    setRanking(LOADING);
  };

  const retry = () => {
    setRanking(LOADING);
    setAttempt(attempt + 1);
  };

  const entries = ranking.status === 'ready' ? ranking.entries : [];

  const listed = entries.slice(ON_PODIUM);

  return (
    <Screen scroll>
      {/* The bar with the back button takes the game's colour too, as one piece with the top of the screen. */}
      <Stack.Screen
        options={{ headerStyle: { backgroundColor: tones.main }, headerTintColor: COLORS.ink }}
      />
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
        {getLevels && (
          // A new row for each game, so it starts scrolled to the first chip.
          <LevelChips
            key={gameId}
            levels={loadedLevels?.gameId === gameId ? loadedLevels.numbers : []}
            chosen={level}
            onChoose={chooseLevel}
            tones={tones}
          />
        )}
        {entries.length > 0 ? (
          <Podium entries={entries} tones={tones} />
        ) : (
          <View style={styles.noPodium} />
        )}
      </View>
      {ranking.status === 'loading' && (
        <Card>
          <View style={styles.message}>
            <ActivityIndicator size="large" color={tones.main} />
            <Text style={styles.messageText}>{t('ranking.loading')}</Text>
          </View>
        </Card>
      )}
      {ranking.status === 'ready' && entries.length === 0 && (
        <Card>
          <Text style={styles.messageText}>{t('ranking.empty')}</Text>
        </Card>
      )}
      {ranking.status === 'failed' && (
        <Card>
          {needsSignIn(ranking.error) ? (
            <View style={styles.message}>
              <Text style={styles.messageText}>{t('ranking.signInNeeded')}</Text>
              <AppButton label={t('ranking.signIn')} onPress={() => router.push('/account')} />
            </View>
          ) : (
            <View style={styles.message}>
              <Text style={styles.messageText}>
                {t(
                  ranking.error instanceof NetworkError
                    ? 'ranking.errors.offline'
                    : 'ranking.errors.unexpected',
                )}
              </Text>
              <AppButton label={t('ranking.retry')} onPress={retry} />
            </View>
          )}
        </Card>
      )}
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
  /** The steps touch the bottom of the coloured part; without them it keeps some space under the tabs. */
  noPodium: { height: SPACING.xs },
  message: { gap: SPACING.lg },
  messageText: {
    fontFamily: FONTS.textSemiBold,
    fontSize: 16,
    color: COLORS.ink,
    textAlign: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, paddingVertical: SPACING.sm },
  rank: { minWidth: 28, fontFamily: FONTS.number, fontSize: 16, color: COLORS.inkSoft },
  username: { flex: 1, fontFamily: FONTS.textSemiBold, fontSize: 16, color: COLORS.ink },
  score: { fontFamily: FONTS.number, fontSize: 16, color: COLORS.ink },
});
