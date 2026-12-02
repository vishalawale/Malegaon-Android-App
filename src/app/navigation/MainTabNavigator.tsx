import React from 'react';

import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';

import {House, Search, UserRound} from 'lucide-react-native';

import {MainTabParamList} from './types';

import {HomeScreen} from '@features/home/screens/HomeScreen';
import { SearchCitizenScreen } from '@features/citizens/screens/SearchCitizenScreen';
import {ProfileScreen} from '@features/profile/screens/ProfileScreen';


const Tab = createBottomTabNavigator<MainTabParamList>();

export const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: '#5A0F0F',
        tabBarInactiveTintColor: '#999999',

        tabBarStyle: {
          height: 65,
          paddingTop: 8,
          paddingBottom: 8,

          backgroundColor: '#FFFFFF',

          borderTopWidth: 1,
          borderTopColor: '#E7D5B7',

          elevation: 8,
        },

        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      }}>

      {/* Home Tab */}
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Home',

         tabBarIcon: ({color, size}: {color: string; size: number}) => (
  <House color={color} size={size} />
),
        }}
      />

      {/* Search Citizen Tab */}
      <Tab.Screen
        name="Search"
        component={SearchCitizenScreen}
        options={{
          tabBarLabel: 'Search',

          tabBarIcon: ({color, size}: {color: string; size: number}) => (
  <Search color={color} size={size} />
),
        }}
      />

      {/* Profile Tab */}
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',

         tabBarIcon: ({color, size}: {color: string; size: number}) => (
  <UserRound color={color} size={size} />
),
        }}
      />

    </Tab.Navigator>
  );
};
