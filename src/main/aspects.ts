import { AuthorizationDecorator } from '@/application/aspects/authorization-decorator';
import { LoggingDecorator } from '@/application/aspects/logging-decorator';
import { IUseCase } from '@/application/ports/in/use-case';
import { IAuthSession } from '@/application/ports/out/auth-session';
import { ConsoleLogger } from '@/infrastructure/system/console-logger';
import { SystemClock } from '@/infrastructure/system/system-clock';

/** The device's clock, one for the whole app: the logging aspect and Hexa Fit's timer read it. */
export const CLOCK = new SystemClock();

const LOGGER = new ConsoleLogger();

/** Logging aspect: entry, exit, duration and the error class of `useCase`, under `name`. */
export const logged = <TIn, TOut>(
  useCase: IUseCase<TIn, TOut>,
  name: string,
): IUseCase<TIn, TOut> => new LoggingDecorator(useCase, name, LOGGER, CLOCK);

/** Logging around authorization: a call with no session is refused and logged as a failure. */
export const loggedAndAuthorized = <TIn, TOut>(
  useCase: IUseCase<TIn, TOut>,
  name: string,
  session: IAuthSession,
): IUseCase<TIn, TOut> => logged(new AuthorizationDecorator(useCase, session), name);
