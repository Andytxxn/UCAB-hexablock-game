import {
  AccountAlreadyExistsError,
  InvalidCredentialsError,
  SessionExpiredError,
} from '@/application/ports/out/auth-errors';
import { AuthSession } from '@/application/ports/out/auth-gateway';
import { NetworkError } from '@/application/ports/out/network-error';
import { GetLeaderboardUseCase } from '@/application/use-cases/get-leaderboard';
import { SyncProgressUseCase } from '@/application/use-cases/sync-progress';
import { GameProgress } from '@/domain/progress/game-progress';
import { LevelState } from '@/domain/progress/level-state';
import { FitStats } from '@/domain/variants/hexa-fit/fit-stats';
import { HEXA_FIT } from '@/domain/variants/hexa-fit/hexa-fit-id';
import { HEXA_LINES } from '@/domain/variants/hexa-lines/hexa-lines-id';
import { LinesStats } from '@/domain/variants/hexa-lines/lines-stats';
import { HEXA_MERGE } from '@/domain/variants/hexa-merge/hexa-merge-id';
import { MergeStats } from '@/domain/variants/hexa-merge/merge-stats';
import { HEXA_SORT } from '@/domain/variants/hexa-sort/hexa-sort-id';
import { SortStats } from '@/domain/variants/hexa-sort/sort-stats';
import { apiBaseUrl } from '@/infrastructure/api/api-config';
import { UnexpectedResponseError } from '@/infrastructure/api/api-errors';
import { HttpAuthGateway } from '@/infrastructure/api/http-auth-gateway';
import { HttpClient } from '@/infrastructure/api/http-client';
import { HttpLeaderboardGateway } from '@/infrastructure/api/http-leaderboard-gateway';
import { EndlessProgressMapper } from '@/infrastructure/api/progress/endless-progress-mapper';
import { HttpProgressGateway } from '@/infrastructure/api/progress/http-progress-gateway';
import { LevelProgressMapper } from '@/infrastructure/api/progress/level-progress-mapper';
import { IProgressMapper } from '@/infrastructure/api/progress/progress-mapper';
import { fitLevelCodec } from '@/infrastructure/api/variants/hexa-fit-codec';
import { linesHighScoreCodec } from '@/infrastructure/api/variants/hexa-lines-codec';
import { mergeHighScoreCodec } from '@/infrastructure/api/variants/hexa-merge-codec';
import { sortLevelCodec } from '@/infrastructure/api/variants/hexa-sort-codec';
import { FakeFetch } from '@tests/support/doubles/fake-fetch';
import { InMemoryAuthSession } from '@tests/support/doubles/in-memory-auth-session';
import { InMemoryProgressRepository } from '@tests/support/doubles/in-memory-progress-repository';
import { SessionMother } from '@tests/support/mothers/session-mother';

/*
 * The app's HTTP client and gateways over a fake network. The shape of each request and response is the
 * contract tests' business (TST-12); this suite is about what the app does with the answers.
 */
const BASE_URL = 'https://api.example.com';
const ANA = SessionMother.ofAna();
const NEW_ACCOUNT = { username: 'ana', email: 'ana@example.com', password: 'hexa-1234' };

/** The backend's only error body. */
const refusal = (code: string, message = 'refused') => ({ error: { code, message } });

/** The HTTP client on `network`, and the session it reads the token from. */
const clientOn = async (network: FakeFetch, signedIn?: AuthSession) => {
  const session = new InMemoryAuthSession();
  if (signedIn) await session.save(signedIn);
  return { session, http: new HttpClient(BASE_URL, session, { fetch: network.fetch }) };
};

/** Any call to the backend: the leaderboard of a game. */
const askTheLeaderboard = (http: HttpClient) =>
  new HttpLeaderboardGateway(http).getTop(HEXA_LINES, { limit: 10 });

/**
 * Syncs the progress of one game with the real gateway and its mapper: what the backend was sent, and what
 * the device holds once the backend has answered `merged`.
 */
