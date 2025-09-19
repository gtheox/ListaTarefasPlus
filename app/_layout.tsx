// app/_layout.tsx

import React from 'react';
import { Stack } from 'expo-router';
import { ThemeProvider } from '../src/context/ThemeContext';
import { I18nextProvider } from 'react-i18next';
import i18n from '../src/services/i18n';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

// Cria uma instância do cliente para o TanStack Query
const queryClient = new QueryClient();

export default function RootLayout() {
  return (
    // Provedor para o sistema de internacionalização (i18n)
    <I18nextProvider i18n={i18n}>
      {/* Provedor para o TanStack Query (gerenciamento de dados de API) */}
      <QueryClientProvider client={queryClient}>
        {/* Provedor para o sistema de Tema Claro/Escuro */}
        <ThemeProvider>
          {/* Stack é o navegador principal baseado em pilha */}
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="index" />
            <Stack.Screen name="register" />
            <Stack.Screen name="(app)" />
          </Stack>
        </ThemeProvider>
      </QueryClientProvider>
    </I18nextProvider>
  );
}