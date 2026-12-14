import { Modal, StyleSheet, Text, View } from 'react-native';

import { COLORS } from '@/presentation/theme/colors';
import { FONTS } from '@/presentation/theme/fonts';
import { MAX_CONTENT_WIDTH, RADIUS, SPACING } from '@/presentation/theme/metrics';

import { AppButton } from './app-button';

type Props = {
  visible: boolean;
  /** Every text comes already translated. */
  title: string;
  message: string;
  /** The button that goes ahead with what was asked. */
  confirmLabel: string;
  /** The button that leaves things as they are; the main one, so a slip of the finger changes nothing. */
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
};

/** A question over the screen that must be answered before going on. The system's back button cancels it. */
export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      statusBarTranslucent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.backdrop}>
        <View style={styles.dialog} accessibilityRole="alert">
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <AppButton label={cancelLabel} onPress={onCancel} />
          <AppButton kind="secondary" label={confirmLabel} onPress={onConfirm} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xl,
    backgroundColor: 'rgba(42, 27, 74, 0.55)',
  },
  dialog: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH - 2 * SPACING.xl,
    gap: SPACING.md,
    padding: SPACING.xl,
    borderRadius: RADIUS.card,
    backgroundColor: COLORS.white,
  },
  title: { fontFamily: FONTS.title, fontSize: 24, color: COLORS.ink, textAlign: 'center' },
  message: {
    marginBottom: SPACING.sm,
    fontFamily: FONTS.text,
    fontSize: 16,
    color: COLORS.inkSoft,
    textAlign: 'center',
  },
});
