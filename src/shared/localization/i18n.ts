// 	Initializes language translation using i18next.
import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';

import en from './languages/en.json';
import mr from './languages/mr.json';

export type AppLanguage = 'en' | 'mr';

const LANGUAGE_KEY = 'appLanguage';

const resources = {
  en: {translation: en},
  mr: {translation: mr},
};

export const initializeI18n = async (): Promise<void> => {
  try {
    const savedLanguage = await AsyncStorage.getItem(LANGUAGE_KEY);

    const language: AppLanguage =
      savedLanguage === 'en' || savedLanguage === 'mr'
        ? savedLanguage
        : 'mr';

    if (!i18n.isInitialized) {
      await i18n.use(initReactI18next).init({
        resources,
        lng: language,
        fallbackLng: 'mr',
        interpolation: {
          escapeValue: false,
        },
      });
    } else {
      await i18n.changeLanguage(language);
    }
  } catch (error) {
    console.error('Localization initialization error:', error);

    if (!i18n.isInitialized) {
      await i18n.use(initReactI18next).init({
        resources,
        lng: 'mr',
        fallbackLng: 'mr',
        interpolation: {
          escapeValue: false,
        },
      });
    }
  }
};

export const changeAppLanguage = async (
  language: AppLanguage,
): Promise<void> => {
  await i18n.changeLanguage(language);
  await AsyncStorage.setItem(LANGUAGE_KEY, language);
};

export default i18n;
