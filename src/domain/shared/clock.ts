/** Where time comes from. The domain reads it (a match's elapsed time); the infrastructure implements it. */
export interface IClock {
  /** Current time in epoch milliseconds. */
  now(): number;
}
