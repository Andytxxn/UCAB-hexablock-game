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
  /** The level to play, in a level-based game; absent in the endless games. */
  findLevel?: FindLevel;
};

/**
 * The match, the same screen for every game: score, board and pieces on offer, undo and redo, and the end-of-match panel.
 * It knows no variant: it gets an IVariantModule, or none for a game that cannot be played yet.
 */
export function MatchScreen({ gameId, variant, findLevel }: Props) {
  const { t } = useTranslation();
  if (!variant) {
    return <PlaceholderScreen title={t(`games.${gameId}`)} subtitle={t('match.comingSoon')} />;
  }
  return <Match gameId={gameId} variant={variant} findLevel={findLevel} />;
}

function Match({ gameId, variant, findLevel }: Props & { variant: IVariantModule }) {
  const { t } = useTranslation();
  const {
    levelMissing,
    onLevel,
    view,
    outcome,
    summary,
    canUndo,
    canRedo,
    play,
    undo,
    redo,
    restart,
  } = useVariantModule(variant, findLevel);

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
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16, padding: 24 },
  title: { fontSize: 28, fontWeight: 'bold' },
  score: { fontSize: 20, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 12, minHeight: 48 },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#208AEF',
  },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});
