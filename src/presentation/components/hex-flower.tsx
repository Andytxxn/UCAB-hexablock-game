import { StyleSheet, View } from 'react-native';
import Svg, { G } from 'react-native-svg';

import { HexCoord } from '@/domain/hex/hex-coord';
import { COLORS } from '@/presentation/theme/colors';

import { HexCell } from './hex-cell';
import { HexLayout } from './hex-layout';

type Props = {
  /** The colours of the petals, repeated in order until the six have one. */
  colors: readonly string[];
};

const CENTER = HexCoord.of(0, 0);
const PETALS = CENTER.neighbors();
const LAYOUT = new HexLayout(34);
const STROKE = 3;
/** How much smaller each hexagon is drawn, so there is a gap between them. */
const CELL = new HexLayout(31);
const BOUNDS = LAYOUT.bounds([CENTER, ...PETALS]);

/** A yellow hexagon with six around it. It is only a decoration: screen readers skip it. */
export function HexFlower({ colors }: Props) {
  const cell = (coord: HexCoord, color: string) => (
    <HexCell
      key={coord.key}
      layout={CELL}
      center={LAYOUT.toPixel(coord)}
      color={color}
      raised
      stroke={COLORS.white}
      strokeWidth={STROKE}
    />
  );
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.flower}
    >
      <Svg width={BOUNDS.width} height={BOUNDS.height}>
        <G transform={`translate(${BOUNDS.origin.x}, ${BOUNDS.origin.y})`}>
          {cell(CENTER, COLORS.yellow)}
          {PETALS.map((coord, i) => cell(coord, colors[i % colors.length]))}
        </G>
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  flower: { alignItems: 'center' },
});
