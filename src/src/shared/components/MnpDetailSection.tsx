
import React from 'react';
import {Text, StyleSheet} from 'react-native';

import {MnpCard} from '@shared/components/MnpCard';
import {MnpDetailRow} from '@shared/components/MnpDetailRow';

type DetailItem = {
  label: string;
  value: string | number;
};

type MnpDetailSectionProps = {
  title: string;
  data: DetailItem[];
};

export const MnpDetailSection = ({
  title,
  data,
}: MnpDetailSectionProps) => {
  return (
    <>
      <Text style={styles.sectionTitle}>{title}</Text>

      <MnpCard style={styles.card}>
        {data.map((item, index) => (
          <MnpDetailRow
            key={`${item.label}-${index}`}
            label={item.label}
            value={item.value}
            isLast={index === data.length - 1}
          />
        ))}
      </MnpCard>
    </>
  );
};

const styles = StyleSheet.create({
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 12,
  },

  card: {
    paddingHorizontal: 16,
    marginBottom: 25,
  },
});
