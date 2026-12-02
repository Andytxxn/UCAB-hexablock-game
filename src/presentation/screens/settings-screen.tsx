import { useTranslation } from 'react-i18next';

import { PlaceholderScreen } from './placeholder-screen';

/** Placeholder: the language selector and sound options come in their own branch. */
export function SettingsScreen() {
  const { t } = useTranslation();
  return <PlaceholderScreen title={t('settings.title')} />;
}
