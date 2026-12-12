import { GameEvent, GameLost, GameWon } from '../../engine/game-event';
import { IGameRules, Turn } from '../../engine/game-rules';
import { HexBoard } from '../../hex/hex-board';
import { HexDirection } from '../../hex/hex-direction';
import { MergeState } from './merge-state';
import { NumberTile } from './number-tile';
import { LineSlider } from './line-slider';
import { SlideMove } from './slide-move';
import { TileDrop } from './tile-drop';
import { TilesMerged } from './tiles-merged';
import { TileSlide, TilesSlid } from './tiles-slid';

interface Slide {
  readonly board: HexBoard<NumberTile>;
  readonly merged: readonly NumberTile[];
  /** Every tile that changed cell. */
  readonly slides: readonly TileSlide[];
  readonly changed: boolean;
}

/**
 * The rules of Hexa Merge: a slide moves every tile to the edge and merges equal ones (MRG-02, MRG-03), then
 * a new tile drops (MRG-04). The match is won when a tile reaches `target` (MRG-05) and lost when no slide
 * changes the board (MRG-06); a slide that changes nothing is not a move.
 */
export class MergeRules implements IGameRules<NumberTile, SlideMove, MergeState> {
  private readonly slider = new LineSlider<NumberTile>();

  constructor(
    private readonly drop: TileDrop,
    private readonly target: NumberTile,
  ) {}

  playTurn(state: MergeState, move: SlideMove): Turn<MergeState> | undefined {
    const { board, merged, slides, changed } = this.slide(state.board, move.direction);
    if (!changed) return undefined;
    const cursor = this.drop.into(board, state.cursor);
    const newState = new MergeState(board, state.turn + 1, cursor);
    const events: GameEvent[] = [new TilesSlid(move.direction, slides)];
    if (merged.length > 0) events.push(new TilesMerged(merged.map((t) => t.value)));
    if (this.won(newState)) events.push(new GameWon());
    else if (!this.canSlide(newState)) events.push(new GameLost());
    return { newState, events };
  }

  canContinue(state: MergeState): boolean {
    return !this.won(state) && this.canSlide(state);
  }

  private won(state: MergeState): boolean {
    return [...state.board.coords()].some((c) => state.board.get(c)?.reaches(this.target));
  }

  private canSlide(state: MergeState): boolean {
    return HexDirection.ALL.some((d) => this.slide(state.board, d).changed);
  }

  /** Slides every line of `direction` towards its edge, on a copy of the board. */
  private slide(board: HexBoard<NumberTile>, direction: HexDirection): Slide {
    const after = board.copy();
    const merged: NumberTile[] = [];
    const slides: TileSlide[] = [];
    let changed = false;
    for (const line of board.linesAlong(direction)) {
      // A line runs in the direction; the slider pushes towards index 0, so the edge goes first.
      const towardsEdge = [...line].reverse();
      const result = this.slider.slide(towardsEdge.map((c) => board.get(c)));
      towardsEdge.forEach((c, i) => after.set(c, result.cells[i]));
      merged.push(...result.merged);
      slides.push(
        ...result.moves.map(({ from, to }) => ({ from: towardsEdge[from], to: towardsEdge[to] })),
      );
      changed ||= result.changed;
    }
    return { board: after, merged, slides, changed };
  }
}
