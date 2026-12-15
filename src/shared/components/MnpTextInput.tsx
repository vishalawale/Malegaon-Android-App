// Reusable text input with label, placeholder, validation and error display.
import React from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TextInputProps,
  TextStyle,
  ViewStyle,
} from 'react-native';
import {colors, spacing, radius, typography} from '../theme';

type Props = TextInputProps & {
  label?: string;
  error?: string;
  required?: boolean;
   containerStyle?: ViewStyle;
  labelStyle?: TextStyle;
  inputStyle?: TextStyle;
};

export function MnpTextInput({
  label,
  error,
  required = false,
  multiline,
  style,
  containerStyle,
  labelStyle,
  inputStyle,
  ...inputProps
}: Props) {
  return (
    <View style={[styles.container, containerStyle]}>
      {!!label && (
        <Text style={[styles.label, labelStyle]}>
          {label}{required ? ' *' : ''}
        </Text>
      )}

      <TextInput
        {...inputProps}
        multiline={multiline}
        placeholderTextColor={colors.textSecondary}
        textAlignVertical={multiline ? 'top' : 'center'}
        style={[
          styles.input,
          multiline && styles.multiline,
          error && styles.errorBorder,
          inputStyle,
          style,
        ]}
      />

      {!!error && (
        <Text style={styles.errorText}>{error}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
    marginBottom: spacing.sm - 1,
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md - 3,
    fontSize: typography.fontSize.md - 1,
    color: colors.textPrimary,
  },
  multiline: {
    minHeight: 78,
    paddingTop: spacing.sm + spacing.xs,
  },
  errorBorder: {
    borderColor: colors.error,
  },
  errorText: {
    color: colors.error,
    fontSize: typography.fontSize.xs,
    marginTop: spacing.xs + 1,
  },
});
