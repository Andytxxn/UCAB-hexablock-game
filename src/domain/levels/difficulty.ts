/** How hard a level is. Closed set: compare by identity. */
export class Difficulty {
  private constructor(readonly value: 'easy' | 'medium' | 'hard') {}

  static readonly easy = new Difficulty('easy');
  static readonly medium = new Difficulty('medium');
  static readonly hard = new Difficulty('hard');
}
