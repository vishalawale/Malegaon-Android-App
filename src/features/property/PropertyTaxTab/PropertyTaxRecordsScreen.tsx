import React from 'react';
import {Text} from 'react-native';
import {TaxTabLayout} from '@shared/components/MnpTaxTabLayout';
import {colors} from '@shared/theme';

type Props = {
  payments: any;
  receipts: any;
  renderApiData: (data: any) => React.ReactNode;
};

const PropertyTaxRecordsScreen = ({
  payments,
  receipts,
  renderApiData,
}: Props) => {
  return (
    <TaxTabLayout title="नोंदी (Records)">
      <Text style={{color: colors.header, fontWeight: '800'}}>
        Payment Records
      </Text>
      {renderApiData(payments)}

      <Text style={{color: colors.header, fontWeight: '800'}}>
        Receipt Records
      </Text>
      {renderApiData(receipts)}
    </TaxTabLayout>
  );
};

export default PropertyTaxRecordsScreen;