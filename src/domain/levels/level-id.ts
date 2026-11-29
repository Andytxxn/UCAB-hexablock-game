import { InvalidValueError } from '../shared/invalid-value-error';

/** Identity of a level definition, as written in the level configuration files. */
export class LevelId {
  private constructor(readonly value: string) {}

  static of(value: string): LevelId {
    if (value.trim() === '') {
      throw new InvalidValueError('Level id must not be blank');
    }
    return new LevelId(value);
  }

  equals(other: LevelId): boolean {
    return this.value === other.value;
  }
}
