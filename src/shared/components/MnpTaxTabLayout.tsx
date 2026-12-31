import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {colors} from '@shared/theme';

type Props = {
  title: string;
  children: React.ReactNode;
};

export const TaxTabLayout = ({title, children}: Props) => {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>{title}</Text>
      <View style={styles.content}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingVertical: 8,
  },
  heading: {
    fontSize: 16,
    fontWeight: '800',
    color: colors.header,
    marginBottom: 12,
  },
  content: {
    width: '100%',
    gap: 12,
  },
});