import { act, fireEvent, screen, within } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import { NotAuthenticatedError } from '@/application/aspects/not-authenticated-error';
import { SessionExpiredError } from '@/application/ports/out/auth-errors';
import { LeaderboardEntry } from '@/application/ports/out/leaderboard-gateway';
import { NetworkError } from '@/application/ports/out/network-error';
import { LoginUseCase } from '@/application/use-cases/login';
import { RegisterUseCase } from '@/application/use-cases/register';
import { GAMES } from '@/main/games';
import { initI18n } from '@/presentation/i18n/i18n';
import { Language } from '@/presentation/i18n/language';
import { AccountScreen } from '@/presentation/screens/account-screen';
import { HomeScreen } from '@/presentation/screens/home-screen';
import { RankingScreen } from '@/presentation/screens/ranking-screen';
import { FakeAuthGateway } from '@tests/support/doubles/fake-auth-gateway';
import { FakeGetLeaderboard } from '@tests/support/doubles/fake-get-leaderboard';
import { InMemoryAuthSession } from '@tests/support/doubles/in-memory-auth-session';
import { RecordingSyncProgress } from '@tests/support/doubles/recording-sync-progress';

/**
 * Testing API of the ranking screen (TST-10, SPEC §10): the real screen, used the way the player uses it, over a
 * fake GetLeaderboard. A ranking is given as the usernames from first to last: the last one has 100 points and
 * each one above has 100 more.
 */
export class RankingTestAPI {
  private readonly leaderboard = new FakeGetLeaderboard();
  private language = Language.English;
  private releaseLateAnswers = () => {};

  givenTheRankingOf(gameId: string, ...usernames: string[]): this {
    this.leaderboard.seed(gameId, ranked(usernames));
    return this;
  }

  givenTheRankingHasPlayers(gameId: string, count: number): this {
    return this.givenTheRankingOf(
      gameId,
      ...Array.from({ length: count }, (_, i) => `player_${i + 1}`),
    );
  }

  /** Its answer arrives only after everything the player does. */
  givenTheRankingArrivesLate(gameId: string): this {
    this.releaseLateAnswers = this.leaderboard.hold(gameId);
    return this;
  }

  givenThePlayerHasNoSession(): this {
    this.leaderboard.failOnce(new NotAuthenticatedError());
    return this;
  }

  /** The backend no longer accepts the session the device keeps. */
  givenTheSessionHasExpired(): this {
    this.leaderboard.failOnce(new SessionExpiredError());
    return this;
  }

  givenTheNetworkFailsOnce(): this {
    this.leaderboard.failOnce(new NetworkError('no network'));
    return this;
  }

  givenTheAppIsInSpanish(): this {
    this.language = Language.Spanish;
    return this;
  }

  async whenTheRankingOpens(): Promise<this> {
    await this.openTheAppAt('/ranking');
    return this;
  }

  /** From home, as a guest. */
  async whenThePlayerOpensTheRankingFromHome(): Promise<this> {
    await this.openTheAppAt('/?guest=1');
    await this.press('Ranking');
    return this;
  }

  /** From the ranking, which opens on the first game. */
  async whenThePlayerChoosesTheTab(name: string): Promise<this> {
    await this.openTheAppAt('/ranking');
    await fireEvent.press(screen.getByRole('tab', { name }));
    await this.settle();
    this.releaseLateAnswers();
    await this.settle();
    return this;
  }

  async whenThePlayerAsksToSignIn(): Promise<this> {
    await this.openTheAppAt('/ranking');
    await this.press('Sign in');
    return this;
  }

  async whenThePlayerRetries(): Promise<this> {
    await this.openTheAppAt('/ranking');
    await this.press('Try again');
    return this;
  }

  thenThePlayerReads(text: string): this {
    expect(screen.getByText(text)).toBeOnTheScreen();
    return this;
  }

  thenThePlayerIsOnTheAccount(): this {
    expect(screen.getByLabelText('Email')).toBeOnTheScreen();
    return this;
  }

  thenTheChosenTabIs(name: string): this {
    expect(screen.getByRole('tab', { selected: true })).toHaveTextContent(name);
    return this;
  }

  /** Each place as "rank username score", from the first one. */
  thenThePodiumShows(...places: string[]): this {
    expect(rowsOf('podium').sort()).toEqual(places);
    return this;
  }

  /** Each row as "rank username score", from top to bottom. */
  thenTheListShows(...rows: string[]): this {
    expect(rowsOf('ranking-list')).toEqual(rows);
    return this;
  }

  thenThereIsNoList(): this {
    expect(screen.queryByTestId('ranking-list')).not.toBeOnTheScreen();
    return this;
  }

  thenTheLastPlayerListedIs(row: string): this {
    expect(rowsOf('ranking-list').at(-1)).toBe(row);
    return this;
  }

  private async openTheAppAt(initialUrl: string): Promise<void> {
    initI18n(this.language);
    const auth = new FakeAuthGateway();
    const session = new InMemoryAuthSession();
    await renderRouter(
      {
        index: () => <HomeScreen games={GAMES} session={session} />,
        ranking: () => <RankingScreen games={GAMES} getLeaderboard={this.leaderboard} />,
        account: () => (
          <AccountScreen
            login={new LoginUseCase(auth, session)}
            register={new RegisterUseCase(auth, session)}
            syncProgress={new RecordingSyncProgress()}
            games={[]}
          />
        ),
      },
      { initialUrl },
    );
    await this.settle();
  }

  private async press(button: string): Promise<void> {
    await fireEvent.press(screen.getByRole('button', { name: button }));
    await this.settle();
  }

  /** Lets what the screen asked for arrive. */
  private async settle(): Promise<void> {
    await act(async () => {});
  }
}

/** The players a part of the screen shows, each as the texts of its row. */
const rowsOf = (part: string): string[] =>
  within(screen.getByTestId(part))
    .getAllByTestId('ranked-player')
    .map((row) =>
      within(row)
        .getAllByText(/.+/)
        .map((text) => text.props.children)
        .join(' '),
    );

const ranked = (usernames: readonly string[]): LeaderboardEntry[] =>
  usernames.map((username, i) => ({
    rank: i + 1,
    username,
    score: (usernames.length - i) * 100,
  }));
