import { IMergeable } from './mergeable';

/** The cell of Hexa Merge: a power of 2 (MRG-01). Two equal tiles merge into their double (MRG-03). */
export class NumberTile implements IMergeable<NumberTile> {
  constructor(readonly value: number) {}

  canMergeWith(other: NumberTile): boolean {
    return other.value === this.value;
  }

  mergeWith(other: NumberTile): NumberTile {
    return new NumberTile(this.value + other.value);
  }

  reaches(target: NumberTile): boolean {
    return this.value >= target.value;
  }
}
