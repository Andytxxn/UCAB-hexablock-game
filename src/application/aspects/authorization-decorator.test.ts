import { InMemoryAuthSession } from '../../../tests/fakes/in-memory-auth-session';
import { StubUseCase } from '../../../tests/fakes/stub-use-case';
import { AuthorizationDecorator } from './authorization-decorator';
import { NotAuthenticatedError } from './not-authenticated-error';

describe('AuthorizationDecorator', () => {
  it('should_throw_not_authenticated_and_skip_inner_when_no_session', async () => {
    // Arrange
    const inner = StubUseCase.returning<string, number>(42);
    const useCase = new AuthorizationDecorator(inner, new InMemoryAuthSession());

    // Act
    const execution = useCase.execute('question');

    // Assert
    await expect(execution).rejects.toThrow(NotAuthenticatedError);
    expect(inner.executed).toBe(false);
  });

  it('should_return_inner_result_when_session_exists', async () => {
    // Arrange
    const session = new InMemoryAuthSession();
    await session.save({ userId: 'user-ana', username: 'ana', token: 'token' });
    const useCase = new AuthorizationDecorator(StubUseCase.returning<string, number>(42), session);

    // Act
    const result = await useCase.execute('question');

    // Assert
    expect(result).toBe(42);
  });
});
