import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet, Image } from 'react-native';

export interface LanguageOption {
  code: string;
  label: string;
  flag: any; // imported image
}

interface Props {
  english: string;
  translated: string;
  loading: boolean;
  selectedLanguage: LanguageOption;
  languages: LanguageOption[];
  onChangeLanguage: (lang: LanguageOption) => void;
  onScanAgain: () => void;
}

export default function TranslationCard({
  english,
  translated,
  loading,
  selectedLanguage,
  languages,
  onChangeLanguage,
  onScanAgain,
}: Props) {
  const [open, setOpen] = useState(false);

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Translation</Text>

      {/* Language Picker */}
      <View style={styles.languageRow}>
        <TouchableOpacity
          style={styles.languageButton}
          onPress={() => setOpen(!open)}
        >
          <View style={styles.languageButtonContent}>
            <Image source={selectedLanguage.flag} style={styles.flagImage} />
            <Text style={styles.languageText}>{selectedLanguage.label}</Text>
          </View>
        </TouchableOpacity>

        {open && (
          <View style={styles.languageMenu}>
            {languages
              .filter(lang => lang.code !== 'EN') // prevent English from being selected
              .map(lang => (
                <TouchableOpacity
                  key={lang.code}
                  style={styles.languageOption}
                  onPress={() => {
                    setOpen(false);
                    onChangeLanguage(lang);
                  }}
                >
                  <View style={styles.languageButtonContent}>
                    <Image source={lang.flag} style={styles.flagImage} />
                    <Text style={styles.languageOptionText}>{lang.label}</Text>
                  </View>
                </TouchableOpacity>
              ))}
          </View>
        )}
      </View>

      {/* English */}
      <View style={styles.translationBox}>
        <Text style={styles.englishLabel}>English</Text>
        <Text style={styles.englishText}>{english}</Text>
      </View>

      <View style={styles.divider} />

      {/* Translated */}
      <View style={styles.translationBox}>
        <Text style={styles.translatedLabel}>{selectedLanguage.label}</Text>

        {loading ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <Text style={styles.translatedText}>{translated}</Text>
        )}
      </View>

      <TouchableOpacity style={styles.scanAgainButton} onPress={onScanAgain}>
        <Text style={styles.scanAgainText}>Scan Again</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: '#2a2a2a',
    borderRadius: 20,
    padding: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 10,
  },
  languageRow: {
    alignItems: 'center',
    marginBottom: 20,
    zIndex: 10,
  },
  languageButton: {
    backgroundColor: '#111',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  languageButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  flagImage: {
    width: 24,
    height: 24,
    marginRight: 8,
    resizeMode: 'contain',
  },
  languageText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  languageMenu: {
    marginTop: 10,
    backgroundColor: '#1f1f1f',
    borderRadius: 12,
    overflow: 'hidden',
    width: '100%',
  },
  languageOption: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  languageOptionText: {
    color: '#fff',
    fontSize: 14,
  },
  translationBox: {
    marginVertical: 15,
  },
  englishLabel: {
    fontSize: 14,
    color: '#aaa',
    marginBottom: 5,
  },
  englishText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  translatedLabel: {
    fontSize: 14,
    color: '#aaa',
    marginBottom: 5,
  },
  translatedText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    textTransform: 'none',
  },
  divider: {
    height: 1,
    backgroundColor: '#444',
    marginVertical: 20,
  },
  scanAgainButton: {
    marginTop: 30,
    backgroundColor: '#4CAF50',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  scanAgainText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});