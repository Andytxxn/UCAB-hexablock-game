/**
 * @jest-environment node
 */
import { resolve } from 'node:path';

import { Matchers, Pact } from '@pact-foundation/pact';

import {
  AccountAlreadyExistsError,
  InvalidAccountDataError,
  InvalidCredentialsError,
  SessionExpiredError,
} from '@/application/ports/out/auth-errors';
import { AuthSession } from '@/application/ports/out/auth-gateway';
import { LevelState } from '@/domain/progress/level-state';
import { FitStats } from '@/domain/variants/hexa-fit/fit-stats';
import { HEXA_FIT } from '@/domain/variants/hexa-fit/hexa-fit-id';
import { HEXA_LINES } from '@/domain/variants/hexa-lines/hexa-lines-id';
import { LinesStats } from '@/domain/variants/hexa-lines/lines-stats';
import { HEXA_SORT } from '@/domain/variants/hexa-sort/hexa-sort-id';
import { HttpAuthGateway } from '@/infrastructure/api/http-auth-gateway';
import { HttpClient } from '@/infrastructure/api/http-client';
import { HttpLeaderboardGateway } from '@/infrastructure/api/http-leaderboard-gateway';
import { HttpLevelSource } from '@/infrastructure/api/http-level-source';
import { EndlessProgressMapper } from '@/infrastructure/api/progress/endless-progress-mapper';
import { HttpProgressGateway } from '@/infrastructure/api/progress/http-progress-gateway';
import { LevelProgressMapper } from '@/infrastructure/api/progress/level-progress-mapper';
import { fitLevelCodec } from '@/infrastructure/api/variants/hexa-fit-codec';
import { linesHighScoreCodec } from '@/infrastructure/api/variants/hexa-lines-codec';
import { ConfiguredLevelRepository } from '@/infrastructure/levels/configured-level-repository';
import { FitLevelDecoder } from '@/infrastructure/levels/fit-level-decoder';
import { SortLevelDecoder } from '@/infrastructure/levels/sort-level-decoder';
import { InMemoryAuthSession } from '@tests/support/doubles/in-memory-auth-session';
import { SessionMother } from '@tests/support/mothers/session-mother';
import { networkOverNodeHttp } from '@tests/support/network-over-node-http';

/*
 * Consumer contract of the app with UCAB-hexablock-api (TST-12, SPEC §10): one interaction per call the app
 * makes. Each test describes the request and the answer the app relies on, then makes the call with the
 * app's own gateway against Pact's mock of the backend, so the contract holds exactly what the app sends
 * and reads. Running the suite writes the contract to pacts/, which UCAB-hexablock-api verifies.
 *
 * The app only lists levels (GET /games/{gameId}/levels): it never asks for one level by number and never
 * saves one, so those two calls of the backend have no interaction here.
 */
const { atLeastLike, boolean, eachLike, integer, like, number, regex, string } = Matchers;

const pact = new Pact({
  consumer: 'hexablock-game',
  provider: 'hexablock-api',
  dir: resolve(__dirname, '../../pacts'),
  logLevel: 'error',
});

const ANA = { username: 'ana', email: 'ana@example.com', password: 'correct horse battery' };
const SIGNED_IN = SessionMother.ofAna();

const JSON_BODY = { 'Content-Type': 'application/json' };
/** The token of a signed-in player; the backend checks it, the contract only says it is sent. */
const BEARER = { Authorization: regex(/^Bearer .+$/, `Bearer ${SIGNED_IN.token}`) };

/** The body of POST /auth/register and POST /auth/login. */
const A_SESSION = {
  userId: string('user-ana'),
  username: string('ana'),
  token: string('a.jwt.token'),
};
/** The backend's only error body, with this code. */
const refusal = (code: string) => ({ error: { code, message: string('why it was refused') } });
/** A cell of a level, as [q, r]. */
const A_CELL = atLeastLike(integer(0), 2);

/** The app's HTTP client on Pact's mock of the backend, over the real network, signed in or not. */
const clientOn = async (url: string, signedIn?: AuthSession) => {
  const session = new InMemoryAuthSession();
  if (signedIn) await session.save(signedIn);
  return new HttpClient(url, session, { fetch: networkOverNodeHttp });
};

/** The error the call ends with, so a test can read it as the outcome. */
const errorOf = (call: Promise<unknown>): Promise<unknown> =>
  call.then(
    () => undefined,
    (error: unknown) => error,
  );

