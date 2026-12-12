// import React, {ReactNode} from 'react';
// import {
//   View,
//   StyleSheet,
//   ViewStyle,
//   StyleProp,
// } from 'react-native';

// type MnpCardProps = {
//   children: ReactNode;
//   style?: StyleProp<ViewStyle>;
// };

// export const MnpCard = ({
//   children,
//   style,
// }: MnpCardProps) => {
//   return (
//     <View style={[styles.card, style]}>
//       {children}
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   card: {
//     backgroundColor: '#FFFFFF',
//     borderRadius: 20,
//     padding: 18,
//     marginBottom: 14,
//     borderWidth: 1,
//     borderColor: '#E2E8F0',
//     elevation: 1,
//   },
// });


import React, {ReactNode} from 'react';
import {
  View,
  StyleSheet,
  ViewStyle,
  StyleProp,
} from 'react-native';
import {colors, spacing, radius} from '../theme';

type MnpCardProps = {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

export function MnpCard({children, style}: MnpCardProps) {
  return (
    <View style={[styles.card, style]}>
      {children}
    </View>
  );
}

// const styles = StyleSheet.create({
//   card: {
//     backgroundColor: colors.surface,
//     borderRadius: 17,
//     padding: spacing.lg,
//     marginBottom: spacing.md,
//     borderWidth: 1,
//     borderColor: colors.border,
//     elevation: 1,
//   },
// });
const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 17,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E8EDF5',
  },
});
