// Displays a label with an ON/OFF switch.
import React from 'react';
import {View, Text, Switch, StyleSheet} from 'react-native';
import {colors, controlSize, spacing, typography} from '../theme';

type Props = {
  title: string;
  subtitle?: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
};

export function MnpSwitchRow({
  title,
  subtitle,
  value,
  onValueChange,
}: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.textContainer}>
        <Text style={styles.title}>{title}</Text>
        {!!subtitle && (
          <Text style={styles.subtitle}>{subtitle}</Text>
        )}
      </View>

      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{false: colors.disabled, true: colors.primaryLight}}
        thumbColor={value ? colors.primary : colors.background}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: controlSize.touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    color: colors.textPrimary,
  },
  subtitle: {
    fontSize: typography.fontSize.xs,
    color: colors.textSecondary,
    marginTop: spacing.xxs,
  },
});
