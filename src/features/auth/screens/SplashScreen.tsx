
import React, { useEffect, useRef } from 'react';
import {
  View,
  Image,
  StyleSheet,
  Animated,
  StatusBar,
  Easing,
} from 'react-native';

import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '@app/navigation/types';
import { colors } from '@shared/theme';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

export const SplashScreen: React.FC<Props> = ({ navigation }) => {
  // Background fade animation
  const fadeAnim = useRef(new Animated.Value(0)).current;

  // Background zoom animation
  const scaleAnim = useRef(new Animated.Value(1.08)).current;

  // Loading spinner rotation
  const rotateAnim = useRef(new Animated.Value(0)).current;

  // Loading indicator fade
  const loadingFade = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 1. Background fade + zoom animation
    const backgroundAnimation = Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1200,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),

      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 2500,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),

    //   Animated.timing(loadingFade, {
    //     toValue: 1,
    //     duration: 1000,
    //     delay: 800,
    //     useNativeDriver: true,
    //   }),
    ]);

    backgroundAnimation.start();

    // 2. Continuous loading spinner
    const spinnerAnimation = Animated.loop(
      Animated.timing(rotateAnim, {
        toValue: 1,
        duration: 1200,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );

    spinnerAnimation.start();

    // 3. Navigate to Login after 5 seconds
    const timer = setTimeout(() => {
      navigation.replace('Welcome');
    }, 3500);

    return () => {
      clearTimeout(timer);
      backgroundAnimation.stop();
      spinnerAnimation.stop();
    };
  }, [
    fadeAnim,
    
    scaleAnim,
    rotateAnim,
    loadingFade,
    navigation,
  ]);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />

      {/* Full screen background image */}
      <Animated.Image
        source={require('../../../assets/img/MalegaonSplashScreen.png')}
        style={[
          styles.backgroundImage,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
        resizeMode="cover"
      />

      {/* Loading indicator */}
      <Animated.View
        style={[
          styles.loadingContainer,
          {
            opacity: loadingFade,
          },
        ]}>
        <Animated.View
          style={[
            styles.spinner,
            {
              transform: [{ rotate: spin }],
            },
          ]}
        />

        <View style={styles.loadingDot} />
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.creamBackground,
    overflow: 'hidden',
  },

  backgroundImage: {
    position:'absolute',
    width: '100%',
    height: '100%',
  },

  loadingContainer: {
    position: 'absolute',
    bottom: 38,
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },

  spinner: {
    width: 34,
    height: 34,
    borderRadius: 17,
    borderWidth: 3,
    borderColor: colors.maroonOverlay,
    borderTopColor: colors.maroon,
    borderRightColor: colors.gold,
  },

  loadingDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: colors.gold,
    marginTop: 8,
  },
});
