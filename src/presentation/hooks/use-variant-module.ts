import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { LevelDefinition } from '@/domain/levels/level-definition';
import { Gesture } from '@/presentation/viewmodel/gesture';
import { MatchOutcome } from '@/presentation/viewmodel/match-outcome';
import { IVariantModule } from '@/presentation/viewmodel/variant-module';

/** Finds a level of the game by its number; `null` when the game has no such level. */
export type FindLevel = (number: number) => Promise<LevelDefinition | null>;

/**
 * Bridges a variant module and React: starts a match when the module arrives and draws again after every
 * action. The module keeps the match; this hook only counts versions so React knows something changed.
 * With `level` and `findLevel` the match starts on that level, and playing again repeats it. A new `level`
 * starts a new match even if the screen stays mounted (opening the next level replaces the route).
 * Once a level is won it also tells whether the game has a next one. When the screen closes, or the app goes
 * to the background (where the system may close it), it asks the module to save the unfinished match; the
 * module decides whether there is anything to save.
 */
export function useVariantModule(variant: IVariantModule, level?: number, findLevel?: FindLevel) {
  const [, setVersion] = useState(0);
  const [levelMissing, setLevelMissing] = useState(false);
  const [onLevel, setOnLevel] = useState(false);
  /** The level whose next level was found, so the answer for an older level never counts for this one. */
  const [nextFoundAfter, setNextFoundAfter] = useState<number | undefined>(undefined);
  const started = useRef<LevelDefinition | undefined>(undefined);

  const run = useCallback(async (action: () => Promise<void>) => {
    await action();
    setVersion((v) => v + 1);
  }, []);

  useEffect(() => {
    // A screen that closes, or moves to another level, before its match starts ignores the answer.
    let active = true;
    void (async () => {
      const found = level !== undefined && findLevel ? await findLevel(level) : undefined;
      if (!active) return;
      setLevelMissing(found === null);
      if (found === null) return;
      started.current = found;
      setOnLevel(found !== undefined);
      await variant.start(found);
      if (active) setVersion((v) => v + 1);
    })();
    return () => {
      active = false;
    };
  }, [variant, level, findLevel]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background') void variant.saveUnfinished();
    });
    return () => {
      subscription.remove();
      void variant.saveUnfinished();
    };
  }, [variant]);

  const outcome = variant.outcome();

  const won = outcome === MatchOutcome.Won;
  useEffect(() => {
    if (!won || level === undefined || !findLevel) return;
    let active = true;
    void findLevel(level + 1).then((next) => {
      if (active) setNextFoundAfter(next === null ? undefined : level);
    });
    return () => {
      active = false;
    };
  }, [won, level, findLevel]);

  return {
    levelMissing,
    onLevel,
    hasNextLevel: won && level !== undefined && nextFoundAfter === level,
    view: variant.view(),
    outcome,
    summary: variant.summary(),
    canUndo: variant.canUndo(),
    canRedo: variant.canRedo(),
    play: (gesture: Gesture) => run(() => variant.play(gesture)),
    undo: () => run(() => variant.undo()),
    redo: () => run(() => variant.redo()),
    restart: () => run(() => variant.start(started.current)),
  };
}
