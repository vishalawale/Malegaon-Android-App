import React from 'react';
import {View, StyleSheet} from 'react-native';

import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {useTranslation} from 'react-i18next';

import {
  House,
  Search,
  UserRound,
  UserPlus,
} from 'lucide-react-native';

import type {MainTabParamList} from './types';
import {colors, radius, controlSize, typography, spacing} from '@shared/theme';

import {HomeScreen} from '@features/home/screens/HomeScreen';
import {SearchCitizenScreen} from '@features/citizens/screens/SearchCitizenScreen';
import {AddCitizenScreen} from '@features/citizens/screens/AddCitizenScreen';
import {ProfileScreen} from '@features/profile/screens/surveyorProfileScreen';
const Tab = createBottomTabNavigator<MainTabParamList>();

export const MainTabNavigator = () => {
  const {t} = useTranslation();

  return (
    <Tab.Navigator
      initialRouteName="Dashboard"
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedText,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabBarLabel,
        tabBarItemStyle: styles.tabBarItem,
        tabBarIconStyle: styles.tabBarIcon,
      }}>

      {/* Dashboard Tab */}
      <Tab.Screen
        name="Dashboard"
        component={HomeScreen}
        options={{
          tabBarLabel: t('tabs.dashboard'),

          tabBarIcon: ({color, focused}) => (
            <View
              style={[
                styles.iconContainer,
                focused && styles.activeIconContainer,
              ]}>
              <House
                size={controlSize.tabIcon}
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
          tabBarLabel: t('tabs.search'),

          tabBarIcon: ({color, focused}) => (
            <View
              style={[
                styles.iconContainer,
                focused && styles.activeIconContainer,
              ]}>
              <Search
                size={controlSize.tabIcon}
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
        tabBarLabel: t('tabs.addCitizen'),
        tabBarIcon: ({color, focused}) => (
      <View
        style={[
          styles.iconContainer,
          focused && styles.activeIconContainer,
        ]}>
        <UserPlus
          size={controlSize.tabIcon}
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
          tabBarLabel: t('tabs.profile'),

          tabBarIcon: ({color, focused}) => (
            <View
              style={[
                styles.iconContainer,
                focused && styles.activeIconContainer,
              ]}>
              <UserRound
                size={controlSize.tabIcon}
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

// const styles = StyleSheet.create({
//   tabBar: {
//     minHeight: 76,
//     paddingTop: spacing.xs,
//     paddingBottom: spacing.sm,

//     backgroundColor: colors.surface,

//     borderTopWidth: 1,
//     borderTopColor: colors.border,

//     elevation: 10,

//     shadowColor: colors.shadow,
//     shadowOpacity: 0.06,
//     shadowRadius: 8,
//     shadowOffset: {
//       width: 0,
//       height: -3,
//     },
//   },

//   tabBarItem: {
//     minHeight: controlSize.touchTarget,
//     paddingHorizontal: spacing.xxs,
//   },

//   tabBarLabel: {
//     fontSize: typography.fontSize.xs,
//     fontWeight: typography.fontWeight.semibold,
//     marginTop: spacing.xxs,
//   },

//   iconContainer: {
//     width: controlSize.touchTarget,
//     height: controlSize.touchTarget,

//     alignItems: 'center',
//     justifyContent: 'center',

//     borderRadius: radius.lg,
//   },

//   activeIconContainer: {
//     backgroundColor: colors.primaryLight,
//   },
//   tabBarIcon: {
//     marginTop: spacing.xxs,
//   },
// });

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: 15,
    left: 12,
    right: 12,

    minHeight: 76,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,

    backgroundColor: colors.surface,

    borderTopWidth: 0,
    borderRadius: radius.xl,

    elevation: 10,

    shadowColor: colors.shadow,
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: {
      width: 0,
      height: -3,
    },
  },

  tabBarItem: {
    minHeight: controlSize.touchTarget,
    paddingHorizontal: spacing.xxs,
  },

  tabBarLabel: {
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.semibold,
    marginTop: spacing.xxs,
  },

  iconContainer: {
    width: controlSize.touchTarget,
    height: controlSize.touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.lg,
  },

  activeIconContainer: {
    backgroundColor: colors.primaryLight,
  },

  tabBarIcon: {
    marginTop: spacing.xxs,
  },
});