describe('Contract of the app with UCAB-hexablock-api (TST-12, SPEC §10)', () => {
  jest.setTimeout(30_000);

  it('should_receive_a_session_when_the_account_is_created', async () => {
    // Arrange
    const interaction = pact
      .addInteraction()
      .given('no account uses the email ana@example.com or the username ana')
      .uponReceiving('Register: the account is created and a session comes back')
      .withRequest('POST', '/auth/register', (request) => request.headers(JSON_BODY).jsonBody(ANA))
      .willRespondWith(201, (response) => response.jsonBody(A_SESSION));

    // Act
    const session = await interaction.executeTest(async (backend) =>
      new HttpAuthGateway(await clientOn(backend.url)).register(ANA),
    );

    // Assert
    expect(session).toEqual({ userId: 'user-ana', username: 'ana', token: 'a.jwt.token' });
  });

  it('should_report_invalid_account_data_when_a_field_breaks_its_rules', async () => {
    // Arrange
    const tooShort = { ...ANA, password: 'short' };
    const interaction = pact
      .addInteraction()
      .uponReceiving('Register: a field breaks its rules')
      .withRequest('POST', '/auth/register', (request) =>
        request.headers(JSON_BODY).jsonBody(tooShort),
      )
      .willRespondWith(400, (response) => response.jsonBody(refusal('VALIDATION_ERROR')));

    // Act
    const error = await interaction.executeTest(async (backend) =>
      errorOf(new HttpAuthGateway(await clientOn(backend.url)).register(tooShort)),
    );

    // Assert
    expect(error).toBeInstanceOf(InvalidAccountDataError);
  });

  it('should_report_the_account_as_already_registered_when_the_email_is_taken', async () => {
    // Arrange
    const interaction = pact
      .addInteraction()
      .given('an account with the email ana@example.com exists')
      .uponReceiving('Register: the email is already registered')
      .withRequest('POST', '/auth/register', (request) =>
        request.headers(JSON_BODY).jsonBody({ ...ANA, username: 'another_ana' }),
      )
      .willRespondWith(409, (response) => response.jsonBody(refusal('EMAIL_TAKEN')));

    // Act
    const error = await interaction.executeTest(async (backend) =>
      errorOf(
        new HttpAuthGateway(await clientOn(backend.url)).register({
          ...ANA,
          username: 'another_ana',
        }),
      ),
    );

    // Assert
    expect(error).toBeInstanceOf(AccountAlreadyExistsError);
  });

  it('should_receive_a_session_when_the_credentials_are_right', async () => {
    // Arrange
    const credentials = { email: ANA.email, password: ANA.password };
    const interaction = pact
      .addInteraction()
      .given(
        'an account with the email ana@example.com and the password "correct horse battery" exists',
      )
      .uponReceiving('Log in: the credentials are right')
      .withRequest('POST', '/auth/login', (request) =>
        request.headers(JSON_BODY).jsonBody(credentials),
      )
      .willRespondWith(200, (response) => response.jsonBody(A_SESSION));

    // Act
    const session = await interaction.executeTest(async (backend) =>
      new HttpAuthGateway(await clientOn(backend.url)).login(credentials),
    );

    // Assert
    expect(session).toEqual({ userId: 'user-ana', username: 'ana', token: 'a.jwt.token' });
  });

  it('should_report_invalid_credentials_when_the_credentials_are_rejected', async () => {
    // Arrange
    const credentials = { email: ANA.email, password: 'a wrong password' };
    const interaction = pact
      .addInteraction()
      .given(
        'an account with the email ana@example.com and the password "correct horse battery" exists',
      )
      .uponReceiving('Log in: the credentials are rejected')
      .withRequest('POST', '/auth/login', (request) =>
        request.headers(JSON_BODY).jsonBody(credentials),
      )
      .willRespondWith(401, (response) => response.jsonBody(refusal('INVALID_CREDENTIALS')));

    // Act
    const error = await interaction.executeTest(async (backend) =>
      errorOf(new HttpAuthGateway(await clientOn(backend.url)).login(credentials)),
    );

    // Assert
    expect(error).toBeInstanceOf(InvalidCredentialsError);
  });

  it('should_keep_the_merged_high_score_when_an_endless_game_is_synced', async () => {
    // Arrange: the device has a best of 50; the backend merges it with what it has
    const interaction = pact
      .addInteraction()
      .given('the player is signed in')
      .uponReceiving('Sync progress: an endless game (high score)')
      .withRequest('PUT', '/games/hexa-lines/progress', (request) =>
        request.headers({ ...JSON_BODY, ...BEARER }).jsonBody({ highScore: 50, records: [] }),
      )
      .willRespondWith(200, (response) =>
        response.jsonBody({ highScore: integer(80), records: [] }),
      );

    // Act
    const merged = await interaction.executeTest(async (backend) =>
      new HttpProgressGateway(
        await clientOn(backend.url, SIGNED_IN),
        new EndlessProgressMapper(linesHighScoreCodec),
      ).sync({ gameId: HEXA_LINES, best: new LinesStats(50, 2) }),
    );

    // Assert
    expect(merged).toStrictEqual({ gameId: 'hexa-lines', best: new LinesStats(80, 0) });
  });

  it('should_keep_the_merged_records_when_a_level_game_is_synced', async () => {
    // Arrange: the device has level 1 completed with 2 stars
    const interaction = pact
      .addInteraction()
      .given('the player is signed in')
      .uponReceiving('Sync progress: a level game (one record per level)')
      .withRequest('PUT', '/games/hexa-fit/progress', (request) =>
        request.headers({ ...JSON_BODY, ...BEARER }).jsonBody({
          highScore: 0,
          records: [{ number: 1, stars: 2, bestScore: 2400, completed: true }],
        }),
      )
      .willRespondWith(200, (response) =>
        response.jsonBody({
          highScore: integer(0),
          records: eachLike({
            number: integer(1),
            stars: integer(3),
            bestScore: integer(3600),
            completed: boolean(true),
          }),
        }),
      );

    // Act
    const merged = await interaction.executeTest(async (backend) =>
      new HttpProgressGateway(
        await clientOn(backend.url, SIGNED_IN),
        new LevelProgressMapper(fitLevelCodec),
      ).sync({
        gameId: HEXA_FIT,
        levels: [new FitStats(1, LevelState.Completed, 2, 5, 40, 2400)],
      }),
    );

    // Assert: the backend keeps no moves or seconds
    expect(merged).toStrictEqual({
      gameId: 'hexa-fit',
      levels: [new FitStats(1, LevelState.Completed, 3, 0, 0, 3600)],
    });
  });

  it('should_report_the_session_as_expired_when_syncing_with_no_session', async () => {
    // Arrange: the request carries no token
    const interaction = pact
      .addInteraction()
      .uponReceiving('Sync progress: no session')
      .withRequest('PUT', '/games/hexa-lines/progress', (request) =>
        request.headers(JSON_BODY).jsonBody({ highScore: 50, records: [] }),
      )
      .willRespondWith(401, (response) => response.jsonBody(refusal('UNAUTHORIZED')));

    // Act
    const error = await interaction.executeTest(async (backend) =>
      errorOf(
        new HttpProgressGateway(
          await clientOn(backend.url),
          new EndlessProgressMapper(linesHighScoreCodec),
        ).sync({ gameId: HEXA_LINES, best: new LinesStats(50, 2) }),
      ),
    );

    // Assert
    expect(error).toBeInstanceOf(SessionExpiredError);
  });

  it('should_receive_the_ranking_when_the_leaderboard_of_a_game_is_asked', async () => {
    // Arrange
    const interaction = pact
      .addInteraction()
      .given('the player is signed in')
      .given('hexa-lines has ranked players')
      .uponReceiving('Leaderboard: of a game')
      .withRequest('GET', '/games/hexa-lines/leaderboard', (request) =>
        request.headers(BEARER).query({ limit: '10' }),
      )
      .willRespondWith(200, (response) =>
        response.jsonBody(
          eachLike({ rank: integer(1), username: string('ana'), score: integer(1500) }),
        ),
      );

    // Act
    const ranking = await interaction.executeTest(async (backend) =>
      new HttpLeaderboardGateway(await clientOn(backend.url, SIGNED_IN)).getTop(HEXA_LINES, {
        limit: 10,
      }),
    );

    // Assert
    expect(ranking).toEqual([{ rank: 1, username: 'ana', score: 1500 }]);
  });

  it('should_receive_the_ranking_of_the_level_when_the_leaderboard_of_a_level_is_asked', async () => {
    // Arrange
    const interaction = pact
      .addInteraction()
      .given('the player is signed in')
      .given('level 1 of hexa-fit has ranked players')
      .uponReceiving('Leaderboard: of a level')
      .withRequest('GET', '/games/hexa-fit/leaderboard', (request) =>
        request.headers(BEARER).query({ level: '1', limit: '10' }),
      )
      .willRespondWith(200, (response) =>
        response.jsonBody(
          eachLike({ rank: integer(1), username: string('ana'), score: integer(3600) }),
        ),
      );

    // Act
    const ranking = await interaction.executeTest(async (backend) =>
      new HttpLeaderboardGateway(await clientOn(backend.url, SIGNED_IN)).getTop(HEXA_FIT, {
        level: 1,
        limit: 10,
      }),
    );

    // Assert
    expect(ranking).toEqual([{ rank: 1, username: 'ana', score: 3600 }]);
  });

  it('should_read_each_level_with_its_figure_pieces_and_par_when_the_levels_of_hexa_fit_are_asked', async () => {
    // Arrange
    const interaction = pact
      .addInteraction()
      .given('hexa-fit has levels')
      .uponReceiving(
        'Levels: of Hexa Fit, each with the figure, the pieces and the par its level reads',
      )
      .withRequest('GET', '/games/hexa-fit/levels')
      .willRespondWith(200, (response) =>
        response.jsonBody(
          eachLike({
            id: string('hexa-fit-1'),
            number: integer(1),
            difficulty: regex(/^(easy|medium|hard)$/, 'easy'),
            data: {
              figure: eachLike(A_CELL),
              pieces: eachLike({ id: string('a'), cells: eachLike(A_CELL) }),
              parMoves: integer(1),
              parSeconds: number(30),
            },
          }),
        ),
      );

    // Act: read as the app reads them, through the level repository and the decoder of the game
    const levels = await interaction.executeTest(async (backend) =>
      new ConfiguredLevelRepository(
        HEXA_FIT,
        new HttpLevelSource(await clientOn(backend.url)),
        new FitLevelDecoder(),
      ).findAll(HEXA_FIT),
    );

    // Assert
    expect(levels).toEqual([
      {
        id: 'hexa-fit-1',
        gameId: 'hexa-fit',
        number: 1,
        difficulty: 'easy',
        figure: [[0, 0]],
        pieces: [{ id: 'a', cells: [[0, 0]] }],
        parMoves: 1,
        parSeconds: 30,
      },
    ]);
  });

  it('should_read_each_level_with_its_goals_and_colours_when_the_levels_of_hexa_sort_are_asked', async () => {
    // Arrange
    const interaction = pact
      .addInteraction()
      .given('hexa-sort has levels')
      .uponReceiving('Levels: of Hexa Sort, each with the goals and the colours its level reads')
      .withRequest('GET', '/games/hexa-sort/levels')
      .willRespondWith(200, (response) =>
        response.jsonBody(
          eachLike({
            id: string('hexa-sort-1'),
            number: integer(1),
            difficulty: regex(/^(easy|medium|hard)$/, 'easy'),
            data: { goals: integer(2), colors: eachLike('color1') },
          }),
        ),
      );

    // Act
    const levels = await interaction.executeTest(async (backend) =>
      new ConfiguredLevelRepository(
        HEXA_SORT,
        new HttpLevelSource(await clientOn(backend.url)),
        new SortLevelDecoder(),
      ).findAll(HEXA_SORT),
    );

    // Assert
    expect(levels).toEqual([
      {
        id: 'hexa-sort-1',
        gameId: 'hexa-sort',
        number: 1,
        difficulty: 'easy',
        goals: 2,
        colors: ['color1'],
      },
    ]);
  });

  it('should_list_no_levels_when_the_game_has_no_levels_yet', async () => {
    // Arrange
    const interaction = pact
      .addInteraction()
      .given('hexa-sort has no levels yet')
      .uponReceiving('Levels: a game that has no levels yet (an empty list)')
      .withRequest('GET', '/games/hexa-sort/levels')
      .willRespondWith(200, (response) => response.jsonBody([]));

    // Act
    const documents = await interaction.executeTest(async (backend) =>
      new HttpLevelSource(await clientOn(backend.url)).documents(HEXA_SORT),
    );

    // Assert
    expect(documents).toEqual([]);
  });

  it('should_report_the_game_as_not_found_when_the_levels_of_an_unknown_game_are_asked', async () => {
    // Arrange
    const interaction = pact
      .addInteraction()
      .uponReceiving('Levels: an unknown game (GAME_NOT_FOUND)')
      .withRequest('GET', '/games/hexa-chess/levels')
      .willRespondWith(404, (response) => response.jsonBody(refusal('GAME_NOT_FOUND')));

    // Act
    const error = await interaction.executeTest(async (backend) =>
      errorOf(new HttpLevelSource(await clientOn(backend.url)).documents('hexa-chess')),
    );

    // Assert
    expect(error).toMatchObject({ name: 'ApiError', status: 404, code: 'GAME_NOT_FOUND' });
  });
});
