import { requireNaturalNumber } from './invalid-value-error';

/** Playing time of a match, measured outside the domain and handed to the final score. */
export class ElapsedTime {
  private constructor(readonly millis: number) {}

  static ofMillis(millis: number): ElapsedTime {
    return new ElapsedTime(requireNaturalNumber(millis, 'Elapsed time'));
  }
}
