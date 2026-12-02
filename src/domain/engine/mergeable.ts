/**
 * Capability of a cell that can merge with another one (ENG-07): the bound of `slideAndMerge`, so the slide
 * runs on any such cell (a Hexa Merge number tile today) without knowing what it is.
 */
export interface IMergeable<T> {
  canMergeWith(other: T): boolean;
  /** The single cell two colliding cells become. */
  mergeWith(other: T): T;
}
