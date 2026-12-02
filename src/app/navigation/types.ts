
import type {Citizen} from '../../features/citizens/types/citizenTypes';
export type RootStackParamList = {
  Splash: undefined;
  Login: undefined;
  Welcome: undefined;
  Home: undefined;
  MainTabs: undefined;
  AddCitizenScreen: undefined;

  CitizenDetail: {
  citizen: Citizen;
};
};

export type MainTabParamList = {
  Home: undefined;
  Search: undefined;
  // Add: undefined;
  Profile: undefined;
};
