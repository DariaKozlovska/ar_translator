import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Image } from 'react-native';
import EnglishFlag from '@/assets/images/english.png';

const commonTranslations: { [key: string]: string } = {
  pen: 'długopis',
  pencil: 'ołówek',
  book: 'książka',
  cup: 'kubek',
  mug: 'kubek',
  phone: 'telefon',
  remote: 'pilot',
  computer: 'komputer',
  laptop: 'laptop',
  mouse: 'mysz',
  keyboard: 'klawiatura',
  bottle: 'butelka',
  glass: 'szklanka',
  watch: 'zegarek',
  camera: 'aparat',
};

interface Language {
  code: string;
  label: string;
  flag: any; // image import
}

interface Props {
  english: string;
  selectedLanguage: Language;
  timestamp: number;
  onDelete: () => void;
  formatDate: (timestamp: number) => string;
}

export default function HistoryCard({
  english,
  selectedLanguage,
  timestamp,
  onDelete,
  formatDate,
}: Props) {
  const [translated, setTranslated] = useState<string>('');
  const [isTranslating, setIsTranslating] = useState(false);

  const getTranslation = async (word: string, target: string) => {
    const key = word.toLowerCase();
    if (target === 'PL' && commonTranslations[key]) return commonTranslations[key];

    try {
      const response = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(word)}&langpair=en|${target.toLowerCase()}`
      );
      const data = await response.json();
      if (data.responseData?.translatedText) return data.responseData.translatedText.trim();
    } catch {}
    return 'Translation error';
  };

  useEffect(() => {
    let isMounted = true;
    (async () => {
      setIsTranslating(true);
      const t = await getTranslation(english, selectedLanguage.code);
      if (isMounted) {
        setTranslated(t);
        setIsTranslating(false);
      }
    })();
    return () => {
      isMounted = false;
    };
  }, [english, selectedLanguage]);

  return (
    <View style={styles.historyItem}>
      <TouchableOpacity onPress={onDelete} style={styles.closeButton}>
        <Text style={styles.closeText}>✕</Text>
      </TouchableOpacity>

      <View style={styles.translationContent}>
        {/* English */}
        <View style={styles.languageRow}>
          <Image source={EnglishFlag} style={styles.flagImage} />
          <Text style={styles.text}>{english}</Text>
        </View>

        {/* Translated */}
        <View style={styles.languageRow}>
          <Image source={selectedLanguage.flag} style={styles.flagImage} />
          {isTranslating ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <Text style={styles.text}>{translated}</Text>
          )}
        </View>
      </View>

      <Text style={styles.timestamp}>{formatDate(timestamp)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  historyItem: {
    backgroundColor: '#2a2a2a',
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#444',
    position: 'relative',
  },
  closeButton: { position: 'absolute', top: 14, right: 14, zIndex: 10 },
  closeText: { fontSize: 18, color: '#fff', opacity: 0.7 },
  translationContent: { marginBottom: 12 },
  languageRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 6 },
  flagImage: { width: 24, height: 24, marginRight: 10, resizeMode: 'contain' },
  text: { fontSize: 22, fontWeight: '600', color: '#fff', flex: 1 },
  timestamp: { fontSize: 12, color: '#aaa', marginTop: 6, textAlign: 'right' },
});