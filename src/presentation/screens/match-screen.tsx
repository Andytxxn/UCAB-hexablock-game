import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Animated, BackHandler, StyleSheet, Text, View } from 'react-native';

import type { GameId } from '@/domain/shared/game-id';
import { ConfirmDialog } from '@/presentation/components/confirm-dialog';
import { IconButton } from '@/presentation/components/icon-button';
import { MatchEnd } from '@/presentation/components/match-end';
import { PlayArea } from '@/presentation/components/play-area';
import { Screen } from '@/presentation/components/screen';
import { FindLevel, useVariantModule } from '@/presentation/hooks/use-variant-module';
import { COLORS } from '@/presentation/theme/colors';
import { FONTS } from '@/presentation/theme/fonts';
import type { GameTones } from '@/presentation/theme/game-tones';
import { RADIUS, SPACING } from '@/presentation/theme/metrics';
import { USE_NATIVE_DRIVER } from '@/presentation/theme/motion';
import { MatchOutcome } from '@/presentation/viewmodel/match-outcome';
import type { IVariantModule } from '@/presentation/viewmodel/variant-module';

import { PlaceholderScreen } from './placeholder-screen';

type Props = {
  gameId: GameId;
  variant?: IVariantModule;
  /** The number of the level to play, in a level-based game; absent in the endless games. */
  level?: number;
  /** Finds the game's levels by number: the one to play and, once it is won, the next one. */
  findLevel?: FindLevel;
  /** The game's colour, for the title and the progress bar; the brand's when absent. */
  tones?: GameTones;
};

const BRAND_TONES: GameTones = {
  main: COLORS.violet,
  light: COLORS.lilac,
  dark: COLORS.violetDark,
};

/**
 * The match, the same screen for every game: a top row to leave, the score panel, the progress bar when the view
 * has one, the board and the pieces on offer, how the game is played in one line, undo and redo, and the end-of-match
 * panel. Leaving a match that is
 * still being played asks first. It knows no variant: it gets an IVariantModule, or none for a game that cannot
 * be played yet.
 */
export function MatchScreen({ gameId, variant, level, findLevel, tones }: Props) {
  const { t } = useTranslation();
  if (!variant) {
    return <PlaceholderScreen title={t(`games.${gameId}`)} subtitle={t('match.comingSoon')} />;
  }
  return (
    <Match gameId={gameId} variant={variant} level={level} findLevel={findLevel} tones={tones} />
  );
}

function Match({
  gameId,
  variant,
  level,
  findLevel,
  tones = BRAND_TONES,
}: Props & { variant: IVariantModule }) {
  const { t } = useTranslation();
  const router = useRouter();
  const [askingToLeave, setAskingToLeave] = useState(false);
  const {
    levelMissing,
    onLevel,
    hasNextLevel,
    view,
    outcome,
    summary,
    canUndo,
    canRedo,
    play,
    undo,
    redo,
    restart,
  } = useVariantModule(variant, level, findLevel);
  const playing = outcome === MatchOutcome.Playing;

  // The phone's back button asks first too; once the match is over it leaves as usual.
  useEffect(() => {
    if (!playing) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      setAskingToLeave(true);
      return true;
    });
    return () => subscription.remove();
  }, [playing]);

  // Replaces the match, so Back still leads to the level list; the hook starts the new level.
  const openLevel = (number: number) =>
    router.replace({ pathname: '/games/[gameId]/play', params: { gameId, level: String(number) } });

  /** Opened by a link there is nothing to go back to: home takes its place. */
  const leave = () => (router.canGoBack() ? router.back() : router.replace('/'));

  if (levelMissing) {
    return <PlaceholderScreen title={t(`games.${gameId}`)} subtitle={t('levels.notFound')} />;
  }

  return (
    <Screen>
      <View style={styles.top}>
        <IconButton
          icon="back"
          label={t('match.leave')}
          onPress={() => (playing ? setAskingToLeave(true) : leave())}
        />
        <View style={styles.titles}>
          <Text style={[styles.title, { color: tones.dark }]} accessibilityRole="header">
            {t(`games.${gameId}`)}
          </Text>
          {level !== undefined && (
            <Text style={styles.level}>{t('levels.number', { number: level })}</Text>
          )}
        </View>
        {/* As wide as the button on the other side, so the title stays in the middle. */}
        <View style={styles.topSpace} />
      </View>
      {view && (
        <View style={styles.stats}>
          {view.score.map((line) => (
            <Stat key={line.label} label={t(line.label)} value={line.value} />
          ))}
        </View>
      )}
      {view?.progress && (
        <View
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: view.progress.target, now: view.progress.current }}
          style={styles.progress}
        >
          <View style={styles.progressTexts}>
            <Text style={styles.statLabel}>{t(view.progress.label)}</Text>
            <Text style={styles.progressCount}>
              {view.progress.current}/{view.progress.target}
            </Text>
          </View>
          <View style={styles.track}>
            <View
              style={[
                styles.fill,
                {
                  backgroundColor: tones.main,
                  width: `${progressPercent(view.progress.current, view.progress.target)}%`,
                },
              ]}
            />
          </View>
        </View>
      )}
      <View style={styles.play}>
        {view && <PlayArea view={view} onGesture={(g) => void play(g)} />}
      </View>
      <Text style={styles.hint}>{t(`gameHints.${gameId}`, '')}</Text>
      {/* Both buttons or none, each always in its place: one that cannot be used is only disabled. */}
      <View style={styles.actions}>
        {(canUndo || canRedo) && (
          <>
            <IconButton
              icon="undo"
              label={t('match.undo')}
              disabled={!canUndo}
              onPress={() => void undo()}
            />
            <IconButton
              icon="redo"
              label={t('match.redo')}
              disabled={!canRedo}
              onPress={() => void redo()}
            />
          </>
        )}
      </View>
      <ConfirmDialog
        visible={askingToLeave && playing}
        title={t('match.leaveTitle')}
        message={t(onLevel ? 'match.leaveLevel' : 'match.leaveEndless')}
        cancelLabel={t('match.keepPlaying')}
        confirmLabel={t('match.leaveMatch')}
        onCancel={() => setAskingToLeave(false)}
        onConfirm={() => {
          setAskingToLeave(false);
          leave();
        }}
      />
      {!playing && (
        <MatchEnd
          outcome={outcome}
          onLevel={onLevel}
          summary={summary}
          onRestart={() => void restart()}
          onNextLevel={hasNextLevel && level !== undefined ? () => openLevel(level + 1) : undefined}
          onExit={leave}
        />
      )}
    </Screen>
  );
}

