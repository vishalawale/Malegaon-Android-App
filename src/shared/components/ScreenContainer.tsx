// Provides common screen layout, background, spacing and safe-area handling.
import React from 'react';

import {
  View,
  StyleSheet,
  ViewStyle,
} from 'react-native';

import {useSafeAreaInsets} from 'react-native-safe-area-context';
import {colors} from '@shared/theme';

interface ScreenContainerProps {
  children: React.ReactNode;
  backgroundColor?: string;
  statusBarBackgroundColor?: string;
  style?: ViewStyle;
}

export const ScreenContainer: React.FC<ScreenContainerProps> = ({
  children,
  backgroundColor = colors.background,
  statusBarBackgroundColor = colors.header,
  style,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>

      {/* Status Bar / Camera / Battery Background */}
      <View
        style={{
          height: insets.top,
          backgroundColor: statusBarBackgroundColor,
        }}
      />

      {/* Main Screen Content */}
      <View
        style={[
          styles.container,
          {
            backgroundColor,
            paddingBottom: insets.bottom,
          },
          style,
        ]}>
        {children}
      </View>

    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.headerBlue,
  },

  container: {
    flex: 1,
  },
});