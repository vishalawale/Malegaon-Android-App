import React from 'react';
import {Text} from 'react-native';
import {TaxTabLayout} from '@shared/components/MnpTaxTabLayout';
import {colors} from '@shared/theme';

const PropertyTaxCorrectionsScreen = () => {
  return (
    <TaxTabLayout title="दुरुस्ती (Corrections)">
      <Text style={{color: colors.textSecondary, fontSize: 13}}>
        Correction information is not available yet.
      </Text>
    </TaxTabLayout>
  );
};

export default PropertyTaxCorrectionsScreen;