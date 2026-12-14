import Svg, { Path } from 'react-native-svg';

export type IconName = 'gear' | 'trophy' | 'user' | 'back' | 'undo' | 'redo' | 'lock' | 'star';

type Props = {
  name: IconName;
  color: string;
  /** Width and height, in pixels. */
  size?: number;
};

/** Each icon as one line drawn on a 24 × 24 square; a `solid` one is filled too. */
const DRAWINGS: Record<IconName, { path: string; solid?: boolean }> = {
  gear: {
    path:
      'M10 4.9 L10.3 2.1 L13.7 2.1 L14 4.9 L15.6 5.6 L17.8 3.8 L20.2 6.2 L18.4 8.4 L19.1 10 L21.9 10.3 ' +
      'L21.9 13.7 L19.1 14 L18.4 15.6 L20.2 17.8 L17.8 20.2 L15.6 18.4 L14 19.1 L13.7 21.9 L10.3 21.9 ' +
      'L10 19.1 L8.4 18.4 L6.2 20.2 L3.8 17.8 L5.6 15.6 L4.9 14 L2.1 13.7 L2.1 10.3 L4.9 10 L5.6 8.4 ' +
      'L3.8 6.2 L6.2 3.8 L8.4 5.6 Z M12 9 A3 3 0 0 1 12 15 A3 3 0 0 1 12 9 Z',
  },
  trophy: {
    path:
      'M7 4 H17 V9 A5 5 0 0 1 7 9 Z M7 6 H4 V7 A3.5 3.5 0 0 0 7.5 10.5 ' +
      'M17 6 H20 V7 A3.5 3.5 0 0 1 16.5 10.5 M12 14 V20 M8 20 H16',
  },
  user: {
    path:
      'M12 4 A4 4 0 0 1 12 12 A4 4 0 0 1 12 4 Z ' +
      'M4.5 20.5 C4.5 16.5 8 15 12 15 C16 15 19.5 16.5 19.5 20.5',
  },
  back: { path: 'M15 5 L8 12 L15 19' },
  undo: { path: 'M4 9 H14 A5.5 5.5 0 0 1 14 20 H9 M8 5 L4 9 L8 13' },
  redo: { path: 'M20 9 H10 A5.5 5.5 0 0 0 10 20 H15 M16 5 L20 9 L16 13' },
  lock: {
    path:
      'M6 11 H18 A1 1 0 0 1 19 12 V19 A1 1 0 0 1 18 20 H6 A1 1 0 0 1 5 19 V12 A1 1 0 0 1 6 11 Z ' +
      'M8 11 V8 A4 4 0 0 1 16 8 V11',
  },
  star: {
    path:
      'M12 3 L14.6 8.9 L21 9.6 L16.2 13.9 L17.6 20.2 L12 16.9 L6.4 20.2 L7.8 13.9 L3 9.6 ' +
      'L9.4 8.9 Z',
    solid: true,
  },
};

/** One of the app's icons. It is only a drawing: what it means is said by the text or button it goes with. */
export function Icon({ name, color, size = 24 }: Props) {
  const { path, solid } = DRAWINGS[name];
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        d={path}
        fill={solid ? color : 'none'}
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}
