import { useCallback, useEffect, useRef, useState } from 'react';

import { LevelDefinition } from '@/domain/levels/level-definition';
import { Gesture } from '@/presentation/viewmodel/gesture';
import { IVariantModule } from '@/presentation/viewmodel/variant-module';

/** Finds the level a match starts on; `null` when there is no such level. */
export type FindLevel = () => Promise<LevelDefinition | null>;

/**
 * Bridges a variant module and React: starts a match when the module arrives and draws again after every
 * action. The module keeps the match; this hook only counts versions so React knows something changed.
 * With `findLevel` the match starts on that level, found once, and playing again repeats the same level.
 */
export function useVariantModule(variant: IVariantModule, findLevel?: FindLevel) {
  const [, setVersion] = useState(0);
  const [levelMissing, setLevelMissing] = useState(false);
  const [onLevel, setOnLevel] = useState(false);
  const level = useRef<LevelDefinition | undefined>(undefined);

  const run = useCallback(async (action: () => Promise<void>) => {
    await action();
    setVersion((v) => v + 1);
  }, []);

  useEffect(() => {
    // A screen that closes before its match starts ignores the answer.
    let active = true;
    void (async () => {
      const found = findLevel ? await findLevel() : undefined;
      if (!active) return;
      if (found === null) {
        setLevelMissing(true);
        return;
      }
      level.current = found;
      setOnLevel(found !== undefined);
      await variant.start(found);
      if (active) setVersion((v) => v + 1);
    })();
    return () => {
      active = false;
    };
  }, [variant, findLevel]);

  return {
    levelMissing,
    onLevel,
    view: variant.view(),
    outcome: variant.outcome(),
    summary: variant.summary(),
    canUndo: variant.canUndo(),
    canRedo: variant.canRedo(),
    play: (gesture: Gesture) => run(() => variant.play(gesture)),
    undo: () => run(() => variant.undo()),
    redo: () => run(() => variant.redo()),
    restart: () => run(() => variant.start(level.current)),
  };
}
