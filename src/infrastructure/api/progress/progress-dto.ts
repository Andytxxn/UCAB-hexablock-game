/** `LevelRecordDto` of UCAB-hexablock-api: the best result on one level. */
export interface LevelRecordDto {
  readonly number: number;
  /** 0 to 3. */
  readonly stars: number;
  readonly bestScore: number;
  /** Whether the level was ever completed. */
  readonly completed: boolean;
}

/**
 * The progress of one game as UCAB-hexablock-api sends and receives it (`ProgressDto`). Endless games use
 * only `highScore` and send no records; level-based games use only `records` and send a high score of 0.
 */
export interface ProgressDto {
  readonly highScore: number;
  readonly records: readonly LevelRecordDto[];
}
