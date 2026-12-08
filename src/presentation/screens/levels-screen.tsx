import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { IUseCase } from '@/application/ports/in/use-case';
import { GetLevelsInput, LevelWithState } from '@/application/use-cases/get-levels';
import { LevelState } from '@/domain/progress/level-state';
import type { GameId } from '@/domain/shared/game-id';

type Props = {
  gameId: GameId;
  /** The game's GetLevels, through its input port: the screen never learns which game it shows. */
  getLevels: IUseCase<GetLevelsInput, readonly LevelWithState[]>;
};

/**
 * Level selection (FUN-02), the same screen for every level-based game: each level with its difficulty and state,
 * and how many are completed. A locked level is shown but cannot be opened.
 */
export function LevelsScreen({ gameId, getLevels }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const [levels, setLevels] = useState<readonly LevelWithState[]>([]);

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
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title} accessibilityRole="header">
        {t(`games.${gameId}`)}
      </Text>
      <Text style={styles.progress}>
        {t('levels.progress', { completed, total: levels.length })}
      </Text>
      {levels.map(({ level, state }) => {
        const locked = state === LevelState.Locked;
        return (
          <Pressable
            key={level.id}
            accessibilityRole="button"
            accessibilityState={{ disabled: locked }}
            disabled={locked}
            style={[styles.level, locked && styles.locked]}
            onPress={() => openLevel(level.number)}
          >
            <Text style={styles.levelName}>{t('levels.number', { number: level.number })}</Text>
            <View style={styles.details}>
              <Text style={styles.detail}>{t(`levels.difficulty.${level.difficulty}`)}</Text>
              <Text style={styles.detail}>{t(`levels.state.${state}`)}</Text>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', gap: 12, padding: 24 },
  title: { fontSize: 28, fontWeight: 'bold' },
  progress: { fontSize: 16, marginBottom: 8 },
  level: {
    width: '100%',
    maxWidth: 320,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: '#208AEF',
  },
  locked: { backgroundColor: '#9AA4AE' },
  levelName: { color: '#FFFFFF', fontSize: 18, fontWeight: '600' },
  details: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  detail: { color: '#FFFFFF', fontSize: 14 },
});
