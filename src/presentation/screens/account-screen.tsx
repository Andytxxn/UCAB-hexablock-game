import { useRouter } from 'expo-router';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { IUseCase } from '@/application/ports/in/use-case';
import {
  AccountAlreadyExistsError,
  InvalidAccountDataError,
  InvalidCredentialsError,
} from '@/application/ports/out/auth-errors';
import { AuthSession, LoginInput, RegisterInput } from '@/application/ports/out/auth-gateway';
import { BackendNotConfiguredError } from '@/application/ports/out/backend-not-configured-error';
import { NetworkError } from '@/application/ports/out/network-error';
import { SyncProgressInput } from '@/application/use-cases/sync-progress';
import { AppButton } from '@/presentation/components/app-button';
import { Card } from '@/presentation/components/card';
import { Screen } from '@/presentation/components/screen';
import { COLORS } from '@/presentation/theme/colors';
import { FONTS } from '@/presentation/theme/fonts';
import { RADIUS, SPACING } from '@/presentation/theme/metrics';

import type { GameOption } from './game-option';
import { startOver } from './start-over';

type Props = {
  login: IUseCase<LoginInput, AuthSession>;
  register: IUseCase<RegisterInput, AuthSession>;
  /** Any game, by `gameId`: the screen syncs every game it receives, never asking which one it is. */
  syncProgress: IUseCase<SyncProgressInput, void>;
  games: readonly GameOption[];
  /** Opens ready to create an account instead of signing in. */
  startRegistering?: boolean;
};

type Mode = 'signIn' | 'register';

/** The port errors the player can do something about, each with its message; any other is `unexpected`. */
const ERROR_MESSAGES: readonly [new (...args: never[]) => Error, string][] = [
  [InvalidCredentialsError, 'account.errors.invalidCredentials'],
  [AccountAlreadyExistsError, 'account.errors.accountExists'],
  [InvalidAccountDataError, 'account.errors.invalidData'],
  [NetworkError, 'account.errors.offline'],
  [BackendNotConfiguredError, 'account.errors.notConfigured'],
];

/** The backend's own rule for an email: one "@", no spaces and a dot in the domain. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The i18n key of the message for a failed sign-in or registration. */
export function accountErrorKey(error: unknown): string {
  return ERROR_MESSAGES.find(([type]) => error instanceof type)?.[1] ?? 'account.errors.unexpected';
}

/**
 * Sign in or create an account (§10 of the spec). Once the session exists, the progress of every game is synced
 * with the backend and the player goes back home; a failed sync keeps the session and is reported there.
 */
export function AccountScreen({
  login,
  register,
  syncProgress,
  games,
  startRegistering = false,
}: Props) {
  const { t } = useTranslation();
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(startRegistering ? 'register' : 'signIn');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const authenticate = (account: LoginInput) =>
    mode === 'signIn' ? login.execute(account) : register.execute({ username, ...account });

  const submit = async () => {
    // Keyboards often leave a space after a completed email.
    const typedEmail = email.trim();
    if (!EMAIL.test(typedEmail)) {
      setError('account.errors.notAnEmail');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await authenticate({ email: typedEmail, password });
    } catch (failure) {
      setError(accountErrorKey(failure));
      setBusy(false);
      return;
    }
    const syncs = await Promise.allSettled(
      games.map(({ gameId }) => syncProgress.execute({ gameId })),
    );
    const syncFailed = syncs.some(({ status }) => status === 'rejected');
    startOver(router, { pathname: '/', params: syncFailed ? { sync: 'failed' } : {} });
  };

  const toggleMode = () => {
    setMode(mode === 'signIn' ? 'register' : 'signIn');
    setError(null);
  };

  return (
    <Screen scroll>
      <View style={styles.container}>
        <Text style={styles.title} accessibilityRole="header">
          {t(mode === 'signIn' ? 'account.signInTitle' : 'account.registerTitle')}
        </Text>
        <Card>
          <View style={styles.fields}>
            {mode === 'register' && (
              <View style={styles.field}>
                <Text style={styles.label}>{t('account.username')}</Text>
                <TextInput
                  accessibilityLabel={t('account.username')}
                  autoCapitalize="none"
                  autoComplete="username"
                  style={styles.input}
                  value={username}
                  onChangeText={setUsername}
                />
                <Text style={styles.help}>{t('account.usernameHelp')}</Text>
              </View>
            )}
            <View style={styles.field}>
              <Text style={styles.label}>{t('account.email')}</Text>
              <TextInput
                accessibilityLabel={t('account.email')}
                placeholder={t('account.emailExample')}
                placeholderTextColor={COLORS.inkSoft}
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                style={styles.input}
                value={email}
                onChangeText={setEmail}
              />
            </View>
            <View style={styles.field}>
              <Text style={styles.label}>{t('account.password')}</Text>
              <TextInput
                accessibilityLabel={t('account.password')}
                autoCapitalize="none"
                secureTextEntry
                style={styles.input}
                value={password}
                onChangeText={setPassword}
              />
            </View>
          </View>
        </Card>
        <Text style={styles.error} accessibilityLiveRegion="polite">
          {error ? t(error) : ''}
        </Text>
        <AppButton
          label={t(mode === 'signIn' ? 'account.signIn' : 'account.register')}
          disabled={busy}
          onPress={() => void submit()}
        />
        <AppButton
          kind="quiet"
          label={t(mode === 'signIn' ? 'account.toRegister' : 'account.toSignIn')}
          onPress={toggleMode}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', gap: SPACING.md },
  title: { fontFamily: FONTS.title, fontSize: 28, color: COLORS.ink, textAlign: 'center' },
  fields: { gap: SPACING.md },
  field: { gap: SPACING.xs },
  label: { fontFamily: FONTS.textSemiBold, fontSize: 14, color: COLORS.ink },
  help: { fontFamily: FONTS.text, fontSize: 12, color: COLORS.inkSoft },
  input: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.small,
    borderWidth: 1,
    borderColor: COLORS.lilacDark,
    fontFamily: FONTS.text,
    fontSize: 16,
    color: COLORS.ink,
  },
  // Reserves its line even when empty, so the button does not move when a message appears.
  error: {
    minHeight: 20,
    fontFamily: FONTS.textSemiBold,
    fontSize: 14,
    color: COLORS.error,
    textAlign: 'center',
  },
});
