
import type {Citizen} from '../../features/citizens/types/citizenTypes';

// Root Stack Navigation Types
export type RootStackParamList = {
  Splash: undefined;
  Welcome: undefined;
  Login: undefined;

  MainTabs: undefined;

  AddCitizenScreen:
    | {
        mode?: 'add' | 'edit';
        citizen?: Citizen;
      }
    | undefined;

  CitizenDetail: {
    citizen: Citizen;
  };

  CreateProperty: {
    citizen: Citizen;
  };

  AddWaterConsumer: {
    citizen: Citizen;
  };

  AddWaterConnection: {
    consumer: {
      waterConsumerId: number;
      consumerNumber: string;
      fullName: string;
    };
  };

  PropertyTaxDetails: {
  property: any;
  citizen: any;
};
};

// Bottom Tab Navigation Types
export type MainTabParamList = {
  Dashboard: undefined;
  Search: undefined;
  NewSurvey: undefined;
  Surveyor: undefined;
};
