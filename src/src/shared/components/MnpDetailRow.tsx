
import React from 'react';
import {View, Text, StyleSheet} from 'react-native';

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
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },

  lastRow: {
    borderBottomWidth: 0,
  },

  label: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 6,
  },

  value: {
    fontSize: 15,
    fontWeight: '600',
    color: '#0F172A',
  },
});
