import React, { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import AsyncStorage from '@react-native-async-storage/async-storage';
import TranslationCard from '@/components/TranslationCard';
import { Languages } from '@/constants/AnotherLanguages';

const commonTranslations: { [key: string]: string } = {
  pen: 'długopis',
  pencil: 'ołówek',
  book: 'książka',
  cup: 'kubek',
  mug: 'kubek',
  phone: 'telefon',
  remote: 'pilot',
  'remote control': 'pilot',
  computer: 'komputer',
  laptop: 'laptop',
  mouse: 'mysz',
  keyboard: 'klawiatura',
  bottle: 'butelka',
  glass: 'szklanka',
  watch: 'zegarek',
  camera: 'aparat',
};

const IMAGGA_API_KEY = process.env.EXPO_PUBLIC_IMAGGA_API_KEY || '';
const IMAGGA_API_SECRET = process.env.EXPO_PUBLIC_IMAGGA_API_SECRET || '';

interface Detection {
  name: string;
  confidence: number;
}

export default function ObjectScanner() {
  const [permission, requestPermission] = useCameraPermissions();
  const [detectedObjects, setDetectedObjects] = useState<Detection[]>([]);
  const [selectedObject, setSelectedObject] = useState<string | null>(null);
  const [translation, setTranslation] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);

  // DEFAULT TARGET LANGUAGE: POLISH
  const [targetLanguage, setTargetLanguage] = useState(Languages.find(l => l.code === 'PL'));

  const cameraRef = useRef<CameraView>(null);

  const normalizeLabel = (label: string) => {
    let cleaned = label
      .toLowerCase()
      .replace(/[0-9%]/g, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (cleaned === 'remote control') cleaned = 'remote';
    return cleaned;
  };

  if (!permission) return <View style={styles.container}><Text>Loading...</Text></View>;

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.message}>We need camera permission</Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const analyzeImage = async (uri: string) => {
    setIsScanning(true);
    try {
      const formData = new FormData();
      formData.append('image', { uri, type: 'image/jpeg', name: 'photo.jpg' } as any);
      const authHeader = 'Basic ' + btoa(`${IMAGGA_API_KEY}:${IMAGGA_API_SECRET}`);

      const response = await fetch('https://api.imagga.com/v2/tags', {
        method: 'POST',
        headers: { Authorization: authHeader },
        body: formData,
      });

      const result = await response.json();
      if (result.result?.tags?.length) {
        const top: Detection[] = result.result.tags.slice(0, 5).map((t: any) => ({
          name: normalizeLabel(t.tag.en),
          confidence: t.confidence,
        }));
        setDetectedObjects(top);
      } else {
        Alert.alert('Error', 'Could not detect object.');
      }
    } catch {
      Alert.alert('Error', 'Failed to analyze image');
    } finally {
      setIsScanning(false);
    }
  };

  const takePicture = async () => {
    if (!cameraRef.current) return;
    const photo = await cameraRef.current.takePictureAsync();
    if (photo) analyzeImage(photo.uri);
  };

  const selectObject = async (objectName: string) => {
    const clean = normalizeLabel(objectName);

    setSelectedObject(clean);
    setIsTranslating(true);

    // Automatic translation to Polish
    const t = await getTranslation(clean, targetLanguage!.code);
    setTranslation(t);
    setIsTranslating(false);

    await saveToHistory(clean, t, targetLanguage!.code);
  };

  const resetDetection = () => {
    setDetectedObjects([]);
    setSelectedObject(null);
    setTranslation('');
  };

  const saveToHistory = async (english: string, translated: string, lang: string) => {
    const historyData = await AsyncStorage.getItem('@translation_history');
    const history = historyData ? JSON.parse(historyData) : [];

    const newItem = {
      id: Date.now().toString(),
      english,
      translated,
      lang,
      timestamp: Date.now(),
    };

    const updated = [newItem, ...history].slice(0, 100);
    await AsyncStorage.setItem('@translation_history', JSON.stringify(updated));
  };

  const getTranslation = async (englishWord: string, target: string): Promise<string> => {
    const word = normalizeLabel(englishWord);

    if (target === 'PL' && commonTranslations[word]) return commonTranslations[word];

    try {
      const response = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(word)}&langpair=en|${target.toLowerCase()}`
      );
      const result = await response.json();
      if (result.responseData?.translatedText) return result.responseData.translatedText.trim();
    } catch {}

    return 'translation error';
  };

  return (
    <View style={styles.container}>
      {detectedObjects.length === 0 ? (
        <>
          <CameraView style={styles.camera} ref={cameraRef} facing="back">
            <View style={styles.overlay}>
              <View style={styles.scanFrame} />
              <Text style={styles.instruction}>Point camera at an object</Text>
            </View>
          </CameraView>

          <View style={styles.controls}>
            <TouchableOpacity
              style={[styles.captureButton, isScanning && styles.captureButtonDisabled]}
              onPress={takePicture}
              disabled={isScanning}
            >
              {isScanning ? <ActivityIndicator color="#fff" /> : <View style={styles.captureButtonInner} />}
            </TouchableOpacity>
          </View>
        </>
      ) : selectedObject ? (
        <View style={styles.resultContainer}>
          <TranslationCard
            english={selectedObject}
            translated={translation}
            loading={isTranslating}
            selectedLanguage={targetLanguage!}
            // EXCLUDE English from picker
            languages={Languages.filter(l => l.code !== 'EN')}
            onChangeLanguage={async lang => {
              setTargetLanguage(lang);
              setIsTranslating(true);
              const t = await getTranslation(selectedObject!, lang.code);
              setTranslation(t);
              setIsTranslating(false);
            }}
            onScanAgain={resetDetection}
          />
        </View>
      ) : (
        <View style={styles.selectionContainer}>
          <Text style={styles.selectionTitle}>Select the correct object:</Text>
          <ScrollView>
            {detectedObjects.map((d, i) => (
              <TouchableOpacity key={i} style={styles.optionButton} onPress={() => selectObject(d.name)}>
                <View style={styles.optionContent}>
                  <Text style={styles.optionText}>{d.name}</Text>
                  <Text style={styles.confidenceText}>{d.confidence.toFixed(0)}%</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <TouchableOpacity style={styles.retryButton} onPress={resetDetection}>
            <Text style={styles.retryText}>↻ Try Again</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  permissionContainer: {
    flex: 1,
    justifyContent: 'center',  // centers vertically
    alignItems: 'center',      // centers horizontally
    backgroundColor: '#000',   // same background as your app
    padding: 20,
  },
  camera: {
    flex: 1,
  },
  overlay: {
    flex: 1,
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
  },
  scanFrame: {
    width: 250,
    height: 250,
    borderWidth: 3,
    borderColor: '#00ff00',
    borderRadius: 20,
    backgroundColor: 'transparent',
  },
  instruction: {
    color: '#fff',
    fontSize: 18,
    marginTop: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 10,
    borderRadius: 10,
  },
  controls: {
    position: 'absolute',
    bottom: 40,
    width: '100%',
    alignItems: 'center',
  },
  captureButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 5,
    borderColor: '#fff',
  },
  captureButtonDisabled: {
    opacity: 0.5,
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff',
  },
  scanningText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 10,
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 8,
    borderRadius: 8,
  },
  selectionContainer: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    padding: 20,
  },
  selectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
    marginTop: 40,
    textAlign: 'center',
  },
  optionsList: {
    flex: 1,
  },
  optionButton: {
    backgroundColor: '#2a2a2a',
    borderRadius: 12,
    marginBottom: 12,
    padding: 20,
    borderWidth: 2,
    borderColor: '#444',
  },
  optionContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  optionText: {
    fontSize: 20,
    color: '#fff',
    fontWeight: '600',
  },
  confidenceText: {
    fontSize: 16,
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  retryButton: {
    backgroundColor: '#444',
    padding: 15,
    borderRadius: 10,
    marginTop: 10,
    alignItems: 'center',
  },
  retryText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  resultContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#1a1a1a',
  },
  message: {
    fontSize: 18,
    color: '#fff',
    textAlign: 'center',
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#4CAF50',
    padding: 15,
    borderRadius: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});