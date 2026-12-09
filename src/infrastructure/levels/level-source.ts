import { GameId } from '@/domain/shared/game-id';

/**
 * Where the level files of a game come from, already read from their format into plain documents. The format
 * lives only here: JSON bundled with the app (`BundledLevelSource`) or downloaded (`HttpLevelSource`); YAML would
 * be another source, with the decoders and the repository unchanged (OCP). Asynchronous, so a source may use the
 * network.
 */
export interface ILevelSource {
  documents(gameId: GameId): Promise<readonly unknown[]>;
}
