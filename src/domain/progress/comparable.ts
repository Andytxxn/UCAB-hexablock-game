/**
 * A value that knows whether it beats another of its kind. A variant's stats implement it, so each variant
 * decides what a better match is (more points, more stars, fewer moves) and the progress models only ask.
 */
export interface IComparable<T> {
  isBetterThan(other: T): boolean;
}
