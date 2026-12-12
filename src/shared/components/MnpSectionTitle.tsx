
// import React from 'react';
// import {View, Text, StyleSheet} from 'react-native';
// import {colors, spacing} from '../theme';

// type Props = {
//   title: string;
//   subtitle?: string;
// };

// export  function MnpSectionTitle({
//   title,
//   subtitle,
// }: Props) {
//   return (
//     <View style={styles.container}>
//       <Text style={styles.title}>{title}</Text>

//       {subtitle ? (
//         <Text style={styles.subtitle}>{subtitle}</Text>
//       ) : null}
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     marginBottom: spacing.lg,
//   },

//   title: {
//     fontSize: 22,
//     fontWeight: '700',
//     color: colors.textPrimary,
//   },

//   subtitle: {
//     fontSize: 16,
//     color: colors.textSecondary,
//     marginTop: spacing.sm,
//     lineHeight: 24,
//   },
// });


import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
} from 'react-native';

type Props = {
  title: string;
  subtitle?: string;
  containerStyle?: ViewStyle;
  titleStyle?: TextStyle;
  subtitleStyle?: TextStyle;
};

export function MnpSectionTitle({
  title,
  subtitle,
  containerStyle,
  titleStyle,
  subtitleStyle,
}: Props) {
  return (
    <View style={[styles.container, containerStyle]}>
      <Text style={[styles.title, titleStyle]}>
        {title}
      </Text>

      {subtitle ? (
        <Text style={[styles.subtitle, subtitleStyle]}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 17,
  },
  title: {
    fontSize: 17,
    fontWeight: '800',
    color: '#172554',
  },
  subtitle: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
  },
});