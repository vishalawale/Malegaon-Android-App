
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
import {colors, spacing, radius} from '../theme';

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
  ...inputProps
}: Props) {
  return (
    <View style={styles.container}>
      {!!label && (
        <Text style={styles.label}>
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
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 7,
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 11,
    backgroundColor: colors.surface,
    paddingHorizontal: 13,
    fontSize: 13,
    color: colors.textPrimary,
  },
  multiline: {
    minHeight: 78,
    paddingTop: 12,
  },
  errorBorder: {
    borderColor: colors.error,
  },
  errorText: {
    color: colors.error,
    fontSize: 11,
    marginTop: 5,
  },
});
