import { Fredoka_500Medium } from '@expo-google-fonts/fredoka/500Medium';
import { Fredoka_600SemiBold } from '@expo-google-fonts/fredoka/600SemiBold';
import { Fredoka_700Bold } from '@expo-google-fonts/fredoka/700Bold';
import { Nunito_400Regular } from '@expo-google-fonts/nunito/400Regular';
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Platform } from 'react-native';

/** The font files the app loads when it starts. Each weight is a family of its own. */
export const FONT_FILES = {
  Fredoka_500Medium,
  Fredoka_600SemiBold,
  Fredoka_700Bold,
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
};

/** On a phone a font that did not load becomes the system's; a browser would pick a serif one instead. */
const family = (name: keyof typeof FONT_FILES): string =>
  Platform.OS === 'web' ? `${name}, system-ui, sans-serif` : name;

/**
 * The `fontFamily` of every text: Fredoka for titles, buttons and numbers, Nunito for the rest. The weight is in
 * the family, so styles that use them set no `fontWeight`.
 */
export const FONTS = {
  title: family('Fredoka_700Bold'),
  subtitle: family('Fredoka_500Medium'),
  button: family('Fredoka_600SemiBold'),
  number: family('Fredoka_600SemiBold'),
  text: family('Nunito_400Regular'),
  textSemiBold: family('Nunito_600SemiBold'),
  textBold: family('Nunito_700Bold'),
};
