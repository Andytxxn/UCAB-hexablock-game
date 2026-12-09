import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AuthSession } from '@/application/ports/out/auth-gateway';
import { IAuthSession } from '@/application/ports/out/auth-session';

import type { GameOption } from './game-option';

type Props = {
  games: readonly GameOption[];
  /** The device's session: who is signed in, and signing out. */
  session: IAuthSession;
};

/**
 * Home (FUN-01): suite name, settings, the game selector and the account. Knows no variant: it only gets data.
 * `?sync=failed` comes from the account screen when signing in could not sync every game.
 */
export function HomeScreen({ games, session }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const { sync } = useLocalSearchParams<{ sync?: string }>();
  const [user, setUser] = useState<AuthSession | null>(null);

  const readSession = useCallback(() => {
    let active = true;
    void session.current().then((current) => {
      if (active) setUser(current);
    });
    return () => {
      active = false;
    };
  }, [session]);

  // Read again every time home comes back into focus, so signing in or out elsewhere shows up.
  useFocusEffect(readSession);

  const signOut = async () => {
    await session.clear();
    setUser(null);
  };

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
      {user ? (
        <View style={styles.account}>
          <Text>{t('home.signedInAs', { username: user.username })}</Text>
          <Pressable accessibilityRole="button" style={styles.link} onPress={() => void signOut()}>
            <Text>{t('home.signOut')}</Text>
          </Pressable>
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          style={styles.link}
          onPress={() => router.push('/account')}
        >
          <Text>{t('home.signIn')}</Text>
        </Pressable>
      )}
      {sync === 'failed' && <Text style={styles.notice}>{t('home.syncFailed')}</Text>}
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
  account: { alignItems: 'center' },
  link: { padding: 8 },
  notice: { maxWidth: 320, textAlign: 'center', color: '#8A6D00' },
});
