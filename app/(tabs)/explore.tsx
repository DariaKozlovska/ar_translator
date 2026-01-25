import React, { useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, Alert, Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useFocusEffect } from '@react-navigation/native';
import HistoryCard from '@/components/HistoryCard';

// Import your flag images
import PolishFlag from '@/assets/images/polish.png';
import SpanishFlag from '@/assets/images/spanish.png';
import GermanFlag from '@/assets/images/german.png';
import FrenchFlag from '@/assets/images/french.png';
import EnglishFlag from '@/assets/images/english.png';
import ItalianFlag from '@/assets/images/italian.png';

// Update Languages array to use images
export const Languages = [
  { code: 'PL', label: 'Polish', flag: PolishFlag },
  { code: 'ES', label: 'Spanish', flag: SpanishFlag },
  { code: 'DE', label: 'German', flag: GermanFlag },
  { code: 'FR', label: 'French', flag: FrenchFlag },
  { code: 'IT', label: 'Italian', flag: ItalianFlag },
];

interface HistoryItem {
  id: string;
  english: string;
  polish: string;
  timestamp: number;
}

export default function HistoryScreen() {
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [targetLanguage, setTargetLanguage] = useState(Languages[0]);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [])
  );

  const loadHistory = async () => {
    try {
      const historyData = await AsyncStorage.getItem('@translation_history');
      if (historyData) {
        setHistory(JSON.parse(historyData));
      }
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = () => {
    Alert.alert('Clear History', 'Are you sure you want to delete all translation history?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: async () => {
          await AsyncStorage.removeItem('@translation_history');
          setHistory([]);
        },
      },
    ]);
  };

  const deleteItem = (id: string) => {
    Alert.alert('Delete Item', 'Remove this translation from history?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const newHistory = history.filter(item => item.id !== id);
          setHistory(newHistory);
          await AsyncStorage.setItem('@translation_history', JSON.stringify(newHistory));
        },
      },
    ]);
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleString();
  };

  const renderItem = ({ item }: { item: HistoryItem }) => (
    <HistoryCard
      english={item.english}
      selectedLanguage={targetLanguage} // pass language with flag image
      timestamp={item.timestamp}
      formatDate={formatDate}
      onDelete={() => deleteItem(item.id)}
    />
  );

  if (loading) {
    return (
      <ThemedView style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </ThemedView>
    );
  }

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <ThemedText type="title" style={styles.title}>
          Translation History
        </ThemedText>

        {history.length > 0 && (
          <TouchableOpacity onPress={clearHistory} style={styles.clearButton}>
            <Text style={styles.clearButtonText}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Language selector */}
      <View style={styles.langRow}>
        {Languages.map(lang => (
          <TouchableOpacity
            key={lang.code}
            style={[
              styles.langBtn,
              targetLanguage.code === lang.code && styles.langBtnActive,
            ]}
            onPress={() => setTargetLanguage(lang)}
          >
            <Image source={lang.flag} style={styles.flagImage} />
          </TouchableOpacity>
        ))}
      </View>

      {history.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No translations yet</Text>
        </View>
      ) : (
        <FlatList
          data={history}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: 20,
      paddingTop: 60,
      backgroundColor: '#2a2a2a',
    },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
  },
  clearButton: {
    marginTop: 10,
    backgroundColor: '#ff4444',
    padding: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  clearButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  langRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: '#1a1a1a',
  },
  langBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#333',
    borderRadius: 8,
    marginRight: 8,
    marginTop: 6,
  },
  langBtnActive: {
    backgroundColor: '#4CAF50',
  },
  flagImage: { 
    width: 24, 
    height: 24, 
    resizeMode: 'contain' 
  },
  listContent: {
    padding: 20,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyEmoji: {
    fontSize: 80,
  },
  emptyText: {
    fontSize: 22,
    color: '#fff',
    marginTop: 10,
  },
  loadingText: {
    fontSize: 18,
    color: '#fff',
    marginTop: 100,
    textAlign: 'center',
  },
});