/** One line of the score panel. Its value gives a small jump every time it changes. */
function Stat({ label, value }: { label: string; value: string }) {
  const [scale] = useState(() => new Animated.Value(1));

  useEffect(() => {
    const animation = Animated.sequence([
      Animated.timing(scale, { toValue: 1.2, duration: 90, useNativeDriver: USE_NATIVE_DRIVER }),
      Animated.spring(scale, { toValue: 1, friction: 4, useNativeDriver: USE_NATIVE_DRIVER }),
    ]);
    animation.start();
    return () => animation.stop();
  }, [value, scale]);

  return (
    <View style={styles.stat} accessible accessibilityLabel={`${label}: ${value}`}>
      <Text style={styles.statLabel}>{label}</Text>
      <Animated.Text style={[styles.statValue, { transform: [{ scale }] }]}>{value}</Animated.Text>
    </View>
  );
}

/** How full the progress bar is, 0 to 100: never past full, and empty for a target of 0. */
const progressPercent = (current: number, target: number): number =>
  target > 0 ? Math.min(100, (current / target) * 100) : 0;

const BUTTON_SIZE = 48;

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  titles: { flex: 1, alignItems: 'center' },
  title: { fontFamily: FONTS.title, fontSize: 26 },
  level: { fontFamily: FONTS.textSemiBold, fontSize: 14, color: COLORS.inkSoft },
  topSpace: { width: BUTTON_SIZE },
  stats: { flexDirection: 'row', justifyContent: 'center', gap: SPACING.md },
  stat: {
    flex: 1,
    maxWidth: 170,
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.button,
    borderWidth: 1,
    borderBottomWidth: 4,
    borderColor: COLORS.line,
    backgroundColor: COLORS.white,
  },
  statLabel: {
    fontFamily: FONTS.textBold,
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: COLORS.inkSoft,
  },
  statValue: { fontFamily: FONTS.number, fontSize: 28, lineHeight: 34, color: COLORS.ink },
  progress: { gap: SPACING.xs },
  progressTexts: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  progressCount: { fontFamily: FONTS.number, fontSize: 16, color: COLORS.ink },
  track: {
    height: 12,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.cellEmpty,
    overflow: 'hidden',
  },
  fill: { height: '100%', borderRadius: RADIUS.pill },
  play: { flex: 1 },
  hint: { fontFamily: FONTS.text, fontSize: 14, color: COLORS.inkSoft, textAlign: 'center' },
  // Its height is kept even with no button, so the board never moves when they appear.
  actions: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: SPACING.xl,
    height: BUTTON_SIZE,
  },
});
