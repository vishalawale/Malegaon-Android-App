
import React, { useEffect, useRef } from 'react';
import {useTranslation} from 'react-i18next';
import {
  Animated,
  Easing,
  StyleSheet,
  StatusBar,
  View,
  Pressable,
  Text,
} from 'react-native';
import { NativeStackScreenProps } from
  '@react-navigation/native-stack';

import { RootStackParamList } from
  '@app/navigation/types';

import { ScreenContainer, MnpButton } from
  '@shared/components'

import { colors } from '@shared/theme';

type Props = NativeStackScreenProps<
  RootStackParamList,
  'Welcome'
>;

export const WelcomeScreen: React.FC<Props> = ({
  navigation,
}) => {
  const {t} = useTranslation();
  const fadeAnim = useRef(
    new Animated.Value(0),
  ).current;

  const scaleAnim = useRef(
    new Animated.Value(1.05),
  ).current;

  const buttonTranslate = useRef(
    new Animated.Value(25),
  ).current;

  const buttonFade = useRef(
    new Animated.Value(0),
  ).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      }),

      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 2200,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),

      Animated.timing(buttonFade, {
        toValue: 1,
        duration: 800,
        delay: 500,
        useNativeDriver: true,
    }),

      Animated.timing(buttonTranslate, {
        toValue: 0,
        duration: 800,
        delay: 500,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
    }),
    ]).start();
  }, [
    fadeAnim,
    scaleAnim,
    buttonTranslate,
    buttonFade,
  ]);

  const handleGetStarted = () => {
    navigation.replace('Login');
  };

  return (
    <ScreenContainer style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <Animated.Image
        source={require(
          '../../../assets/img/welcome.jpeg'
        )}
        resizeMode="cover"
        style={[
          styles.backgroundImage,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      />

      <Animated.View
        style={[
          styles.buttonContainer,
          {
            opacity: buttonFade,
            transform: [
              { translateY: buttonTranslate },
            ],
          },
        ]}>
        {/* <MnpButton
          title={t('welcome.getStarted')}
          onPress={handleGetStarted}
        /> */}
        <Pressable
          style={styles.getStartedButton}
          onPress={handleGetStarted}>
          <Text style={styles.getStartedText}>
            {t('welcome.getStarted')}
          </Text>
        </Pressable>
      </Animated.View>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.creamBackground,
    overflow: 'hidden',
  },

  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },

  buttonContainer: {
    position: 'absolute',
    bottom: 60,
    left: 25,
    right: 25,
    },
    getStartedButton: {
  backgroundColor: '#8B0000',
  height: 58,
  borderRadius: 14,
  justifyContent: 'center',
  alignItems: 'center',
  borderWidth: 1,
  borderColor: '#D9A441',
  elevation: 4,
},

getStartedText: {
  color: '#FFF4D6',
  fontSize: 18,
  fontWeight: 'bold',
  letterSpacing: 0.5,
},
});
