import type {Citizen} from '../../features/citizens/types/citizenTypes';

export type RootStackParamList = {
  Splash: undefined;
  Welcome: undefined;
  Login: undefined;
  MainTabs: undefined;

  AddCitizenScreen: undefined;

  CitizenDetail: {
    citizen: Citizen;
  };
};

export type MainTabParamList = {
  Dashboard: undefined;
  Search: undefined;
  NewSurvey: undefined;
  Surveyor: undefined;
};