const sync = async <TProgress extends GameProgress>(
  onTheDevice: TProgress,
  mapper: IProgressMapper<TProgress>,
  merged: unknown,
) => {
  const network = new FakeFetch().respondWith(200, merged);
  const { http } = await clientOn(network, ANA);
  const device = new InMemoryProgressRepository<TProgress>(() => onTheDevice, onTheDevice);
  await new SyncProgressUseCase(device, new HttpProgressGateway(http, mapper)).execute({
    gameId: onTheDevice.gameId,
  });
  return { sent: network.lastRequest.body, kept: await device.load(onTheDevice.gameId) };
};

/** An answer of the backend with nothing in it, for the tests that only look at what was sent. */
const NOTHING_MERGED = { highScore: 0, records: [] };

const lines = new EndlessProgressMapper(linesHighScoreCodec);
const merge = new EndlessProgressMapper(mergeHighScoreCodec);
const fit = new LevelProgressMapper(fitLevelCodec);
const sort = new LevelProgressMapper(sortLevelCodec);

describe('Backend: what the app does with the answers of UCAB-hexablock-api (SPEC §10)', () => {
  afterEach(() => jest.useRealTimers());

  it('should_send_the_session_token_when_the_player_is_signed_in', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, []);
    const { http } = await clientOn(network, ANA);

    // Act
    await askTheLeaderboard(http);

    // Assert
    expect(network.lastRequest.headers.Authorization).toBe('Bearer token-of-ana');
  });

  it('should_send_no_token_when_nobody_is_signed_in', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, []);
    const { http } = await clientOn(network);

    // Act
    await askTheLeaderboard(http);

    // Assert
    expect(network.lastRequest.headers.Authorization).toBeUndefined();
  });

  it('should_sign_the_player_out_when_the_backend_says_the_session_expired', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(401, refusal('UNAUTHORIZED'));
    const { http, session } = await clientOn(network, ANA);

    // Act
    const asking = askTheLeaderboard(http);

    // Assert
    await expect(asking).rejects.toThrow(SessionExpiredError);
    expect(await session.current()).toBeNull();
  });

  it('should_keep_the_player_signed_in_when_the_backend_refuses_for_another_reason', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(401, refusal('ANOTHER_REASON'));
    const { http, session } = await clientOn(network, ANA);

    // Act
    const asking = askTheLeaderboard(http);

    // Assert
    await expect(asking).rejects.toMatchObject({ name: 'ApiError', code: 'ANOTHER_REASON' });
    expect(await session.current()).toEqual(ANA);
  });

  it('should_report_the_error_code_and_message_when_the_backend_answers_an_error', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(404, refusal('GAME_NOT_FOUND', 'No such game'));
    const { http } = await clientOn(network);

    // Act
    const asking = askTheLeaderboard(http);

    // Assert
    await expect(asking).rejects.toMatchObject({
      name: 'ApiError',
      status: 404,
      code: 'GAME_NOT_FOUND',
      message: 'No such game',
    });
  });

  it.each([
    { problem: 'an_error_is_not_in_the_agreed_shape', status: 500, body: 'Internal Server Error' },
    { problem: 'a_success_is_not_json', status: 200, body: '<html></html>' },
    { problem: 'a_success_breaks_its_schema', status: 200, body: [{ rank: 1, username: 'ana' }] },
  ])('should_report_an_unexpected_response_when_$problem', async ({ status, body }) => {
    // Arrange
    const network = new FakeFetch().respondWith(status, body);
    const { http } = await clientOn(network);

    // Act
    const asking = askTheLeaderboard(http);

    // Assert
    await expect(asking).rejects.toThrow(UnexpectedResponseError);
  });

  it('should_report_a_network_error_when_the_network_fails', async () => {
    // Arrange
    const network = new FakeFetch().failWith();
    const { http } = await clientOn(network);

    // Act
    const asking = askTheLeaderboard(http);

    // Assert
    await expect(asking).rejects.toThrow(NetworkError);
  });

  it('should_report_a_network_error_when_the_backend_does_not_answer_in_time', async () => {
    // Arrange
    jest.useFakeTimers();
    const network = new FakeFetch().hang();
    const { http } = await clientOn(network);
    const failing = expect(askTheLeaderboard(http)).rejects.toThrow(NetworkError);

    // Act: the app waits 10 seconds for an answer
    await jest.advanceTimersByTimeAsync(10_000);

    // Assert
    await failing;
  });

  it.each([
    { missing: 'not_configured', address: '' },
    { missing: 'blank', address: '   ' },
  ])('should_refuse_to_start_when_the_backend_address_is_$missing', ({ address }) => {
    // Arrange
    const reading = () => apiBaseUrl(address);

    // Act and Assert
    expect(reading).toThrow('EXPO_PUBLIC_API_URL is not set');
  });

  it('should_read_the_backend_address_without_its_last_slashes_when_it_is_configured', () => {
    // Arrange
    const configured = ' https://api.example.com// ';

    // Act
    const address = apiBaseUrl(configured);

    // Assert: every path the app asks for starts with a slash
    expect(address).toBe('https://api.example.com');
  });

  it.each(['registers', 'signs_in'] as const)(
    'should_give_the_session_the_backend_answers_when_the_player_%s',
    async (action) => {
      // Arrange
      const network = new FakeFetch().respondWith(200, ANA);
      const { http } = await clientOn(network);
      const account = new HttpAuthGateway(http);
      const actions = {
        registers: () => account.register(NEW_ACCOUNT),
        signs_in: () => account.login(NEW_ACCOUNT),
      };

      // Act
      const session = await actions[action]();

      // Assert
      expect(session).toEqual(ANA);
    },
  );

  it('should_report_invalid_account_data_with_the_backend_message_when_a_field_breaks_its_rules', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(
      400,
      refusal('VALIDATION_ERROR', 'password must be at least 8 characters'),
    );
    const { http } = await clientOn(network);

    // Act
    const registering = new HttpAuthGateway(http).register(NEW_ACCOUNT);

    // Assert
    await expect(registering).rejects.toMatchObject({
      name: 'InvalidAccountDataError',
      message: 'password must be at least 8 characters',
    });
  });

  it.each(['EMAIL_TAKEN', 'USERNAME_TAKEN'])(
    'should_report_the_account_as_already_registered_when_the_backend_answers_%s',
    async (code) => {
      // Arrange
      const network = new FakeFetch().respondWith(409, refusal(code));
      const { http } = await clientOn(network);

      // Act
      const registering = new HttpAuthGateway(http).register(NEW_ACCOUNT);

      // Assert
      await expect(registering).rejects.toThrow(AccountAlreadyExistsError);
    },
  );

  it('should_report_invalid_credentials_when_the_backend_rejects_them', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(401, refusal('INVALID_CREDENTIALS'));
    const { http } = await clientOn(network);

    // Act
    const signingIn = new HttpAuthGateway(http).login(NEW_ACCOUNT);

    // Assert
    await expect(signingIn).rejects.toThrow(InvalidCredentialsError);
  });

  // The contract tests (TST-12) hold one sync of an endless game and one of a level game; here, every game.
  it.each([
    {
      name: 'should_send_the_progress_of_the_device_as_the_backend_reads_it_when_hexa_lines_is_synced',
      syncing: () =>
        sync({ gameId: HEXA_LINES, best: new LinesStats(50, 2) }, lines, NOTHING_MERGED),
      sent: { highScore: 50, records: [] },
    },
    {
      name: 'should_send_the_progress_of_the_device_as_the_backend_reads_it_when_hexa_merge_is_synced',
      syncing: () => sync({ gameId: HEXA_MERGE, best: new MergeStats(64) }, merge, NOTHING_MERGED),
      sent: { highScore: 64, records: [] },
    },
    {
      name: 'should_send_the_progress_of_the_device_as_the_backend_reads_it_when_hexa_fit_is_synced',
      syncing: () =>
        sync(
          { gameId: HEXA_FIT, levels: [new FitStats(1, LevelState.Completed, 2, 5, 40, 2400)] },
          fit,
          NOTHING_MERGED,
        ),
      sent: { highScore: 0, records: [{ number: 1, stars: 2, bestScore: 2400, completed: true }] },
    },
    {
      name: 'should_send_the_progress_of_the_device_as_the_backend_reads_it_when_hexa_sort_is_synced',
      syncing: () =>
        sync(
          { gameId: HEXA_SORT, levels: [new SortStats(1, LevelState.Unlocked, 120)] },
          sort,
          NOTHING_MERGED,
        ),
      sent: { highScore: 0, records: [{ number: 1, stars: 0, bestScore: 120, completed: false }] },
    },
  ])('$name', async ({ syncing, sent }) => {
    // Act
    const synced = await syncing();

    // Assert
    expect(synced.sent).toEqual(sent);
  });

  it.each([
    {
      name: 'should_keep_the_progress_the_backend_merged_when_hexa_lines_is_synced',
      syncing: () =>
        sync({ gameId: HEXA_LINES, best: new LinesStats(50, 2) }, lines, {
          highScore: 80,
          records: [],
        }),
      kept: { gameId: 'hexa-lines', best: new LinesStats(80, 0) },
    },
    {
      name: 'should_keep_the_progress_the_backend_merged_when_hexa_merge_is_synced',
      syncing: () =>
        sync({ gameId: HEXA_MERGE, best: new MergeStats(64) }, merge, {
          highScore: 128,
          records: [],
        }),
      kept: { gameId: 'hexa-merge', best: new MergeStats(128) },
    },
    {
      name: 'should_keep_the_progress_the_backend_merged_when_hexa_fit_is_synced',
      syncing: () =>
        sync({ gameId: HEXA_FIT, levels: [] as FitStats[] }, fit, {
          highScore: 0,
          records: [
            { number: 2, stars: 3, bestScore: 3600, completed: true },
            { number: 1, stars: 2, bestScore: 2400, completed: true },
          ],
        }),
      // The backend keeps no moves or seconds; the levels come back sorted by number.
      kept: {
        gameId: 'hexa-fit',
        levels: [
          new FitStats(1, LevelState.Completed, 2, 0, 0, 2400),
          new FitStats(2, LevelState.Completed, 3, 0, 0, 3600),
        ],
      },
    },
    {
      name: 'should_keep_the_progress_the_backend_merged_when_hexa_sort_is_synced',
      syncing: () =>
        sync({ gameId: HEXA_SORT, levels: [] as SortStats[] }, sort, {
          highScore: 0,
          records: [
            { number: 1, stars: 0, bestScore: 640, completed: true },
            { number: 2, stars: 0, bestScore: 120, completed: false },
          ],
        }),
      kept: {
        gameId: 'hexa-sort',
        levels: [
          new SortStats(1, LevelState.Completed, 640),
          new SortStats(2, LevelState.Unlocked, 120),
        ],
      },
    },
  ])('$name', async ({ syncing, kept }) => {
    // Act
    const synced = await syncing();

    // Assert
    expect(synced.kept).toStrictEqual(kept);
  });

  it('should_have_no_high_score_when_the_backend_answers_zero', async () => {
    // Arrange: the backend cannot tell "never played" from a best of 0 points
    const neverPlayed = { gameId: HEXA_LINES } as { gameId: string; best?: LinesStats };

    // Act
    const synced = await sync(neverPlayed, lines, { highScore: 0, records: [] });

    // Assert
    expect(synced).toStrictEqual({
      sent: { highScore: 0, records: [] },
      kept: { gameId: 'hexa-lines' },
    });
  });

  it('should_keep_the_game_of_the_request_when_the_backend_answers_with_another', async () => {
    // Arrange
    const onTheDevice = { gameId: HEXA_LINES, best: new LinesStats(50, 0) };

    // Act
    const synced = await sync(onTheDevice, lines, {
      gameId: 'another-game',
      highScore: 80,
      records: [],
    });

    // Assert
    expect(synced.kept.gameId).toBe('hexa-lines');
  });

  it('should_return_the_ranked_entries_when_the_backend_answers_a_leaderboard', async () => {
    // Arrange
    const network = new FakeFetch().respondWith(200, [
      { rank: 1, username: 'ana', score: 300 },
      { rank: 2, username: 'luis', score: 200 },
    ]);
    const { http } = await clientOn(network, ANA);

    // Act
    const entries = await new GetLeaderboardUseCase(new HttpLeaderboardGateway(http)).execute({
      gameId: HEXA_LINES,
      limit: 10,
    });

    // Assert
    expect(entries).toEqual([
      { rank: 1, username: 'ana', score: 300 },
      { rank: 2, username: 'luis', score: 200 },
    ]);
  });
});
