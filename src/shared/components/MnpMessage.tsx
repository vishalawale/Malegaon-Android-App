// Displays success, error, warning or information messages.
import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {CircleCheck, CircleAlert} from 'lucide-react-native';
import {colors, radius, spacing, typography} from '../theme';

type Props = {
  message?: string;
  type: 'success' | 'error';
};

export function MnpMessage({message, type}: Props) {
  if (!message) {
    return null;
  }

  return (
    <View
      accessibilityRole="alert"
      style={[
        styles.container,
        type === 'success' ? styles.success : styles.error,
      ]}>
      {type === 'success' ? (
        <CircleCheck size={20} color={colors.successText} />
      ) : (
        <CircleAlert size={20} color={colors.errorText} />
      )}
      <Text style={[
        styles.text,
        type === 'success' ? styles.successText : styles.errorText,
      ]}>
        {message}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.md,
    borderWidth: 1,
  },
  success: {
    backgroundColor: colors.successSurface,
    borderColor: colors.success,
  },
  error: {
    backgroundColor: colors.errorSurface,
    borderColor: colors.errorBorder,
  },
  text: {
    flex: 1,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
  },
  successText: {
    color: colors.successText,
  },
  errorText: {
    color: colors.errorText,
  },
});
