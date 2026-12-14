import { IClock } from '@/domain/engine/clock';

/** The device's clock. */
export class SystemClock implements IClock {
  now(): number {
    return Date.now();
  }
}
