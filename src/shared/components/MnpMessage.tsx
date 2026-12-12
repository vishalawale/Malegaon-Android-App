
import React from 'react';
import {View, Text, StyleSheet} from 'react-native';

type Props = {
  message?: string;
  type: 'success' | 'error';
};

export function MnpMessage({message, type}: Props) {
  if (!message) {
    return null;
  }

  return (
    <View style={[
      styles.container,
      type === 'success' ? styles.success : styles.error,
    ]}>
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
    padding: 12,
    borderRadius: 10,
    marginBottom: 13,
  },
  success: {
    backgroundColor: '#DCFCE7',
  },
  error: {
    backgroundColor: '#FEE2E2',
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
  successText: {
    color: '#166534',
  },
  errorText: {
    color: '#B91C1C',
  },
});
