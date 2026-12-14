/** The colour of a game in three tones: white text goes on `dark`, dark text on `main` and `light`. */
export interface GameTones {
  readonly main: string;
  readonly light: string;
  readonly dark: string;
}

/** Named by colour, not by game: which game wears which one is said where the games are listed. */
export const TONES = {
  green: { main: '#22B45A', light: '#D3F5DE', dark: '#0F7336' },
  blue: { main: '#2B7FFF', light: '#D9E8FF', dark: '#1553C0' },
  pink: { main: '#F0468C', light: '#FFDCEA', dark: '#B31E5E' },
  orange: { main: '#FF7A1A', light: '#FFE4CC', dark: '#A84300' },
} satisfies Record<string, GameTones>;
