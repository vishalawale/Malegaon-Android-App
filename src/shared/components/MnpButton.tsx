
// import React from 'react';
// import {
//   TouchableOpacity,
//   Text,
//   StyleSheet,
//   ActivityIndicator,
// } from 'react-native';
// import {colors, spacing, radius} from '../theme';

// type Props = {
//   title: string;
//   onPress: () => void;
//   variant?: 'primary' | 'outline';
//   loading?: boolean;
//   disabled?: boolean;
// };

// export function MnpButton({
//   title,
//   onPress,
//   variant = 'primary',
//   loading = false,
//   disabled = false,
// }: Props) {
//   const isPrimary = variant === 'primary';

//   return (
//     <TouchableOpacity
//       style={[
//         styles.button,
//         isPrimary
//           ? styles.primaryButton
//           : styles.outlineButton,
//         disabled && styles.disabled,
//       ]}
//       onPress={onPress}
//       disabled={disabled || loading}
//       activeOpacity={0.8}>
//       {loading ? (
//         <ActivityIndicator
//           color={isPrimary ? colors.white : colors.primary}
//         />
//       ) : (
//         <Text
//           style={[
//             styles.buttonText,
//             isPrimary
//               ? styles.primaryText
//               : styles.outlineText,
//           ]}>
//           {title}
//         </Text>
//       )}
//     </TouchableOpacity>
//   );
// }

// const styles = StyleSheet.create({
//   button: {
//     minHeight: 50,
//     borderRadius: radius.md,
//     alignItems: 'center',
//     justifyContent: 'center',
//     paddingHorizontal: spacing.lg,
//   },

//   primaryButton: {
//     backgroundColor: colors.primary,
//   },

//   outlineButton: {
//     backgroundColor: colors.surface,
//     borderWidth: 1,
//     borderColor: colors.primary,
//   },

//   buttonText: {
//     fontSize: 16,
//     fontWeight: '600',
//   },

//   primaryText: {
//     color: colors.white,
//   },

//   outlineText: {
//     color: colors.primary,
//   },

//   disabled: {
//     opacity: 0.5,
//   },
// });


import React, {ReactNode} from 'react';
import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  View,
} from 'react-native';
import {colors, spacing, radius} from '../theme';

type Props = {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline';
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
};

export function MnpButton({
  title,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  icon,
}: Props) {
  const isPrimary = variant === 'primary';

  return (
    <TouchableOpacity
      style={[
        styles.button,
        isPrimary ? styles.primaryButton : styles.outlineButton,
        disabled && styles.disabled,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.8}>

      {loading ? (
        <ActivityIndicator
          color={isPrimary ? colors.white : colors.primary}
        />
      ) : (
        <View style={styles.content}>
          {icon}
          <Text
            style={[
              styles.buttonText,
              isPrimary ? styles.primaryText : styles.outlineText,
            ]}>
            {title}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  primaryButton: {
    backgroundColor: colors.primary,
  },
  outlineButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '800',
  },
  primaryText: {
    color: colors.white,
  },
  outlineText: {
    color: colors.primary,
  },
  disabled: {
    opacity: 0.5,
  },
});
