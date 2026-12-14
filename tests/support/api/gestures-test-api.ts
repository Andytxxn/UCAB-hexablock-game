import { GameEventBus } from '@/domain/engine/game-event-bus';
import { IMove } from '@/domain/engine/move';
import { HexaFitFactory } from '@/domain/variants/hexa-fit/hexa-fit-factory';
import { PlaceFitPieceMove } from '@/domain/variants/hexa-fit/place-fit-piece-move';
import { RemoveFitPieceMove } from '@/domain/variants/hexa-fit/remove-fit-piece-move';
import { RotateFitPieceMove } from '@/domain/variants/hexa-fit/rotate-fit-piece-move';
import { PlacePieceMove } from '@/domain/variants/hexa-lines/place-piece-move';
import { SlideMove } from '@/domain/variants/hexa-merge/slide-move';
import { PlaceStackMove } from '@/domain/variants/hexa-sort/place-stack-move';
import { FitGestureMapper } from '@/presentation/variants/hexa-fit/fit-gesture-mapper';
import { LinesGestureMapper } from '@/presentation/variants/hexa-lines/lines-gesture-mapper';
import { MergeGestureMapper } from '@/presentation/variants/hexa-merge/merge-gesture-mapper';
import { SortGestureMapper } from '@/presentation/variants/hexa-sort/sort-gesture-mapper';
import { DropPiece, Gesture, Swipe, TapCell, TapSlot } from '@/presentation/viewmodel/gesture';
import { FakeClock } from '@tests/support/doubles/fake-clock';

import { Cell, coordOf } from '../cell';
import { Direction, DIRECTIONS } from '../direction';
import { FitLevelMother } from '../mothers/fit-level-mother';

export type Game = 'hexa-lines' | 'hexa-fit' | 'hexa-sort' | 'hexa-merge';

/** A gesture no game reads the same way; a swipe goes east, 100 pixels long. */
export type OtherGesture = 'a swipe' | 'a tap on an empty cell';

const OTHER_GESTURES: Record<OtherGesture, () => Gesture> = {
  'a swipe': () => new Swipe(0, 100),
  'a tap on an empty cell': () => new TapCell(coordOf([0, 0])),
};

/**
 * Testing API of the gestures (LIN-03, FIT-02, FIT-03, FIT-05, SRT-02, MRG-02): which move each game reads
 * in what the player does on the board. The Hexa Fit match is level 1 of `FitLevelMother`, whose slot 0 holds piece `a` and slot 1 piece `b`.
 */
export class GesturesTestAPI {
  private readonly fit = new HexaFitFactory(new FakeClock(0)).createMatch(
    new GameEventBus(),
    FitLevelMother.twoPiecesInAFigureOfFive(),
  );
  private move?: IMove;

  /** Piece `a` covers [0, 0] and [1, 0]. */
  givenTheFirstHexaFitPieceIsOnTheBoard(): this {
    this.fit.submitMove(new PlaceFitPieceMove('a', coordOf([0, 0])));
    return this;
  }

  whenAHexaLinesPieceIsDropped(slot: number, cell: Cell): this {
    return this.read('hexa-lines', new DropPiece(slot, coordOf(cell)));
  }

  whenAHexaFitPieceIsDropped(slot: number, cell: Cell): this {
    return this.read('hexa-fit', new DropPiece(slot, coordOf(cell)));
  }

  whenAHexaFitSlotIsTapped(slot: number): this {
    return this.read('hexa-fit', new TapSlot(slot));
  }

  whenAHexaFitCellIsTapped(cell: Cell): this {
    return this.read('hexa-fit', new TapCell(coordOf(cell)));
  }

  whenTheHexaSortStackIsDropped(cell: Cell): this {
    return this.read('hexa-sort', new DropPiece(0, coordOf(cell)));
  }

  /** The angle is counted counterclockwise from east, as on paper. */
  whenAHexaMergeSwipePoints(degrees: number, pixels = 100): this {
    return this.read('hexa-merge', new Swipe((degrees * Math.PI) / 180, pixels));
  }

  whenTheGameReceives(game: Game, gesture: OtherGesture): this {
    return this.read(game, OTHER_GESTURES[gesture]());
  }

  thenTheMoveIsToPlaceTheHexaLinesPieceOfSlotOn(slot: number, cell: Cell): this {
    return this.expectMove(new PlacePieceMove(slot, coordOf(cell)));
  }

  thenTheMoveIsToPlaceTheHexaFitPieceOn(piece: string, cell: Cell): this {
    return this.expectMove(new PlaceFitPieceMove(piece, coordOf(cell)));
  }

  thenTheMoveIsToRotateTheHexaFitPiece(piece: string): this {
    return this.expectMove(new RotateFitPieceMove(piece));
  }

  thenTheMoveIsToRemoveTheHexaFitPiece(piece: string): this {
    return this.expectMove(new RemoveFitPieceMove(piece));
  }

  thenTheMoveIsToPlaceTheStackOn(cell: Cell): this {
    return this.expectMove(new PlaceStackMove(coordOf(cell)));
  }

  thenTheMoveIsToSlide(direction: Direction): this {
    return this.expectMove(new SlideMove(DIRECTIONS[direction]));
  }

  thenItIsNoMove(): this {
    expect(this.move).toBeUndefined();
    return this;
  }

  /** The same kind of move with the same data: `toEqual` alone does not tell two kinds of move apart. */
  private expectMove(expected: IMove): this {
    expect(this.move).toBeInstanceOf(expected.constructor);
    expect(this.move).toEqual(expected);
    return this;
  }

  /** The game's own gesture mapper reads the gesture; only Hexa Fit needs the state of its match for it. */
  private read(game: Game, gesture: Gesture): this {
    const readers: Record<Game, () => IMove | undefined> = {
      'hexa-lines': () => new LinesGestureMapper().toMove(gesture),
      'hexa-fit': () => new FitGestureMapper().toMove(gesture, this.fit.state),
      'hexa-sort': () => new SortGestureMapper().toMove(gesture),
      'hexa-merge': () => new MergeGestureMapper().toMove(gesture),
    };
    this.move = readers[game]();
    return this;
  }
}
