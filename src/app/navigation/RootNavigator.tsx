// import React from 'react';
// import { NavigationContainer } from '@react-navigation/native';
// import { createNativeStackNavigator } from '@react-navigation/native-stack';
// import { RootStackParamList } from './types';
// import { SplashScreen } from '@features/auth/screens/SplashScreen';
// import { WelcomeScreen } from '@features/auth/screens/WelcomeScreen';

// const Stack = createNativeStackNavigator<RootStackParamList>();

// export const RootNavigator = () => {
//   return (
//     <NavigationContainer>
//       <Stack.Navigator initialRouteName="Splash" screenOptions={{ headerShown: false }}>
//         <Stack.Screen name="Splash" component={SplashScreen} />
//         <Stack.Screen name="Welcome" component={WelcomeScreen}/>
//       </Stack.Navigator>
//     </NavigationContainer>
//   );
// };

import React from 'react';

import {NavigationContainer} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';

import {RootStackParamList} from './types';

import {SplashScreen} from '@features/auth/screens/SplashScreen';
import {WelcomeScreen} from '@features/auth/screens/WelcomeScreen';
import {LoginScreen} from '@features/auth/screens/LoginScreen';
import {HomeScreen} from '@features/home/screens/HomeScreen';
import { MainTabNavigator } from './MainTabNavigator';
import { AddCitizenScreen } from '@features/citizens/screens/AddCitizenScreen';
import {CitizenDetailScreen} from '@features/citizens/screens/CitizenDetailScreen';

import {useAuthStore} from '@features/auth/store/useAuthStore';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator = () => {
  const isAuthenticated = useAuthStore(
    state => state.isAuthenticated,
  );

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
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
        </>
      ) : (
        <>
          <Stack.Screen
            name="Splash"
            component={SplashScreen}
          />

          <Stack.Screen
            name="Welcome"
            component={WelcomeScreen}
          />

          <Stack.Screen
            name="Login"
            component={LoginScreen}
          />
        </>
      )}

      </Stack.Navigator>
    </NavigationContainer>

    //To skill Login

  //    <NavigationContainer>
  //     <Stack.Navigator
  //       initialRouteName="MainTabs"
  //       screenOptions={{
  //         headerShown: false,
  //       }}>
  //       <Stack.Screen
  //         name="MainTabs"
  //         component={MainTabNavigator}
  //       />

  //        <Stack.Screen
  //   name="AddCitizenScreen"
  //   component={AddCitizenScreen}
  // />
  //     </Stack.Navigator>
  //   </NavigationContainer>
  );
};