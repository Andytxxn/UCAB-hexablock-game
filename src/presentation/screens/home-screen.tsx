import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { AuthSession } from '@/application/ports/out/auth-gateway';
import { IAuthSession } from '@/application/ports/out/auth-session';
import { AppButton } from '@/presentation/components/app-button';
import { Card } from '@/presentation/components/card';
import { GameCard } from '@/presentation/components/game-card';
import { IconButton } from '@/presentation/components/icon-button';
import { Screen } from '@/presentation/components/screen';
import { COLORS } from '@/presentation/theme/colors';
import { FONTS } from '@/presentation/theme/fonts';
import { SPACING } from '@/presentation/theme/metrics';

import type { GameOption } from './game-option';

type Props = {
  games: readonly GameOption[];
  /** The device's session: who is signed in. */
  session: IAuthSession;
};

/**
 * Home (FUN-01): a greeting, settings and the game selector. Knows no variant: it only gets data.
 * With no session it opens the welcome instead, unless `?guest=1` says the player already chose to go on as a guest.
 * `?sync=failed` comes from the account screen when signing in could not sync every game.
 */
export function HomeScreen({ games, session }: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const { sync, guest } = useLocalSearchParams<{ sync?: string; guest?: string }>();
  /** `undefined` until the session is read for the first time; `null` for a guest. */
  const [user, setUser] = useState<AuthSession | null>();

  const readSession = useCallback(() => {
    let active = true;
    void session
      .current()
      .then((current) => {
        if (!active) return;
        if (current === null && guest === undefined) router.replace('/welcome');
        else setUser(current);
      })
      // A session that cannot be read never leaves the app blank: the player goes on as a guest.
      .catch(() => active && setUser(null));
    return () => {
      active = false;
    };
  }, [session, guest, router]);

  // Read again every time home comes back into focus; until the answer arrives it shows what it had.
  useFocusEffect(readSession);

  const openGame = ({ gameId, hasLevels }: GameOption) =>
    router.push({
      pathname: hasLevels ? '/games/[gameId]/levels' : '/games/[gameId]/play',
      params: { gameId },
    });

  if (user === undefined) return <Screen />;

  return (
    <Screen scroll>
      <View style={styles.top}>
        <View style={styles.greeting}>
          <Text style={styles.title} accessibilityRole="header">
            {user ? t('home.greeting', { username: user.username }) : t('home.greetingGuest')}
          </Text>
          <Text style={styles.question}>{t('home.question')}</Text>
        </View>
        <IconButton
          icon="gear"
          label={t('home.settings')}
          onPress={() => router.push('/settings')}
        />
      </View>
      {sync === 'failed' && <Text style={styles.notice}>{t('home.syncFailed')}</Text>}
      {!user && (
        <Card>
          <View style={styles.guest}>
            <Text style={styles.guestText}>{t('home.guest')}</Text>
            <AppButton label={t('home.signIn')} onPress={() => router.push('/account')} />
          </View>
        </Card>
      )}
      {games.map((game) => (
        <GameCard
          key={game.gameId}
          name={t(`games.${game.gameId}`)}
          description={t(`gameDescriptions.${game.gameId}`)}
          tones={game.tones}
          onPress={() => openGame(game)}
        />
      ))}
      <AppButton
        kind="secondary"
        label={t('home.ranking')}
        onPress={() => router.push('/ranking')}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'flex-start', gap: SPACING.md },
  greeting: { flex: 1 },
  title: { fontFamily: FONTS.title, fontSize: 28, color: COLORS.ink },
  question: { fontFamily: FONTS.text, fontSize: 17, color: COLORS.inkSoft },
  guest: { gap: SPACING.md },
  guestText: { fontFamily: FONTS.textSemiBold, fontSize: 16, color: COLORS.ink },
  notice: { fontFamily: FONTS.textSemiBold, fontSize: 14, color: COLORS.ink, textAlign: 'center' },
});
