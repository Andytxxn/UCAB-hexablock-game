/** Number of moves accepted so far in a match. */
export class TurnNumber {
  private constructor(readonly value: number) {}

  static readonly first = new TurnNumber(0);

  next(): TurnNumber {
    return new TurnNumber(this.value + 1);
  }
}
