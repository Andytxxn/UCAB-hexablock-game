import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { IUseCase } from '@/application/ports/in/use-case';
import { Preferences } from '@/application/ports/out/preferences-repository';
import { Language } from '@/presentation/i18n/language';

type Props = {
  getPreferences: IUseCase<void, Preferences>;
  savePreferences: IUseCase<Preferences, void>;
};

const LANGUAGES = Object.values(Language);

/**
 * Settings (FUN-01): the language (FUN-11) and the sound (FUN-10). It shows a change at once and saves it through
 * the use case, which also mutes or unmutes the sound; it never touches storage or audio.
 */
export function SettingsScreen({ getPreferences, savePreferences }: Props) {
  const { t, i18n } = useTranslation();
  const [preferences, setPreferences] = useState<Preferences>();

  useEffect(() => {
    let active = true;
    void getPreferences.execute().then((loaded) => active && setPreferences(loaded));
    return () => {
      active = false;
    };
  }, [getPreferences]);

  const change = (next: Preferences) => {
    setPreferences(next);
    // A failed save is logged by the aspect; the change still applies until the app closes.
    void savePreferences.execute(next).catch(() => undefined);
  };

  const chooseLanguage = (language: Language) => {
    void i18n.changeLanguage(language);
    if (preferences) change({ ...preferences, language });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title} accessibilityRole="header">
        {t('settings.title')}
      </Text>
      {preferences && (
        <>
          <Text style={styles.label}>{t('settings.language')}</Text>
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
          <View style={styles.row}>
            <Text style={styles.label}>{t('settings.sound')}</Text>
            <Switch
              accessibilityLabel={t('settings.sound')}
              value={preferences.soundOn}
              onValueChange={(soundOn) => change({ ...preferences, soundOn })}
            />
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', gap: 16, padding: 24 },
  title: { fontSize: 28, fontWeight: 'bold' },
  label: { fontSize: 18 },
  languages: { flexDirection: 'row', gap: 12 },
  language: { paddingVertical: 10, paddingHorizontal: 20, borderRadius: 8, borderWidth: 1 },
  selected: { backgroundColor: '#dbeafe' },
  languageText: { fontSize: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
