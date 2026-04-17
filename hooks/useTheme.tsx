import React, { createContext, useContext, useState, ReactNode } from 'react';

type Theme = 'light' | 'dark';

interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
  colors: {
    background: string;
    surface: string;
    text: string;
    subtext: string;
    border: string;
    accent: string;
    headerBg: string;
    headerText: string;
    cardBg: string;
    shadow: string;
  };
}

const lightColors = {
  background: '#F8F9FA',
  surface: '#FFFFFF',
  text: '#1A1A2E',
  subtext: '#6B7280',
  border: '#E5E7EB',
  accent: '#6C63FF',
  headerBg: '#FFFFFF',
  headerText: '#1A1A2E',
  cardBg: '#FFFFFF',
  shadow: '#000000',
};

const darkColors = {
  background: '#0D0D0D',
  surface: '#1A1A1A',
  text: '#F9FAFB',
  subtext: '#9CA3AF',
  border: '#2D2D2D',
  accent: '#A78BFA',
  headerBg: '#111111',
  headerText: '#F9FAFB',
  cardBg: '#1E1E1E',
  shadow: '#000000',
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>('light');

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const colors = theme === 'light' ? lightColors : darkColors;

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, colors }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextType {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside ThemeProvider');
  return ctx;
}
