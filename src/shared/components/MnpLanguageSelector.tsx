// 	Allows the user to switch between Marathi and English.
import React from 'react';
import {useTranslation} from 'react-i18next';
import {View, Text, Pressable, StyleSheet} from 'react-native';
import {colors} from '../theme';

type Props = {
  value: 'mr' | 'en';
  onChange: (value: 'mr' | 'en') => void;
};

export function MnpLanguageSelector({value, onChange}: Props) {
  const {t} = useTranslation();
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{t('profile.language')}</Text>

      <View style={styles.row}>
        {(['mr', 'en'] as const).map(language => {
          const selected = value === language;

          return (
            <Pressable
              key={language}
              onPress={() => onChange(language)}
              style={[
                styles.button,
                selected && styles.selected,
              ]}>
              <Text style={[
                styles.text,
                selected && styles.selectedText,
              ]}>
                {language === 'mr' ? t('profile.marathi') : t('profile.english')}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 15,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 7,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  selected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  text: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  selectedText: {
    color: colors.primary,
  },
});
