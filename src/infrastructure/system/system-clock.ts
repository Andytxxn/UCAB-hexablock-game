import { IClock } from '@/domain/shared/clock';

/** The device's clock. */
export class SystemClock implements IClock {
  now(): number {
    return Date.now();
  }
}
