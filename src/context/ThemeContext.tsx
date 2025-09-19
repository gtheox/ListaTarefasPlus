// src/context/ThemeContext.tsx

import React, { createContext, useContext, useState, useEffect } from "react";
import { Appearance } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Define as cores para cada tema
const themeColors = {
  light: {
    background: "#FFFFFF",
    text: "#000000",
    button: "#007BFF",
    buttonText: "#FFFFFF",
    inputBackground: '#f0f0f0',
    tabBarActive: '#007BFF',
    tabBarInactive: '#8e8e93',
  },
  dark: {
    background: "#121212",
    text: "#FFFFFF",
    button: "#BB86FC",
    buttonText: "#000000",
    inputBackground: '#1E1E1E',
    tabBarActive: '#BB86FC',
    tabBarInactive: '#8e8e93',
  },
};

// Tipagem para o contexto
type ThemeContextType = {
  theme: 'light' | 'dark';
  colors: typeof themeColors.light | typeof themeColors.dark;
  toggleTheme: () => void;
};

// Criação do contexto com um valor padrão inicial
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

// Hook customizado para facilitar o acesso ao tema
export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
}

// Componente Provedor que vai envolver a aplicação
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  // Efeito para carregar o tema salvo na inicialização do app
  useEffect(() => {
    const loadTheme = async () => {
      try {
        const savedTheme = await AsyncStorage.getItem('@theme');
        if (savedTheme) {
          setTheme(savedTheme as 'light' | 'dark');
        } else {
          // Se não houver tema salvo, usa o tema do dispositivo
          const colorScheme = Appearance.getColorScheme();
          setTheme(colorScheme || "light");
        }
      } catch (error) {
        console.log("Failed to load theme.", error);
        // Em caso de erro, usa o tema do dispositivo como padrão
        const colorScheme = Appearance.getColorScheme();
        setTheme(colorScheme || "light");
      }
    };

    loadTheme();
  }, []);

  // Função para alternar o tema e salvar a preferência
  const toggleTheme = async () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    try {
      await AsyncStorage.setItem('@theme', newTheme);
    } catch (error) {
      console.log("Failed to save theme.", error);
    }
  };

  // Cores atuais baseadas no tema ativo
  const colors = themeColors[theme];

  // Fornece o tema, as cores e a função de troca para os componentes filhos
  return (
    <ThemeContext.Provider value={{ theme, colors, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}