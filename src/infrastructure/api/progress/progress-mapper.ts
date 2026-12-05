import { GameProgress } from '@/domain/progress/game-progress';
import { GameId } from '@/domain/shared/game-id';
import { ProgressDto } from './progress-dto';

/**
 * Strategy: how one shape of progress travels to and from the API. `HttpProgressGateway` is written once and
 * is given the mapper of its progress shape (endless or level-based), so it never asks which game it syncs.
 */
export interface IProgressMapper<TProgress extends GameProgress> {
  toDto(progress: TProgress): ProgressDto;
  /** The API's answer as the device's progress of `gameId`. */
  fromDto(gameId: GameId, dto: ProgressDto): TProgress;
}
