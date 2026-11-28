
import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {colors, spacing} from '../theme';

type Props = {
  title: string;
  subtitle?: string;
};

export default function MnpSectionTitle({
  title,
  subtitle,
}: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>

      {subtitle ? (
        <Text style={styles.subtitle}>{subtitle}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing.lg,
  },

  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
  },

  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    marginTop: spacing.sm,
    lineHeight: 24,
  },
});
