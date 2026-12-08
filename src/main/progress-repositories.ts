import {
  endlessProgressRepository,
  levelProgressRepository,
} from '@/infrastructure/persistence/progress-repositories';
import { fitStatsSchema } from '@/infrastructure/persistence/variants/fit-stats-schema';
import { linesStatsSchema } from '@/infrastructure/persistence/variants/lines-stats-schema';
import { mergeStatsSchema } from '@/infrastructure/persistence/variants/merge-stats-schema';
import { sortStatsSchema } from '@/infrastructure/persistence/variants/sort-stats-schema';
import { database } from './database';

/**
 * Each game's progress on the device, one repository per game shared by every use case that reads or writes it
 * (level list, save, sync). A new game is one line here with its stats schema.
 */
export const LINES_PROGRESS = endlessProgressRepository(database, linesStatsSchema);
export const MERGE_PROGRESS = endlessProgressRepository(database, mergeStatsSchema);
export const FIT_PROGRESS = levelProgressRepository(database, fitStatsSchema);
export const SORT_PROGRESS = levelProgressRepository(database, sortStatsSchema);
