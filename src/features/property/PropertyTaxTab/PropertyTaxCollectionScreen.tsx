import React from 'react';
import {Text} from 'react-native';
import {TaxTabLayout} from '@shared/components/MnpTaxTabLayout';
import {colors} from '@shared/theme';

type Props = {
  demands: any;
  payments: any;
  renderApiData: (data: any) => React.ReactNode;
};

const PropertyTaxCollectionScreen = ({
  demands,
  payments,
  renderApiData,
}: Props) => {
  return (
    <TaxTabLayout title="कर वसुली (Collection)">
      <Text style={{color: colors.header, fontWeight: '800'}}>
        Annual Demands
      </Text>
      {renderApiData(demands)}

      <Text style={{color: colors.header, fontWeight: '800'}}>
        Payments
      </Text>
      {renderApiData(payments)}
    </TaxTabLayout>
  );
};

export default PropertyTaxCollectionScreen;