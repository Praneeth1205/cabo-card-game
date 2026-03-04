import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';


const firebaseConfig = {
  apiKey: "AIzaSyCjjRYGuBgs9X4t7wCVrZzcyBEQjfPSYQc",
  authDomain: "cabo-game-918e6.firebaseapp.com",
  projectId: "cabo-game-918e6",
  storageBucket: "cabo-game-918e6.firebasestorage.app",
  messagingSenderId: "1007845829412",
  appId: "1:1007845829412:web:970414f443ada438dea1b1",
};

const app = initializeApp(firebaseConfig);

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage)
});

export const db = getFirestore(app);