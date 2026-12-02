
import React from 'react';
import {View, Text, StyleSheet,TouchableOpacity} from 'react-native';
import {colors, spacing} from '../theme';
import {ArrowLeft} from 'lucide-react-native';
import type {NativeStackNavigationProp} from '@react-navigation/native-stack';
import type {RootStackParamList} from '@app/navigation/types';
import {useNavigation} from '@react-navigation/native';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

type Props = {
  title: string;
  subtitle?: string;
   showBackButton?: boolean;
};

export function MnpAppHeader({
  title,
  subtitle,
  showBackButton = false,

}: Props) {
    const navigation = useNavigation<NavigationProp>();
  // return (
  //   <View style={styles.container}>
  //      {showBackButton && (
  //       <TouchableOpacity
  //         style={styles.backButton}
  //         onPress={() => navigation.goBack()}
  //         activeOpacity={0.7}>
  //         <ArrowLeft size={24} color={colors.white} />
  //       </TouchableOpacity>
  //     )}
  //     <Text style={styles.title}>{title}</Text>

  //     {subtitle ? (
  //       <Text style={styles.subtitle}>{subtitle}</Text>
  //     ) : null}
  //   </View>
  // );

  return (
  <View style={styles.container}>
    <View style={styles.headerRow}>
      {showBackButton && (
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}>
          <ArrowLeft size={24} color={colors.white}   />
        </TouchableOpacity>
      )}

      <View style={styles.titleContainer}>
        <Text style={styles.title}>{title}</Text>

        {subtitle ? (
          <Text style={styles.subtitle}>{subtitle}</Text>
        ) : null}
      </View>
    </View>
  </View>
);



}

const styles = StyleSheet.create({
  container: {
  backgroundColor: colors.primary,
  paddingHorizontal: spacing.lg,
  paddingTop: spacing.sm,
  paddingBottom: spacing.sm,
  borderBottomLeftRadius: 28,
  borderBottomRightRadius: 28,
},

  title: {
    color: colors.white,
    fontSize: 26,
    fontWeight: '700',
  },

  subtitle: {
    color: colors.primaryLight,
    fontSize: 16,
    marginTop: spacing.sm,
  },
//   backButton: {
//   width: 40,
//   height: 40,
//   alignItems: 'center',
//   justifyContent: 'center',
//   marginBottom: spacing.sm,
// },
headerRow: {
  flexDirection: 'row',
  alignItems: 'center',
},

backButton: {
  width: 40,
  height: 40,
  alignItems: 'center',
  justifyContent: 'center',
  marginRight: spacing.sm,
  
  
},

titleContainer: {
  flex: 1,
},
});
