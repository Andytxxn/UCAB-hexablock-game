import { z } from 'zod';
import { LevelState } from '@/domain/progress/level-state';

/** The states a level record can be in: a played level is never locked. */
export const recordStateSchema = z.enum([LevelState.Unlocked, LevelState.Completed]);
