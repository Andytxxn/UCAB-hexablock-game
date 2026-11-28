import { InvalidCredentialsError } from '@/application/ports/out/auth-errors';

import { FakeAuthGateway } from '../../../tests/fakes/fake-auth-gateway';
import { InMemoryAuthSession } from '../../../tests/fakes/in-memory-auth-session';
import { LoginUseCase } from './login';

const ana = { username: 'ana', email: 'ana@example.com', password: 'secret-1' };

describe('LoginUseCase', () => {
  it('should_save_and_return_session_when_credentials_are_valid', async () => {
    // Arrange
    const session = new InMemoryAuthSession();
    const useCase = new LoginUseCase(new FakeAuthGateway(ana), session);

    // Act
    const result = await useCase.execute({ email: ana.email, password: ana.password });

    // Assert
    expect({ returned: result.username, stored: await session.current() }).toEqual({
      returned: 'ana',
      stored: result,
    });
  });

  it('should_not_save_session_when_credentials_are_rejected', async () => {
    // Arrange
    const session = new InMemoryAuthSession();
    const useCase = new LoginUseCase(new FakeAuthGateway(ana), session);

    // Act
    const login = useCase.execute({ email: ana.email, password: 'wrong' });

    // Assert
    await expect(login).rejects.toThrow(InvalidCredentialsError);
    expect(await session.current()).toBeNull();
  });
});
