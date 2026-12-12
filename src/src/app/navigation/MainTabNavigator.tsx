import React from 'react';
import {View, StyleSheet} from 'react-native';

import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';

import {
  House,
  Search,
  UserRound,
  UserPlus,
} from 'lucide-react-native';

import type {MainTabParamList} from './types';

import {HomeScreen} from '@features/home/screens/HomeScreen';
import {SearchCitizenScreen} from '@features/citizens/screens/SearchCitizenScreen';
import {AddCitizenScreen} from '@features/citizens/screens/AddCitizenScreen';
import {ProfileScreen} from '@features/profile/screens/surveyorProfileScreen';

const Tab = createBottomTabNavigator<MainTabParamList>();

export const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      initialRouteName="Dashboard"
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: '#1E3A8A',
        tabBarInactiveTintColor: '#64748B',

        tabBarStyle: styles.tabBar,

        tabBarLabelStyle: styles.tabBarLabel,

        tabBarItemStyle: styles.tabBarItem,
      }}>

      {/* Dashboard Tab */}
      <Tab.Screen
        name="Dashboard"
        component={HomeScreen}
        options={{
          tabBarLabel: 'Dashboard',

          tabBarIcon: ({color, size, focused}) => (
            <View
              style={[
                styles.iconContainer,
                focused && styles.activeIconContainer,
              ]}>
              <House
                size={size}
                color={color}
                strokeWidth={focused ? 2.5 : 2}
              />
            </View>
          ),
          }}
      />

      {/* Search Citizen Tab */}
      <Tab.Screen
        name="Search"
        component={SearchCitizenScreen}
        options={{
          tabBarLabel: 'Search',

          tabBarIcon: ({color, size, focused}) => (
            <View
              style={[
                styles.iconContainer,
                focused && styles.activeIconContainer,
              ]}>
              <Search
                size={size}
                color={color}
                strokeWidth={focused ? 2.5 : 2}
              />
            </View>
          ),
          }}
      />

      {/* New Survey Tab */}
     <Tab.Screen
  name="NewSurvey"
  component={AddCitizenScreen}
  options={{
    tabBarLabel: 'New Survey',
    tabBarIcon: ({color, size, focused}) => (
      <View
        style={[
          styles.iconContainer,
          focused && styles.activeIconContainer,
        ]}>
        <UserPlus
          size={size}
          color={color}
          strokeWidth={focused ? 2.5 : 2}
        />
      </View>
    ),
  }}
/>

      {/* Surveyor Profile Tab */}
      <Tab.Screen
        name="Surveyor"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Surveyor',

          tabBarIcon: ({color, size, focused}) => (
            <View
              style={[
                styles.iconContainer,
                focused && styles.activeIconContainer,
              ]}>
              <UserRound
                size={size}
                color={color}
                strokeWidth={focused ? 2.5 : 2}
              />
            </View>
          ),
          }}
      />

    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    height: 72,
    paddingTop: 6,
    paddingBottom: 8,

    backgroundColor: '#FFFFFF',

    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',

    elevation: 10,

    shadowColor: '#0F172A',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: -3,
    },
  },

  tabBarItem: {
    paddingHorizontal: 2,
  },

  tabBarLabel: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
  },

  iconContainer: {
    width: 54,
    height: 30,

    alignItems: 'center',
    justifyContent: 'center',

    borderRadius: 16,
  },

  activeIconContainer: {
    backgroundColor: '#DBEAFE',
  },
});