import React from 'react';
import { useTheme } from '../context/ThemeContext';

const themes = [
  { id: 'theme-light', name: 'Light' },
  { id: 'theme-dark', name: 'Dark' },
  { id: 'theme-amoled', name: 'AMOLED' },
  { id: 'theme-blue-gradient', name: 'Blue Gradient' },
  { id: 'theme-warm', name: 'Warm' },
  { id: 'theme-brutalist', name: 'Brutalist' },
  { id: 'theme-ocean', name: 'Ocean' },
];

export const ThemeSwitcher: React.FC = () => {
  const { theme, setTheme } = useTheme();

  return (
    <div className="p-4 bg-white rounded-lg shadow-md">
      <h3 className="mb-2 font-semibold">Select Theme</h3>
      <div className="grid grid-cols-2 gap-2">
        {themes.map((t) => (
          <button
            key={t.id}
            onClick={() => {
              console.log('Setting theme to:', t.id);
              setTheme(t.id as any);
            }}
            className={`px-3 py-2 text-sm rounded ${
              theme === t.id ? 'bg-blue-500 text-white' : 'bg-gray-200 hover:bg-gray-300'
            }`}
          >
            {t.name}
          </button>
        ))}
      </div>
    </div>
  );
};
