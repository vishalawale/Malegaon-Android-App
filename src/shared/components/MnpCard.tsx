
import React from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import {colors, spacing, radius} from '../theme';

type Props = {
  children: React.ReactNode;
  style?: ViewStyle;
};

export default function MnpCard({
  children,
  style,
}: Props) {
  return (
    <View style={[styles.card, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
  },
});
