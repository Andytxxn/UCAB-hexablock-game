import { AuthSession, LoginInput } from '@/application/ports/out/auth-gateway';
import { InvalidCredentialsError } from '@/application/ports/out/auth-errors';

import { FakeClock } from '../../../tests/fakes/fake-clock';
import { RecordingLogger } from '../../../tests/fakes/recording-logger';
import { StubUseCase } from '../../../tests/fakes/stub-use-case';
import { LoggingDecorator } from './logging-decorator';

describe('LoggingDecorator', () => {
  it('should_log_use_case_name_and_duration_and_return_result_when_inner_succeeds', async () => {
    // Arrange
    const logger = new RecordingLogger();
    const inner = StubUseCase.returning<string, number>(42);
    const useCase = new LoggingDecorator(inner, 'GetAnswer', logger, new FakeClock(1000, 1250));

    // Act
    const result = await useCase.execute('question');

    // Assert
    expect({ result, entries: logger.entries }).toEqual({
      result: 42,
      entries: [
        {
          level: 'info',
          message: 'use case succeeded',
          context: { useCase: 'GetAnswer', durationMs: 250 },
        },
      ],
    });
  });

  it('should_log_failure_and_rethrow_error_when_inner_throws', async () => {
    // Arrange
    const logger = new RecordingLogger();
    const error = new InvalidCredentialsError();
    const inner = StubUseCase.failing<string, number>(error);
    const useCase = new LoggingDecorator(inner, 'GetAnswer', logger, new FakeClock(1000, 1100));

    // Act
    const execution = useCase.execute('question');

    // Assert
    await expect(execution).rejects.toBe(error);
    expect(logger.entries).toEqual([
      {
        level: 'error',
        message: 'use case failed',
        context: { useCase: 'GetAnswer', durationMs: 100, error: 'InvalidCredentialsError' },
      },
    ]);
  });

  it('should_not_log_password_or_token_when_wrapping_login', async () => {
    // Arrange
    const logger = new RecordingLogger();
    const session: AuthSession = { userId: 'user-ana', username: 'ana', token: 'secret-token' };
    const inner = StubUseCase.returning<LoginInput, AuthSession>(session);
    const useCase = new LoggingDecorator(inner, 'Login', logger, new FakeClock(0));

    // Act
    await useCase.execute({ email: 'ana@example.com', password: 'secret-password' });

    // Assert
    const logged = JSON.stringify(logger.entries);
    expect([logged.includes('secret-password'), logged.includes('secret-token')]).toEqual([
      false,
      false,
    ]);
  });
});
