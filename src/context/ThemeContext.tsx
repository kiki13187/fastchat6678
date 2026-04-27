import React, { createContext, useContext, useState, useEffect } from 'react';

type Theme = 'theme-light' | 'theme-dark' | 'theme-amoled' | 'theme-blue-gradient' | 'theme-warm' | 'theme-brutalist' | 'theme-ocean';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<Theme>(() => {
    return (localStorage.getItem('theme') as Theme) || 'theme-dark';
  });

  const setTheme = (newTheme: Theme) => {
    setThemeState(newTheme);
    localStorage.setItem('theme', newTheme);
  };

  useEffect(() => {
    const root = document.documentElement;
    // Remove all possible theme classes
    const allThemes = ['theme-light', 'theme-dark', 'theme-amoled', 'theme-blue-gradient', 'theme-warm', 'theme-brutalist', 'theme-ocean'];
    root.classList.remove(...allThemes);
    // Add the selected theme
    root.classList.add(theme);
    console.log('Theme applied:', theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
};
