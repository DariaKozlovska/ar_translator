# Object Scanner & Translator App

This is a **React Native Expo** project for real-time object scanning and translation. The app allows you to point your camera at objects, detect them using AI APIs, and automatically translate their names from **English to Polish** by default, with the option to select other languages.  

---

## Features

- **Real-time object detection** via camera
- **Automatic translation** from English to Polish
- **Optional translation** to multiple languages (Spanish, German, French, Italian)
- **History tracking** of scanned objects
- **Clean, modern UI** with language selection and scan-again functionality

---

## Installation

1. **Clone the repository:**

   ```bash
   git clone https://github.com/DariaKozlovska/ar_translator.git
   cd ARTranslatorApp

2.	**Install dependencies:**

   npm install

3. **Install Expo and related packages:**

   npx expo install expo-camera
   npx expo install expo-image-manipulator
   npx expo install expo-image-picker
   npx expo install expo-gl
   npx expo install expo-file-system
   npx expo install expo-constants

4.	**Install other npm packages:**

   npm install axios
   npm install dotenv
   npm install @google-cloud/translate
   npm install @vitalets/google-translate-api
   npm install @react-native-async-storage/async-storage@^1.17.11 --legacy-peer-deps

5.	**Set up environment variables:**

   Create a .env file in root directory. On it paste API keys, in general your .env file should looks like:
   EXPO_PUBLIC_IMAGGA_API_KEY='your_api_key'
   EXPO_PUBLIC_IMAGGA_API_SECRET='your_api_key'
   EXPO_PUBLIC_DEEPL_API_KEY='your_api_key'

   For getting API key you need to registrate on https://imagga.com/ and https://www.deepl.com/pl/translator

---
**Running the App** 
   Start the development server:
   
   npx expo start

   You can open the app on:
	•	Android Emulator
	•	iOS Simulator
	•	Expo Go (limited functionality)
	•	Development Build (recommended for full camera access)

The first time you run the app, it will ask for camera permissions. Grant them to use object scanning.