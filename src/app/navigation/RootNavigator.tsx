import React, {useEffect} from 'react';

import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import {RootStackParamList} from './types';
import {MainTabNavigator} from './MainTabNavigator';

import {SplashScreen} from '@features/auth/screens/SplashScreen';
// import {WelcomeScreen} from '@features/auth/screens/WelcomeScreen';
import {LoginScreen} from '@features/auth/screens/LoginScreen';

import {AddCitizenScreen} from '@features/citizens/screens/AddCitizenScreen';
import {CitizenDetailScreen} from '@features/citizens/screens/CitizenDetailScreen';

import {CreatePropertyScreen} from
  '@features/property/screens/CreatePropertyScreen';

import PropertyTaxDetailsScreen from
  '@features/property/screens/PropertyTaxDetailsScreen';

import {AddWaterConsumerScreen} from '@features/water/screens/AddWaterConsumerScreen';
import {AddWaterConnectionScreen} from '@features/water/screens/AddWaterConnectionScreen';

import {useAuthStore} from '@features/auth/store/useAuthStore';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator = () => {
  const isAuthenticated = useAuthStore(
    state => state.isAuthenticated,
  );

  const isInitializing = useAuthStore(
    state => state.isInitializing,
  );

  const initializeAuth = useAuthStore(
    state => state.initializeAuth,
  );

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  return (
    <NavigationContainer>
      <Stack.Navigator
        key={isAuthenticated ? 'authenticated' : 'unauthenticated'}
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          gestureEnabled: false,
        }}>

        {isAuthenticated ? (
          <>
            <Stack.Screen
              name="MainTabs"
              component={MainTabNavigator}
            />

            <Stack.Screen
              name="AddCitizenScreen"
              component={AddCitizenScreen}
            />

            <Stack.Screen
              name="CitizenDetail"
              component={CitizenDetailScreen}
            />

            <Stack.Screen
              name="CreateProperty"
              component={CreatePropertyScreen}
            />

            <Stack.Screen
              name="PropertyTaxDetails"
              component={PropertyTaxDetailsScreen}
              options={{headerShown: false}}
            />

            <Stack.Screen
              name="AddWaterConsumer"
              component={AddWaterConsumerScreen}
            />

            <Stack.Screen
              name="AddWaterConnection"
              component={AddWaterConnectionScreen}
            />
          </>
        ) : (
          <>
            <Stack.Screen
              name="Splash"
              component={SplashScreen}
            />

            {/* <Stack.Screen
              name="Welcome"
              component={WelcomeScreen}
            /> */}

            <Stack.Screen
              name="Login"
              component={LoginScreen}
            />
          </>
        )}

      </Stack.Navigator>
    </NavigationContainer>
  );
};