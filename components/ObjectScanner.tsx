import React, { useState, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, ActivityIndicator } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import axios from 'axios';

// Translation dictionary - add more as needed
const translations: { [key: string]: string } = {
  'pen': 'długopis',
  'pencil': 'ołówek',
  'book': 'książka',
  'cup': 'kubek',
  'phone': 'telefon',
  'computer': 'komputer',
  'keyboard': 'klawiatura',
  'mouse': 'mysz',
  'bottle': 'butelka',
  'glass': 'szklanka',
  'table': 'stół',
  'chair': 'krzesło',
  'laptop': 'laptop',
  'monitor': 'monitor',
  'notebook': 'notatnik',
  'bag': 'torba',
  'watch': 'zegarek',
  'headphones': 'słuchawki',
  'camera': 'aparat',
  'lamp': 'lampa',
  'door': 'drzwi',
  'window': 'okno',
  'plant': 'roślina',
  'shoe': 'but',
  'sock': 'skarpeta',
  'shirt': 'koszula',
  'hat': 'kapelusz',
  'umbrella': 'parasol',
  'backpack': 'plecak',
  'wallet': 'portfel',
};

export default function ObjectScanner() {
  const [permission, requestPermission] = useCameraPermissions();
  const [detectedObject, setDetectedObject] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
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
      // We'll use Imagga API - you need to sign up for free at https://imagga.com
      // For now, let's simulate the detection for testing
      
      // SIMULATION MODE - Replace with real API call later
      const mockDetection = await simulateDetection();
      
      setDetectedObject(mockDetection);
      setIsScanning(false);
      
      // TODO: Replace simulation with real API call:
      /*
      const formData = new FormData();
      formData.append('image', {
        uri: uri,
        type: 'image/jpeg',
        name: 'photo.jpg',
      } as any);

      const response = await axios.post(
        'https://api.imagga.com/v2/tags',
        formData,
        {
          auth: {
            username: 'YOUR_API_KEY',
            password: 'YOUR_API_SECRET'
          }
        }
      );

      const tags = response.data.result.tags;
      if (tags && tags.length > 0) {
        const topTag = tags[0].tag.en.toLowerCase();
        setDetectedObject(topTag);
      }
      */
    } catch (error) {
      console.error('Error analyzing image:', error);
      setIsScanning(false);
    }
  };

  const simulateDetection = (): Promise<string> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const objects = Object.keys(translations);
        const randomObject = objects[Math.floor(Math.random() * objects.length)];
        resolve(randomObject);
      }, 1500);
    });
  };

  const takePicture = async () => {
    if (cameraRef.current) {
      const photo = await cameraRef.current.takePictureAsync();
      if (photo) {
        await analyzeImage(photo.uri);
      }
    }
  };

  const resetDetection = () => {
    setDetectedObject(null);
  };

  return (
    <View style={styles.container}>
      {!detectedObject ? (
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
          </View>
        </>
      ) : (
        <View style={styles.resultContainer}>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Detected Object</Text>
            
            <View style={styles.translationBox}>
              <Text style={styles.englishLabel}>English:</Text>
              <Text style={styles.englishText}>
                {detectedObject.charAt(0).toUpperCase() + detectedObject.slice(1)}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.translationBox}>
              <Text style={styles.polishLabel}>Polish:</Text>
              <Text style={styles.polishText}>
                {translations[detectedObject] || 'Translation not available'}
              </Text>
            </View>

            <TouchableOpacity style={styles.scanAgainButton} onPress={resetDetection}>
              <Text style={styles.scanAgainText}>Scan Again</Text>
            </TouchableOpacity>
          </View>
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