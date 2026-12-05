import { useCallback, useEffect, useState } from 'react';

import { Gesture } from '@/presentation/viewmodel/gesture';
import { IVariantModule } from '@/presentation/viewmodel/variant-module';

/**
 * Bridges a variant module and React: starts a match when the module arrives and draws again after every
 * action. The module keeps the match; this hook only counts versions so React knows something changed.
 */
export function useVariantModule(variant: IVariantModule) {
  const [, setVersion] = useState(0);

  const run = useCallback(async (action: () => Promise<void>) => {
    await action();
    setVersion((v) => v + 1);
  }, []);

  useEffect(() => {
    // A screen that closes before its match starts ignores the answer.
    let active = true;
    void variant.start().then(() => {
      if (active) setVersion((v) => v + 1);
    });
    return () => {
      active = false;
    };
  }, [variant]);

  return {
    view: variant.view(),
    outcome: variant.outcome(),
    canUndo: variant.canUndo(),
    canRedo: variant.canRedo(),
    play: (gesture: Gesture) => run(() => variant.play(gesture)),
    undo: () => run(() => variant.undo()),
    redo: () => run(() => variant.redo()),
    restart: () => run(() => variant.start()),
  };
}
