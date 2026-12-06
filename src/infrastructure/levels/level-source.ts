import { GameId } from '@/domain/shared/game-id';

/**
 * Where the level files of a game come from, already read from their format into plain documents. The format
 * lives only here: JSON today (`BundledLevelSource`); YAML or a download would be another source, with the
 * decoders and the repository unchanged (OCP).
 */
export interface ILevelSource {
  documents(gameId: GameId): readonly unknown[];
}
