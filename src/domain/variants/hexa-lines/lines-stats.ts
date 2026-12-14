import { IComparable } from '../../progress/comparable';

/**
 * What a Hexa Lines match measures: its score, and its streak of clearing turns in a row, which the next
 * clear multiplies by (LIN-08). The higher score is the better match.
 */
export class LinesStats implements IComparable<LinesStats> {
  constructor(
    readonly score: number,
    readonly streak: number,
  ) {}

  isBetterThan(other: LinesStats): boolean {
    return this.score > other.score;
  }
}
