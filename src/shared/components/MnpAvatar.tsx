// Displays user/citizen profile photo or initials when the photo is unavailable.
import React, {useEffect, useState} from 'react';
import {Image, StyleProp, StyleSheet, Text, View, ViewStyle} from 'react-native';
import {UserRound} from 'lucide-react-native';
import {colors, radius, typography} from '../theme';

type Props = {
  uri?: string | null;
  initials?: string;
  size?: number;
  style?: StyleProp<ViewStyle>;
};

export function MnpAvatar({
  uri,
  initials,
  size = 56,
  style,
}: Props) {
  const [hasLoadError, setHasLoadError] = useState(false);

  useEffect(() => {
    setHasLoadError(false);
  }, [uri]);

  return (
    <View
      accessibilityLabel={initials ? `Avatar ${initials}` : 'User avatar'}
      style={[
        styles.avatar,
        {width: size, height: size, borderRadius: size / 2},
        style,
      ]}>
      {uri && !hasLoadError ? (
        <Image
          source={{uri}}
          style={styles.image}
          resizeMode="cover"
          onError={() => setHasLoadError(true)}
        />
      ) : initials ? (
        <Text style={styles.initials}>{initials}</Text>
      ) : (
        <UserRound size={size * 0.48} color={colors.primary} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  avatar: {
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySurface,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  initials: {
    color: colors.primary,
    fontSize: typography.fontSize.md,
    fontWeight: typography.fontWeight.bold,
  },
});
