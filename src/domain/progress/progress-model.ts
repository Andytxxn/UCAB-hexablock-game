/**
 * Strategy: how a variant turns the final stats of a match into progress (a high score, completed levels,
 * stars). `TProgress` is the shape of that progress. Returns new progress; the given one is not changed.
 */
export interface IProgressModel<TProgress, TStats> {
  /** Progress of a player who has never played the game. */
  empty(): TProgress;
  record(progress: TProgress, stats: TStats): TProgress;
}
