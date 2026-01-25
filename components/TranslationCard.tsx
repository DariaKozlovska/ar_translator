// components/TranslationCard.tsx
import React from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';

interface Props {
  english: string;
  polish: string;
  loading: boolean;
  onScanAgain: () => void;
}

export default function TranslationCard({
  english,
  polish,
  loading,
  onScanAgain,
}: Props) {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>Translation</Text>

      <View style={styles.translationBox}>
        <Text style={styles.englishLabel}>🇬🇧 English:</Text>
        <Text style={styles.englishText}>
          {english.charAt(0).toUpperCase() + english.slice(1)}
        </Text>
      </View>

      <View style={styles.divider} />

      <View style={styles.translationBox}>
        <Text style={styles.polishLabel}>🇵🇱 Polski:</Text>
        {loading ? (
          <ActivityIndicator color="#2196F3" size="small" />
        ) : (
          <Text style={styles.polishText}>{polish}</Text>
        )}
      </View>

      <TouchableOpacity style={styles.scanAgainButton} onPress={onScanAgain}>
        <Text style={styles.scanAgainText}>🔄 Scan Again</Text>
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
    marginBottom: 30,
  },
  translationBox: {
    marginVertical: 15,
  },
  englishLabel: {
    fontSize: 14,
    color: '#999',
    marginBottom: 5,
  },
  englishText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  polishLabel: {
    fontSize: 14,
    color: '#999',
    marginBottom: 5,
  },
  polishText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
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