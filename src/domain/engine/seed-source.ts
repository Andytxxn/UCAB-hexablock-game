/**
 * Where the seed of each new match comes from (MRG-08, team decision 2026-12-03). A variant that draws at
 * random gets it in its factory's constructor next to `IRandom`; tests give a fixed seed.
 */
export interface ISeedSource {
  next(): number;
}
