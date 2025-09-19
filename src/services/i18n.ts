// src/services/i18n.ts

import i18n from "i18next";
import { initReactI18next } from "react-i18next";

// Importa os arquivos de tradução que criamos
import pt from "../locales/pt.json";
import en from "../locales/en.json";

// Objeto com as configurações dos recursos de tradução
const resources = {
  en: {
    translation: en,
  },
  pt: {
    translation: pt,
  },
};

i18n
  .use(initReactI18next) // Conecta o i18next com o React/React Native
  .init({
    resources, // Carrega nossas traduções
    lng: "pt", // Define o idioma padrão [cite: 3677]
    fallbackLng: "en", // Idioma para usar se a tradução atual não estiver disponível [cite: 3678]
    interpolation: {
      escapeValue: false, // O React já protege contra ataques XSS (cross-site scripting) [cite: 3691]
    },
    react: {
      useSuspense: false, // Desativa o Suspense do React, que não é necessário aqui
    }
  });

export default i18n;