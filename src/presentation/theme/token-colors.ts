/** The eight vivid colours of the pieces and tokens. */
const CORAL = '#FF5A5F';
const ORANGE = '#FF8C2E';
const AMBER = '#FFC933';
const MINT = '#3DD68C';
const TURQUOISE = '#17B8B0';
const SKY = '#3FA9FF';
const GRAPE = '#A277FF';
const PINK = '#FF85C8';

/** A colour id the table below does not know, so a new one in a config or level file still shows. */
const UNKNOWN = '#A79BBF';

/** How each colour id of the domain looks on screen. The domain numbers its colours; which colour each one is, is decided here. */
const BY_ID: ReadonlyMap<string, string> = new Map([
  ['color1', CORAL],
  ['color2', ORANGE],
  ['color3', AMBER],
  ['color4', MINT],
  ['color5', TURQUOISE],
  ['color6', SKY],
  ['color7', GRAPE],
  ['color8', PINK],
]);

export const tokenColor = (id: string): string => BY_ID.get(id) ?? UNKNOWN;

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

/**
 * One colour per step of a value that grows step by step, each a different hue from the one before so two steps
 * are never mistaken: cream, yellow, orange, coral, pink, orchid, violet, blue, cyan, mint and gold. Every one is
 * light enough for dark text.
 */
export const VALUE_SCALE: readonly string[] = [
  '#FFF0C9',
  '#FFDD7A',
  '#FFB65C',
  '#FF8F70',
  '#FF85AE',
  '#E592EE',
  '#B9A0FF',
  '#8DB8FF',
  '#62D2EA',
  '#63DDA3',
  '#FFE500',
];

/** Values above the last step of VALUE_SCALE. */
export const VALUE_SCALE_TOP = '#E8C400';
