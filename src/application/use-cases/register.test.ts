import { AccountAlreadyExistsError } from '@/application/ports/out/auth-errors';

import { FakeAuthGateway } from '../../../tests/fakes/fake-auth-gateway';
import { InMemoryAuthSession } from '../../../tests/fakes/in-memory-auth-session';
import { RegisterUseCase } from './register';

const ana = { username: 'ana', email: 'ana@example.com', password: 'secret-1' };

describe('RegisterUseCase', () => {
  it('should_save_and_return_session_when_account_is_created', async () => {
    // Arrange
    const session = new InMemoryAuthSession();
    const useCase = new RegisterUseCase(new FakeAuthGateway(), session);

    // Act
    const result = await useCase.execute(ana);

    // Assert
    expect({ returned: result.username, stored: await session.current() }).toEqual({
      returned: 'ana',
      stored: result,
    });
  });

  it('should_not_save_session_when_email_is_already_registered', async () => {
    // Arrange
    const session = new InMemoryAuthSession();
    const useCase = new RegisterUseCase(new FakeAuthGateway(ana), session);

    // Act
    const register = useCase.execute({ ...ana, username: 'ana2' });

    // Assert
    await expect(register).rejects.toThrow(AccountAlreadyExistsError);
    expect(await session.current()).toBeNull();
  });
});
