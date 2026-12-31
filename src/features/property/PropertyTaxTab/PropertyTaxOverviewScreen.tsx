import React from 'react';
import {TaxTabLayout} from '@shared/components/MnpTaxTabLayout';

type Props = {
  children: React.ReactNode;
};

const PropertyTaxOverviewScreen = ({children}: Props) => {
  return (
    <TaxTabLayout title="सारांश (Overview)">
      {children}
    </TaxTabLayout>
  );
};

export default PropertyTaxOverviewScreen;