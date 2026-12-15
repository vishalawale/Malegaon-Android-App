// Displays a label and its corresponding value in a row.
import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {colors, spacing, typography} from '../theme';

type MnpDetailRowProps = {
  label: string;
  value: string | number;
  isLast?: boolean;
};

export const MnpDetailRow = ({
  label,
  value,
  isLast = false,
}: MnpDetailRowProps) => {
  return (
    <View
      style={[
        styles.row,
        isLast && styles.lastRow,
      ]}>
      <Text style={styles.label}>{label}</Text>

      <Text style={styles.value}>
        {String(value ?? '-')}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },

  lastRow: {
    borderBottomWidth: 0,
  },

  label: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },

  value: {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.semibold,
    color: colors.textPrimary,
  },
});
