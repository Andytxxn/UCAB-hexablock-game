import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, View } from 'react-native';

import { AppButton } from '@/presentation/components/app-button';
import { HexFlower } from '@/presentation/components/hex-flower';
import { Screen } from '@/presentation/components/screen';
import { COLORS } from '@/presentation/theme/colors';
import { FONTS } from '@/presentation/theme/fonts';
import { SPACING } from '@/presentation/theme/metrics';

import { startOver } from './start-over';

type Props = {
  /** The colours of the games, for the decoration. */
  colors: readonly string[];
};

/**
 * What the app opens on when nobody is signed in: sign in, create an account or play as a guest. It never sends
 * the player anywhere by itself; home decides when to show it. `?guest=1` tells home the player chose to go on
 * without an account, and nothing is saved about it.
 */
export function WelcomeScreen({ colors }: Props) {
  const { t } = useTranslation();
  const router = useRouter();

  return (
    <Screen scroll>
      <View style={styles.container}>
        <Text style={styles.title} accessibilityRole="header">
          {t('home.title')}
        </Text>
        <HexFlower colors={colors} />
        <View style={styles.actions}>
          <AppButton label={t('welcome.signIn')} onPress={() => router.push('/account')} />
          <AppButton
            kind="secondary"
            label={t('welcome.register')}
            onPress={() => router.push({ pathname: '/account', params: { mode: 'register' } })}
          />
          <AppButton
            kind="quiet"
            label={t('welcome.playAsGuest')}
            onPress={() => startOver(router, { pathname: '/', params: { guest: '1' } })}
          />
        </View>
        <Text style={styles.note}>{t('welcome.note')}</Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', gap: SPACING.xl },
  title: { fontFamily: FONTS.title, fontSize: 36, color: COLORS.violet, textAlign: 'center' },
  actions: { gap: SPACING.md },
  note: { fontFamily: FONTS.text, fontSize: 14, color: COLORS.inkSoft, textAlign: 'center' },
});
