import { act, fireEvent, screen, within } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

import { LeaderboardEntry } from '@/application/ports/out/leaderboard-gateway';
import { GAMES } from '@/main/games';
import { initI18n } from '@/presentation/i18n/i18n';
import { Language } from '@/presentation/i18n/language';
import { RankingScreen } from '@/presentation/screens/ranking-screen';
import { FakeGetLeaderboard } from '@tests/support/doubles/fake-get-leaderboard';

/**
 * Testing API of the ranking screen (TST-10, SPEC §10): the real screen, used the way the player uses it, over a
 * fake GetLeaderboard. A ranking is given as the usernames from first to last: the last one has 100 points and
 * each one above has 100 more.
 */
export class RankingTestAPI {
  private readonly leaderboard = new FakeGetLeaderboard();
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

  async whenTheRankingOpens(): Promise<this> {
    await this.openTheAppAt('/ranking');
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
    initI18n(Language.English);
    await renderRouter(
      { ranking: () => <RankingScreen games={GAMES} getLeaderboard={this.leaderboard} /> },
      { initialUrl },
    );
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
