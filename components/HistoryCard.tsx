import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface Props {
  english: string;
  polish: string;
  timestamp: number;
  onDelete: () => void;
  formatDate: (timestamp: number) => string;
}

export default function HistoryCard({
  english,
  polish,
  timestamp,
  onDelete,
  formatDate,
}: Props) {
  return (
    <View style={styles.historyItem}>
      {/* Delete button */}
      <TouchableOpacity onPress={onDelete} style={styles.closeButton}>
        <Text style={styles.closeText}>✕</Text>
      </TouchableOpacity>

      <View style={styles.translationContent}>
        <View style={styles.languageRow}>
          <Text style={styles.flagEmoji}>🇬🇧</Text>
          <Text style={styles.text}>{english}</Text>
        </View>

        <View style={styles.languageRow}>
          <Text style={styles.flagEmoji}>🇵🇱</Text>
          <Text style={styles.text}>{polish}</Text>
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
    paddingVertical: 10,
    paddingHorizontal: 20,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#444',
    position: 'relative',
  },

  closeButton: {
    position: 'absolute',
    top: 20,
    right: 20,
    zIndex: 10,
  },

  closeText: {
    fontSize: 18,
    color: '#fff',
    opacity: 0.7,
  },

  translationContent: {
    marginBottom: 15,
  },

  languageRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },

  flagEmoji: {
    fontSize: 22,
    marginRight: 10,
  },

  text: {
    fontSize: 22,
    fontWeight: '600',
    color: '#fff',
    flex: 1,
  },

  timestamp: {
    fontSize: 12,
    color: '#aaa',
    marginTop: 6,
    textAlign: 'right',
  },
});