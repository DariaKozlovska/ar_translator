import React, { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as FileSystem from 'expo-file-system/legacy';

// Small dictionary for common objects with natural Polish words
const commonTranslations: { [key: string]: string } = {
  'pen': 'długopis',
  'pencil': 'ołówek',
  'book': 'książka',
  'cup': 'kubek',
  'mug': 'kubek',
  'phone': 'telefon',
  'remote control': 'pilot',
  'remote': 'pilot',
  'computer': 'komputer',
  'laptop': 'laptop',
  'mouse': 'mysz',
  'keyboard': 'klawiatura',
  'bottle': 'butelka',
  'glass': 'szklanka',
  'watch': 'zegarek',
  'camera': 'aparat',
};

// Load API credentials from environment variables
const IMAGGA_API_KEY = process.env.EXPO_PUBLIC_IMAGGA_API_KEY || '';
const IMAGGA_API_SECRET = process.env.EXPO_PUBLIC_IMAGGA_API_SECRET || '';
const DEEPL_API_KEY = process.env.EXPO_PUBLIC_DEEPL_API_KEY || '';

interface Detection {
  name: string;
  confidence: number;
}

export default function ObjectScanner() {
  const [permission, requestPermission] = useCameraPermissions();
  const [detectedObjects, setDetectedObjects] = useState<Detection[]>([]);
  const [selectedObject, setSelectedObject] = useState<string | null>(null);
  const [polishTranslation, setPolishTranslation] = useState<string>('');
  const [isScanning, setIsScanning] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const cameraRef = useRef<CameraView>(null);

  if (!permission) {
    return <View style={styles.container}><Text>Loading...</Text></View>;
  }

  if (!permission.granted) {
    return (
      <View style={styles.container}>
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
      if (!IMAGGA_API_KEY || !IMAGGA_API_SECRET) {
        Alert.alert('Error', 'Imagga API credentials not set. Please check your .env file');
        setIsScanning(false);
        return;
      }

      const formData = new FormData();
      formData.append('image', {
        uri: uri,
        type: 'image/jpeg',
        name: 'photo.jpg',
      } as any);

      const authHeader = 'Basic ' + btoa(`${IMAGGA_API_KEY}:${IMAGGA_API_SECRET}`);

      const response = await fetch('https://api.imagga.com/v2/tags', {
        method: 'POST',
        headers: {
          'Authorization': authHeader,
        },
        body: formData,
      });

      const result = await response.json();

      console.log('Imagga Response:', JSON.stringify(result, null, 2));

      if (result.result && result.result.tags && result.result.tags.length > 0) {
        const tags = result.result.tags;
        
        // Get top 5 detections
        const topDetections: Detection[] = tags.slice(0, 5).map((t: any) => ({
          name: t.tag.en.toLowerCase(),
          confidence: t.confidence,
        }));
        
        console.log('Top detections:', topDetections.map(d => `${d.name} (${d.confidence.toFixed(1)}%)`));
        
        setDetectedObjects(topDetections);
      } else if (result.status && result.status.type === 'error') {
        Alert.alert('API Error', result.status.text || 'Failed to analyze image');
        console.error('API Error:', result);
      } else {
        Alert.alert('Error', 'Could not detect object. Try again!');
        console.error('API Response:', result);
      }
    } catch (error) {
      console.error('Error analyzing image:', error);
      Alert.alert('Error', 'Failed to analyze image. Check your internet connection!');
    } finally {
      setIsScanning(false);
    }
  };

  const takePicture = async () => {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync();
      if (photo) {
        await analyzeImage(photo.uri);
      }
    }
  };

  const selectObject = async (objectName: string) => {
    setSelectedObject(objectName);
    setIsTranslating(true);
    const translation = await getPolishTranslation(objectName);
    setPolishTranslation(translation);
    setIsTranslating(false);
  };

  const resetDetection = () => {
    setDetectedObjects([]);
    setSelectedObject(null);
    setPolishTranslation('');
  };

  const getPolishTranslation = async (englishWord: string): Promise<string> => {
    const word = englishWord.toLowerCase().trim();
    
    if (commonTranslations[word]) {
      console.log('Using dictionary translation:', commonTranslations[word]);
      return commonTranslations[word];
    }
    
    if (DEEPL_API_KEY) {
      try {
        console.log('Translating word with DeepL:', englishWord);
        
        const response = await fetch('https://api-free.deepl.com/v2/translate', {
          method: 'POST',
          headers: {
            'Authorization': `DeepL-Auth-Key ${DEEPL_API_KEY}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: `text=${encodeURIComponent(englishWord)}&target_lang=PL&source_lang=EN`,
        });

        const result = await response.json();
        
        if (result.translations && result.translations.length > 0) {
          const translation = result.translations[0].text;
          console.log('DeepL translation successful:', translation);
          return translation;
        }
      } catch (error) {
        console.error('DeepL translation error:', error);
      }
    }
    
    try {
      console.log('Using fallback translation (MyMemory):', englishWord);
      
      const response = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(englishWord)}&langpair=en|pl`
      );

      const result = await response.json();
      
      if (result.responseData && result.responseData.translatedText) {
        let translation = decodeURIComponent(result.responseData.translatedText);
        translation = translation.trim();
        console.log('Fallback translation successful:', translation);
        return translation;
      }
    } catch (error) {
      console.error('Fallback translation error:', error);
    }
    
    return 'Błąd tłumaczenia';
  };

  return (
    <View style={styles.container}>
      {detectedObjects.length === 0 ? (
        <>
          <CameraView 
            style={styles.camera} 
            ref={cameraRef}
            facing="back"
          >
            <View style={styles.overlay}>
              <View style={styles.scanFrame} />
              <Text style={styles.instruction}>
                Point camera at an object
              </Text>
            </View>
          </CameraView>
          
          <View style={styles.controls}>
            <TouchableOpacity 
              style={[styles.captureButton, isScanning && styles.captureButtonDisabled]} 
              onPress={takePicture}
              disabled={isScanning}
            >
              {isScanning ? (
                <ActivityIndicator color="#fff" size="large" />
              ) : (
                <View style={styles.captureButtonInner} />
              )}
            </TouchableOpacity>
            {isScanning && (
              <Text style={styles.scanningText}>Analyzing...</Text>
            )}
          </View>
        </>
      ) : selectedObject ? (
        <View style={styles.resultContainer}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>✓ Translation</Text>
            
            <View style={styles.translationBox}>
              <Text style={styles.englishLabel}>🇬🇧 English:</Text>
              <Text style={styles.englishText}>
                {selectedObject.charAt(0).toUpperCase() + selectedObject.slice(1)}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.translationBox}>
              <Text style={styles.polishLabel}>🇵🇱 Polski:</Text>
              {isTranslating ? (
                <ActivityIndicator color="#2196F3" size="small" />
              ) : (
                <Text style={styles.polishText}>
                  {polishTranslation || 'Tłumaczenie niedostępne'}
                </Text>
              )}
            </View>

            <TouchableOpacity style={styles.scanAgainButton} onPress={resetDetection}>
              <Text style={styles.scanAgainText}>🔄 Scan Again</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.selectionContainer}>
          <Text style={styles.selectionTitle}>Select the correct object:</Text>
          <ScrollView style={styles.optionsList}>
            {detectedObjects.map((detection, index) => (
              <TouchableOpacity
                key={index}
                style={styles.optionButton}
                onPress={() => selectObject(detection.name)}
              >
                <View style={styles.optionContent}>
                  <Text style={styles.optionText}>
                    {detection.name.charAt(0).toUpperCase() + detection.name.slice(1)}
                  </Text>
                  <Text style={styles.confidenceText}>
                    {detection.confidence.toFixed(0)}%
                  </Text>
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
    color: '#4CAF50',
  },
  polishLabel: {
    fontSize: 14,
    color: '#999',
    marginBottom: 5,
  },
  polishText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2196F3',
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