// src/services/firebaseConfig.ts

import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { initializeAuth } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Workaround do slide para a importação, caso as formas padrão falhem
const { getReactNativePersistence } = require("firebase/auth");

// IMPORTANTE: Substitua este objeto pelas credenciais do SEU projeto Firebase
const firebaseConfig = {
  apiKey: "AIzaSyDXzniK4mnDNbeuAOsrFfdvJ1LMDLW_9C8",
  authDomain: "cp4mobile-70a87.firebaseapp.com",
  projectId: "cp4mobile-70a87",
  storageBucket: "cp4mobile-70a87.firebasestorage.app",
  messagingSenderId: "853535349341",
  appId: "1:853535349341:web:903d07acde240cc4220bb4"
};

// Inicializa o Firebase
const app = initializeApp(firebaseConfig);

// Inicializa o serviço de Autenticação com persistência de dados
const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

// Inicializa o serviço do Firestore (banco de dados)
const db = getFirestore(app);

// Exporta as instâncias para serem usadas em outras partes do app
export { app, auth, db };