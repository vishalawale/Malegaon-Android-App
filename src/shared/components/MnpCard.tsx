// 	Provides a reusable card container with consistent styling.
import React, {ReactNode} from 'react';
import {
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from 'react-native';
import {colors, radius, spacing} from '../theme';

type MnpCardProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function MnpCard({children, style}: MnpCardProps) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    elevation: 1,
  },
});
