import { IClock } from '@/application/ports/out/clock';

/** Returns the given times in order, then keeps returning the last one. */
export class FakeClock implements IClock {
  private readonly times: number[];

  constructor(...times: number[]) {
    this.times = [...times];
  }

  now(): number {
    return this.times.length > 1 ? (this.times.shift() as number) : this.times[0];
  }
}
