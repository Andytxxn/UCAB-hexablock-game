import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { GameId } from '@/domain/shared/game-id';
import { MatchEnd } from '@/presentation/components/match-end';
import { PlayArea } from '@/presentation/components/play-area';
import { FindLevel, useVariantModule } from '@/presentation/hooks/use-variant-module';
import { MatchOutcome } from '@/presentation/viewmodel/match-outcome';
import type { IVariantModule } from '@/presentation/viewmodel/variant-module';

import { PlaceholderScreen } from './placeholder-screen';

type Props = {
  gameId: GameId;
  variant?: IVariantModule;
  /** The number of the level to play, in a level-based game; absent in the endless games. */
  level?: number;
  /** Finds the game's levels by number: the one to play and, once it is won, the next one. */
  findLevel?: FindLevel;
};

/**
 * The match, the same screen for every game: score, the progress bar when the view has one, board and pieces on offer, undo and redo, and the end-of-match panel.
 * It knows no variant: it gets an IVariantModule, or none for a game that cannot be played yet.
 */
export function MatchScreen({ gameId, variant, level, findLevel }: Props) {
  const { t } = useTranslation();
  if (!variant) {
    return <PlaceholderScreen title={t(`games.${gameId}`)} subtitle={t('match.comingSoon')} />;
  }
  return <Match gameId={gameId} variant={variant} level={level} findLevel={findLevel} />;
}

function Match({ gameId, variant, level, findLevel }: Props & { variant: IVariantModule }) {
  const { t } = useTranslation();
  const router = useRouter();
  const {
    levelMissing,
    onLevel,
    hasNextLevel,
    view,
    outcome,
    summary,
    canUndo,
    canRedo,
    play,
    undo,
    redo,
    restart,
  } = useVariantModule(variant, level, findLevel);

  // Replaces the match, so Back still leads to the level list; the hook starts the new level.
  const openLevel = (number: number) =>
    router.replace({ pathname: '/games/[gameId]/play', params: { gameId, level: String(number) } });

  if (levelMissing) {
    return <PlaceholderScreen title={t(`games.${gameId}`)} subtitle={t('levels.notFound')} />;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title} accessibilityRole="header">
        {t(`games.${gameId}`)}
      </Text>
      {view?.score.map((line) => (
        <Text key={line.label} style={styles.score}>
          {t(line.label)}: {line.value}
        </Text>
      ))}
      {view?.progress && (
        <View
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: view.progress.target, now: view.progress.current }}
          style={styles.progress}
        >
          <Text style={styles.progressText}>
            {t(view.progress.label)}: {view.progress.current}/{view.progress.target}
          </Text>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                { width: `${progressPercent(view.progress.current, view.progress.target)}%` },
              ]}
            />
          </View>
        </View>
      )}
      {view && <PlayArea view={view} onGesture={(g) => void play(g)} />}
      <View style={styles.actions}>
        {canUndo && (
          <Pressable accessibilityRole="button" style={styles.button} onPress={() => void undo()}>
            <Text style={styles.buttonText}>{t('match.undo')}</Text>
          </Pressable>
        )}
        {canRedo && (
          <Pressable accessibilityRole="button" style={styles.button} onPress={() => void redo()}>
            <Text style={styles.buttonText}>{t('match.redo')}</Text>
          </Pressable>
        )}
      </View>
      {outcome !== MatchOutcome.Playing && (
        <MatchEnd
          outcome={outcome}
          onLevel={onLevel}
          summary={summary}
          onRestart={() => void restart()}
          onNextLevel={hasNextLevel && level !== undefined ? () => openLevel(level + 1) : undefined}
        />
      )}
    </View>
  );
}

/** How full the progress bar is, 0 to 100: never past full, and empty for a target of 0. */
const progressPercent = (current: number, target: number): number =>
  target > 0 ? Math.min(100, (current / target) * 100) : 0;

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  title: { fontSize: 28, fontWeight: 'bold' },
  score: { fontSize: 20, fontWeight: '600' },
  progress: { alignSelf: 'stretch', alignItems: 'center', gap: 6 },
  progressText: { fontSize: 16, fontWeight: '600' },
  track: {
    alignSelf: 'stretch',
    height: 10,
    borderRadius: 5,
    backgroundColor: '#E5E0D8',
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: 5, backgroundColor: '#57AB5A' },
  actions: { flexDirection: 'row', gap: 12, minHeight: 48 },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#208AEF',
  },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});
