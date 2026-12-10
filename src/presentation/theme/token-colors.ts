/** The eight vivid colours of the pieces and tokens. */
const CORAL = '#FF5A5F';
const ORANGE = '#FF8C2E';
const AMBER = '#FFC933';
const MINT = '#3DD68C';
const TURQUOISE = '#17B8B0';
const SKY = '#3FA9FF';
const GRAPE = '#A277FF';
const PINK = '#FF85C8';

/** A colour name the table below does not know, so a new one in a config or level file still shows. */
const UNKNOWN = '#A79BBF';

/** How each colour name the games use in their configuration looks on screen. */
const BY_NAME: ReadonlyMap<string, string> = new Map([
  ['red', CORAL],
  ['orange', ORANGE],
  ['yellow', AMBER],
  ['green', MINT],
  ['teal', TURQUOISE],
  ['blue', SKY],
  ['purple', GRAPE],
  ['pink', PINK],
]);

export const tokenColor = (name: string): string => BY_NAME.get(name) ?? UNKNOWN;

/** The same colours in order, for things told apart by their place in a list: neighbours look different. */
export const TOKEN_PALETTE: readonly string[] = [
  CORAL,
  SKY,
  MINT,
  AMBER,
  GRAPE,
  ORANGE,
  TURQUOISE,
  PINK,
];

/** From pale to intense, for values that grow step by step; every one is light enough for dark text. */
export const WARM_SCALE: readonly string[] = [
  '#FFF0C9',
  '#FFE39A',
  '#FFD466',
  '#FFC03F',
  '#FFA936',
  '#FF9340',
  '#FF7F50',
  '#FF7168',
  '#FF6F8B',
  '#FF7FB0',
  '#FFE500',
];

/** Values above the last step of WARM_SCALE. */
export const WARM_SCALE_TOP = '#E8C400';
