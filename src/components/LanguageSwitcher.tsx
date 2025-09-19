// src/components/LanguageSwitcher.tsx

import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';

export default function LanguageSwitcher() {
  const { i18n, t } = useTranslation();
  const { colors } = useTheme();

  const changeLanguage = (lang: 'pt' | 'en') => {
    i18n.changeLanguage(lang);
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.text }]}>{t('common.language')}:</Text>
      <View style={styles.buttonsContainer}>
        <TouchableOpacity
          style={[
            styles.button,
            { backgroundColor: colors.inputBackground },
            i18n.language === 'pt' && { backgroundColor: colors.button },
          ]}
          onPress={() => changeLanguage('pt')}
        >
          <Text style={[
            styles.buttonText,
            { color: colors.text },
            i18n.language === 'pt' && { color: colors.buttonText },
          ]}>
            PT
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.button,
            { backgroundColor: colors.inputBackground },
            i18n.language === 'en' && { backgroundColor: colors.button },
          ]}
          onPress={() => changeLanguage('en')}
        >
          <Text style={[
            styles.buttonText,
            { color: colors.text },
            i18n.language === 'en' && { color: colors.buttonText },
          ]}>
            EN
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 20,
    alignItems: 'center',
  },
  label: {
    fontSize: 16,
    marginBottom: 10,
  },
  buttonsContainer: {
    flexDirection: 'row',
  },
  button: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    marginHorizontal: 5,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
});