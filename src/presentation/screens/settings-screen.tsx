import { useFocusEffect, useRouter } from 'expo-router';
import { PropsWithChildren, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { IUseCase } from '@/application/ports/in/use-case';
import { AuthSession } from '@/application/ports/out/auth-gateway';
import { IAuthSession } from '@/application/ports/out/auth-session';
import { Preferences } from '@/application/ports/out/preferences-repository';
import { AppButton } from '@/presentation/components/app-button';
import { Card } from '@/presentation/components/card';
import { Screen } from '@/presentation/components/screen';
import { Language } from '@/presentation/i18n/language';
import { COLORS } from '@/presentation/theme/colors';
import { FONTS } from '@/presentation/theme/fonts';
import { RADIUS, SPACING } from '@/presentation/theme/metrics';

import { startOver } from './start-over';

type Props = {
  getPreferences: IUseCase<void, Preferences>;
  savePreferences: IUseCase<Preferences, void>;
  /** The device's session: who is signed in. */
  session: IAuthSession;
  /** Empties the progress on the device, then clears the session. */
  signOut: IUseCase<void, void>;
  /** The version of the app, when it is known. */
  version?: string;
};

const LANGUAGES = Object.values(Language);

/**
 * Settings (FUN-01): the language (FUN-11), the sound (FUN-10), the account and the credits (TEAM-01). It shows a
 * change of language or sound at once and saves it through the use case, which also mutes or unmutes the sound; it
 * never touches storage or audio.
 */
export function SettingsScreen({
  getPreferences,
  savePreferences,
  session,
  signOut,
  version,
}: Props) {
  const { t, i18n } = useTranslation();
  const router = useRouter();
  const [preferences, setPreferences] = useState<Preferences>();
  /** `undefined` until the session is read; `null` for a guest. */
  const [user, setUser] = useState<AuthSession | null>();

  useEffect(() => {
    let active = true;
    void getPreferences.execute().then((loaded) => active && setPreferences(loaded));
    return () => {
      active = false;
    };
  }, [getPreferences]);

  // Read again every time the screen comes back into focus.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      void session
        .current()
        .catch(() => null)
        .then((current) => active && setUser(current));
      return () => {
        active = false;
      };
    }, [session]),
  );

  const change = (next: Preferences) => {
    setPreferences(next);
    // A failed save is logged by the aspect; the change still applies until the app closes.
    void savePreferences.execute(next).catch(() => undefined);
  };

  const chooseLanguage = (language: Language) => {
    void i18n.changeLanguage(language);
    if (preferences) change({ ...preferences, language });
  };

  const leave = async () => {
    try {
      await signOut.execute();
    } catch {
      // Logged by the aspect; the player stays signed in, with their progress, and can try again.
      return;
    }
    startOver(router, '/welcome');
  };

  return (
    <Screen scroll>
      <Text style={styles.title} accessibilityRole="header">
        {t('settings.title')}
      </Text>
      {preferences && (
        <>
          <Section title={t('settings.language')}>
            <View style={styles.languages}>
              {LANGUAGES.map((language) => {
                const selected = preferences.language === language;
                return (
                  <Pressable
                    key={language}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    style={[styles.language, selected && styles.selected]}
                    onPress={() => chooseLanguage(language)}
                  >
                    <Text style={styles.languageText}>{t(`settings.languages.${language}`)}</Text>
                  </Pressable>
                );
              })}
            </View>
          </Section>
          <Card>
            <View style={styles.row}>
              <Text style={[styles.sectionTitle, styles.rowText]}>{t('settings.sound')}</Text>
              <Switch
                accessibilityLabel={t('settings.sound')}
                trackColor={{ true: COLORS.violet, false: COLORS.disabled }}
                thumbColor={COLORS.white}
                value={preferences.soundOn}
                onValueChange={(soundOn) => change({ ...preferences, soundOn })}
              />
            </View>
          </Card>
        </>
      )}
      {user !== undefined && (
        <Section title={t('settings.account')}>
          {user ? (
            <>
              <Text style={styles.text}>
                {t('settings.signedInAs', { username: user.username })}
              </Text>
              <AppButton
                kind="secondary"
                label={t('settings.signOut')}
                onPress={() => void leave()}
              />
            </>
          ) : (
            <AppButton label={t('settings.signIn')} onPress={() => router.push('/account')} />
          )}
        </Section>
      )}
      <Section title={t('settings.about')}>
        {version !== undefined && (
          <Text style={styles.text}>{t('settings.version', { version })}</Text>
        )}
        <Text style={styles.text}>{t('settings.audioCredits')}</Text>
      </Section>
    </Screen>
  );
}

function Section({ title, children }: PropsWithChildren<{ title: string }>) {
  return (
    <Card>
      <View style={styles.section}>
        <Text style={styles.sectionTitle} accessibilityRole="header">
          {title}
        </Text>
        {children}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  title: { fontFamily: FONTS.title, fontSize: 28, color: COLORS.ink },
  section: { gap: SPACING.md },
  sectionTitle: { fontFamily: FONTS.subtitle, fontSize: 18, color: COLORS.ink },
  text: { fontFamily: FONTS.text, fontSize: 16, color: COLORS.ink },
  languages: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  language: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.small,
    borderWidth: 2,
    borderColor: COLORS.line,
  },
  selected: { backgroundColor: COLORS.lilac, borderColor: COLORS.violet },
  languageText: { fontFamily: FONTS.textSemiBold, fontSize: 16, color: COLORS.ink },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  rowText: { flex: 1 },
});
