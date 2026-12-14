import { GameProgress } from '@/domain/progress/game-progress';

/**
 * Strategy: how one game's progress is written to the device's database and read back. The SQLite repository
 * is written once and is given the serializer of its game, so it never asks which game it stores.
 */
export interface IProgressSerializer<TProgress extends GameProgress> {
  serialize(progress: TProgress): string;
  /** Rejects with `CorruptProgressError` when the text is not progress of this game's shape. */
  deserialize(text: string): TProgress;
}
