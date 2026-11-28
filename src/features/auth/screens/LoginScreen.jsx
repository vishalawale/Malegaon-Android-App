import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { ScreenContainer } from '@shared/components';
import { colors } from '@shared/theme';

export const LoginScreen = () => (
  <ScreenContainer style={styles.center}>
    <Text style={styles.text}>Login Page (पुढची स्टेप)</Text>
  </ScreenContainer>
);

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  text: { fontSize: 18, fontWeight: 'bold', color: colors.primary },
});
