import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { GameOption } from './game-option';

type Props = { games: readonly GameOption[] };

/** Home (FUN-01): suite name, settings and the game selector. Knows no variant: it only gets data. */
export function HomeScreen({ games }: Props) {
  const { t } = useTranslation();
  const router = useRouter();

  const openGame = ({ gameId, hasLevels }: GameOption) =>
    router.push({
      pathname: hasLevels ? '/games/[gameId]/levels' : '/games/[gameId]/play',
      params: { gameId },
    });

  return (
    <View style={styles.container}>
      <Text style={styles.title} accessibilityRole="header">
        {t('home.title')}
      </Text>
      <Text style={styles.subtitle}>{t('home.chooseGame')}</Text>
      {games.map((game) => (
        <Pressable
          key={game.gameId}
          accessibilityRole="button"
          style={styles.game}
          onPress={() => openGame(game)}
        >
          <Text style={styles.gameName}>{t(`games.${game.gameId}`)}</Text>
        </Pressable>
      ))}
      <Pressable
        accessibilityRole="button"
        style={styles.settings}
        onPress={() => router.push('/settings')}
      >
        <Text>{t('home.settings')}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  title: { fontSize: 32, fontWeight: 'bold' },
  subtitle: { fontSize: 16, marginBottom: 8 },
  game: {
    width: '100%',
    maxWidth: 320,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#208AEF',
    alignItems: 'center',
  },
  gameName: { color: '#FFFFFF', fontSize: 18, fontWeight: '600' },
  settings: { marginTop: 16, padding: 8 },
});
