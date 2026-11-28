import { IUseCase } from '@/application/ports/in/use-case';
import { IAuthSession } from '@/application/ports/out/auth-session';

import { NotAuthenticatedError } from './not-authenticated-error';
import { UseCaseDecorator } from './use-case-decorator';

/**
 * Authorization aspect: runs the wrapped use case only when a user is signed in. Without a session it
 * throws `NotAuthenticatedError` and the use case is not executed.
 */
export class AuthorizationDecorator<TIn, TOut> extends UseCaseDecorator<TIn, TOut> {
  constructor(
    inner: IUseCase<TIn, TOut>,
    private readonly session: IAuthSession,
  ) {
    super(inner);
  }

  async execute(input: TIn): Promise<TOut> {
    if ((await this.session.current()) === null) {
      throw new NotAuthenticatedError();
    }
    return this.inner.execute(input);
  }
}
