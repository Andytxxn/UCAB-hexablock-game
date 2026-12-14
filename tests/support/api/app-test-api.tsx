import { act, fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { StyleSheet, Text } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { GetLevelsUseCase } from '@/application/use-cases/get-levels';
import { GetPreferencesUseCase } from '@/application/use-cases/get-preferences';
import { LoginUseCase } from '@/application/use-cases/login';
import { RegisterUseCase } from '@/application/use-cases/register';
import { ResetProgressUseCase } from '@/application/use-cases/reset-progress';
import { SavePreferencesUseCase } from '@/application/use-cases/save-preferences';
import { SignOutUseCase } from '@/application/use-cases/sign-out';
import { HexCoord } from '@/domain/hex/hex-coord';
import { EndlessProgress } from '@/domain/progress/endless-progress';
import { LevelProgress } from '@/domain/progress/level-progress';
import { PreviousLevelCompletedUnlock } from '@/domain/progress/previous-level-completed-unlock';
import { FitStats } from '@/domain/variants/hexa-fit/fit-stats';
import { HEXA_FIT } from '@/domain/variants/hexa-fit/hexa-fit-id';
import { GAMES } from '@/main/games';
import { initI18n } from '@/presentation/i18n/i18n';
import { Language } from '@/presentation/i18n/language';
import { AccountScreen } from '@/presentation/screens/account-screen';
import { HomeScreen } from '@/presentation/screens/home-screen';
import { LevelsScreen } from '@/presentation/screens/levels-screen';
import { MatchScreen } from '@/presentation/screens/match-screen';
import { SettingsScreen } from '@/presentation/screens/settings-screen';
import { WelcomeScreen } from '@/presentation/screens/welcome-screen';
import { FitPresenter } from '@/presentation/variants/hexa-fit/fit-presenter';
import { LevelList } from '@/presentation/viewmodel/level-list';
import { FakeAuthGateway } from '@tests/support/doubles/fake-auth-gateway';
import { FakeStats, FakeVariantFactory } from '@tests/support/doubles/fake-variant';
import { InMemoryAuthSession } from '@tests/support/doubles/in-memory-auth-session';
import { InMemoryLevelRepository } from '@tests/support/doubles/in-memory-level-repository';
import { InMemoryPreferencesRepository } from '@tests/support/doubles/in-memory-preferences-repository';
import { InMemoryProgressRepository } from '@tests/support/doubles/in-memory-progress-repository';
import { RecordingSoundPlayer } from '@tests/support/doubles/recording-sound-player';
import { RecordingVariantModule } from '@tests/support/doubles/recording-variant-module';
import { RecordingSyncProgress } from '@tests/support/doubles/recording-sync-progress';
import { FakeProgressMother } from '@tests/support/mothers/fake-progress-mother';
import { LevelMother } from '@tests/support/mothers/level-mother';
import { MatchResultMother } from '@tests/support/mothers/match-result-mother';
import { SessionMother } from '@tests/support/mothers/session-mother';

type FakeProgress = EndlessProgress<FakeStats>;

/**
 * Testing API of the screens (TST-10, TST-11): the real screens, in English, used the way the player uses them.
 * Behind them are the real use cases, against a fake backend with no accounts, so it refuses every sign-in and the
 * player stays on the account screen. The progress on the device is one game of the fake variant, which signing out
 * resets through the real use cases.
 */
export class AppTestAPI {
  private readonly backend = new FakeAuthGateway();
  private earlierTry: string | null = null;
  private signedIn = false;
  private progress = new InMemoryProgressRepository<FakeProgress>(() =>
    FakeProgressMother.neverPlayed(),
  );
  private stored?: FakeProgress;
  private readonly match = new RecordingVariantModule();
  /** The records of the level game the level selection lists: Hexa Fit, with two levels. */
  private levelRecords: FitStats[] = [];

  /** An earlier try on the same screen, which the backend refuses: it has no accounts. */
  givenThePlayerTriedToSignInWith(email: string): this {
    this.earlierTry = email;
    return this;
  }

  /** The device keeps a session from before. */
  givenThePlayerIsSignedIn(): this {
    this.signedIn = true;
    return this;
  }

  /** The device keeps the best match of the game, with these points. */
  givenAStoredHighScoreOf(points: number): this {
    this.progress = new InMemoryProgressRepository<FakeProgress>(
      () => FakeProgressMother.neverPlayed(),
      FakeProgressMother.withAHighScoreOf(points),
    );
    return this;
  }

  /** The player completed level 1 of the level game with these stars and this score. */
  givenTheFirstLevelWasCompletedWith(stars: number, score: number): this {
    this.levelRecords = [MatchResultMother.fit({ stars, score }, 1)];
    return this;
  }

  /** The match has a move to undo and none to redo. */
  givenAMoveCanBeUndoneButNoneRedone(): this {
    this.match.undoable = true;
    return this;
  }

  /** The match shows a board of 7 cells and one piece on offer under it, a line of 5 cells. */
  givenAMatchWithABoardAndAPieceOnOffer(): this {
    const line = [-2, -1, 0, 1, 2];
    const board = [-1, 0, 1].flatMap((q) => [-1, 0, 1].map((r) => HexCoord.of(q, r)));
    this.match.shown = {
      cells: board
        .filter((c) => Math.abs(c.q + c.r) <= 1)
        .map((coord) => ({ coord, label: '', color: '#E8DFF5' })),
      score: [],
      pieces: [{ cells: line.map((q) => HexCoord.of(q, 0)), color: '#FF8A3D' }],
    };
    return this;
  }

  async whenTheAppOpens(): Promise<this> {
    await this.openTheAppAt('/');
    return this;
  }

  /** The player types it where the email goes, with a password, and signs in. */
  async whenThePlayerSignsInWith(email: string): Promise<this> {
    await this.openTheAppAt('/account');
    if (this.earlierTry !== null) {
      await this.signIn(this.earlierTry);
      await screen.findByText('Wrong email or password');
    }
    await this.signIn(email);
    return this;
  }

  /**
   * The player asks for a new account as `ana_1`, with this password typed twice; `repeated` is the second
   * time, when it differs from the first.
   */
  async whenThePlayerRegistersWithThePassword(
    password: string,
    repeated = password,
  ): Promise<this> {
    await this.openTheAppAt('/account');
    await this.press("I don't have an account");
    await fireEvent.changeText(screen.getByLabelText('Username'), 'ana_1');
    await fireEvent.changeText(screen.getByLabelText('Email'), 'ana@example.com');
    await fireEvent.changeText(screen.getByLabelText('Password'), password);
    await fireEvent.changeText(screen.getByLabelText('Repeat password'), repeated);
    await this.press('Create account');
    return this;
  }

  /** From the welcome, which the app opens on without a session. */
  async whenThePlayerPlaysAsGuest(): Promise<this> {
    await this.openTheAppAt('/');
    await this.press('Play as guest');
    return this;
  }

  /** From home, through the settings. */
  async whenThePlayerSignsOut(): Promise<this> {
    await this.openTheAppAt('/');
    await this.press('Settings');
    await this.press('Sign out');
    this.stored = await this.progress.load(FakeProgressMother.GAME);
    return this;
  }

  /** The match screen of an endless game opens, then closes, as when the player goes back. */
  async whenThePlayerClosesTheMatchScreen(): Promise<this> {
    await this.openTheMatch();
    await screen.unmount();
    await this.settle();
    return this;
  }

  /** The level selection of the level game opens, over its real use case and in-memory levels and progress. */
  async whenTheLevelsAreListed(): Promise<this> {
    initI18n(Language.English);
    const progress = new InMemoryProgressRepository<LevelProgress<FitStats>>(
      (gameId) => ({ gameId, levels: [] }),
      { gameId: HEXA_FIT, levels: this.levelRecords },
    );
    const getLevels = new LevelList(
      new GetLevelsUseCase(
        new InMemoryLevelRepository(LevelMother.firstLevelsOf(HEXA_FIT, 2)),
        progress,
        new PreviousLevelCompletedUnlock(),
      ),
      new FitPresenter(),
    );
    await renderRouter(
      { index: () => <LevelsScreen gameId={HEXA_FIT} getLevels={getLevels} /> },
      { initialUrl: '/' },
    );
    await this.settle();
    return this;
  }

  async whenTheMatchOpens(): Promise<this> {
    await this.openTheMatch();
    return this;
  }

  /** The match opens on a screen that leaves the board and the pieces a room of this size, in pixels. */
  async whenTheMatchOpensInARoomOf(width: number, height: number): Promise<this> {
    await this.openTheMatch();
    await fireEvent(screen.getByTestId('play-area'), 'layout', {
      nativeEvent: { layout: { x: 0, y: 0, width, height } },
    });
    await this.settle();
    return this;
  }

  /** With the button of the match screen, while the match is being played. */
  async whenThePlayerGoesBackDuringTheMatch(): Promise<this> {
    await this.openTheMatch();
    await this.press('Leave');
    return this;
  }

  /** The player goes back and, asked whether to leave, chooses to keep playing. */
  async whenThePlayerGoesBackAndKeepsPlaying(): Promise<this> {
    await this.whenThePlayerGoesBackDuringTheMatch();
    await this.press('Keep playing');
    return this;
  }

  /** The player goes back and, asked whether to leave, leaves. */
  async whenThePlayerGoesBackAndLeaves(): Promise<this> {
    await this.whenThePlayerGoesBackDuringTheMatch();
    await this.press('Leave match');
    return this;
  }

  thenThePlayerReads(text: string): this {
    expect(screen.getByText(text)).toBeOnTheScreen();
    return this;
  }

  thenThePlayerIsOnTheWelcome(): this {
    expect(screen.getByText('Play as guest')).toBeOnTheScreen();
    return this;
  }

  thenTheDeviceKeepsNoHighScore(): this {
    expect(this.stored).toEqual(FakeProgressMother.neverPlayed());
    return this;
  }

  thenThePlayerSeesTheGames(...names: string[]): this {
    expect(screen.queryByText('Play as guest')).not.toBeOnTheScreen();
    names.forEach((name) => expect(screen.getByText(name)).toBeOnTheScreen());
    return this;
  }

  thenTheBackendReceivedOnly(...emails: string[]): this {
    expect(this.backend.emailsReceived).toEqual(emails);
    return this;
  }

  /** Something on the screen is described to a screen reader with this text, such as a row of stars. */
  thenTheScreenDescribes(label: string): this {
    expect(screen.getByLabelText(label)).toBeOnTheScreen();
    return this;
  }

  thenTheBackendReceivedNothing(): this {
    expect(this.backend.emailsReceived).toEqual([]);
    return this;
  }

  thenThePlayerIsAskedWhetherToLeave(): this {
    expect(screen.getByText('Leave the match?')).toBeOnTheScreen();
    return this;
  }

  thenThePlayerIsInTheMatchAndNotAsked(): this {
    expect(screen.getByRole('header', { name: 'Hexa Merge' })).toBeOnTheScreen();
    expect(screen.queryByText('Leave the match?')).not.toBeOnTheScreen();
    return this;
  }

  thenThePlayerIsOutOfTheMatch(): this {
    expect(screen.getByText('The games')).toBeOnTheScreen();
    expect(screen.queryByRole('header', { name: 'Hexa Merge' })).not.toBeOnTheScreen();
    return this;
  }

  thenTheButtonCanBePressed(button: string): this {
    expect(screen.getByRole('button', { name: button })).toBeEnabled();
    return this;
  }

  /** The button is on the screen, in its place, but does nothing. */
  thenTheButtonIsShownDisabled(button: string): this {
    expect(screen.getByRole('button', { name: button })).toBeDisabled();
    return this;
  }

  /** The board and the row of pieces under it, one above the other, as they are drawn. */
  thenTheBoardAndThePiecesAreNoTallerThan(pixels: number): this {
    const height = (label: string): number =>
      Number(StyleSheet.flatten(screen.getByLabelText(label).props.style).height);
    expect(height('board') + height('pieces')).toBeLessThanOrEqual(pixels);
    return this;
  }

  thenTheUnfinishedMatchWasSavedOnce(): this {
    expect(this.match.unfinishedSaves).toBe(1);
    return this;
  }

  private async openTheAppAt(initialUrl: string): Promise<void> {
    initI18n(Language.English);
    const session = new InMemoryAuthSession();
    if (this.signedIn) await session.save(SessionMother.ofAna());
    const preferences = new InMemoryPreferencesRepository();
    const getPreferences = new GetPreferencesUseCase(preferences, {
      language: Language.English,
      soundOn: true,
    });
    const savePreferences = new SavePreferencesUseCase(preferences, new RecordingSoundPlayer());
    await renderRouter(
      {
        index: () => <HomeScreen games={GAMES} session={session} />,
        welcome: () => <WelcomeScreen colors={GAMES.map(({ tones }) => tones.main)} />,
        settings: () => (
          <SettingsScreen
            getPreferences={getPreferences}
            savePreferences={savePreferences}
            session={session}
            signOut={
              new SignOutUseCase(
                [new ResetProgressUseCase(new FakeVariantFactory(), this.progress)],
                session,
              )
            }
          />
        ),
        account: () => (
          <AccountScreen
            login={new LoginUseCase(this.backend, session)}
            register={new RegisterUseCase(this.backend, session)}
            syncProgress={new RecordingSyncProgress()}
            games={[]}
          />
        ),
      },
      { initialUrl },
    );
    await this.settle();
  }

  /**
   * The match screen of an endless game, opened from a screen that stands for the games. It is inside the root
   * view of the gestures, as every screen of the app is: the board and the pieces need it.
   */
  private async openTheMatch(): Promise<void> {
    initI18n(Language.English);
    await renderRouter(
      {
        index: () => <Text>The games</Text>,
        match: () => (
          <GestureHandlerRootView>
            <MatchScreen gameId="hexa-merge" variant={this.match} />
          </GestureHandlerRootView>
        ),
      },
      { initialUrl: '/match' },
    );
    await this.settle();
  }

  private async press(button: string): Promise<void> {
    await fireEvent.press(screen.getByRole('button', { name: button }));
    await this.settle();
  }

  /** Lets what the screens read on opening arrive: the session and the preferences. */
  private async settle(): Promise<void> {
    await act(async () => {});
  }

  private async signIn(email: string): Promise<void> {
    await fireEvent.changeText(screen.getByLabelText('Email'), email);
    await fireEvent.changeText(screen.getByLabelText('Password'), 'hexa-1234');
    await fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
  }
}
