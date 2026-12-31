
import React from 'react';
import {View, Text, StyleSheet} from 'react-native';

import {TaxTabLayout} from '@shared/components/MnpTaxTabLayout';
import {colors, spacing, radius} from '@shared/theme';

type Props = {
  collectionSummary: any;
};

const PropertyTaxCollectionScreen = ({
  collectionSummary,
}: Props) => {
  const netCollection =
    collectionSummary?.netCollection ??
    collectionSummary?.confirmedNetAllocations ??
    collectionSummary?.genuineConfirmedNetAllocations ??
    0;

  return (
    <TaxTabLayout title="Collection">
      <View style={styles.card}>
        <Text style={styles.label}>Net Collection</Text>

        <Text style={styles.amount}>
          ₹{Number(netCollection).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </Text>
      </View>
    </TaxTabLayout>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  label: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  amount: {
    fontSize: 22,
    color: colors.primary,
    fontWeight: '900',
    marginTop: 8,
  },
});

export default PropertyTaxCollectionScreen;
