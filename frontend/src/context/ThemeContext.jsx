import React, { createContext, useState, useContext, useMemo, useEffect } from 'react';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';

const ThemeContext = createContext();

export const useAppTheme = () => useContext(ThemeContext);

export const ThemeContextProvider = ({ children }) => {
  // Read preference from localStorage, default to dark mode for modern executive feel
  const [mode, setMode] = useState(() => {
    return localStorage.getItem('theme_mode') || 'dark';
  });

  const toggleTheme = () => {
    setMode((prevMode) => {
      const next = prevMode === 'light' ? 'dark' : 'light';
      localStorage.setItem('theme_mode', next);
      return next;
    });
  };

  // Add a class name to body for global non-MUI transitions
  useEffect(() => {
    if (mode === 'dark') {
      document.body.classList.add('dark-mode');
    } else {
      document.body.classList.remove('dark-mode');
    }
  }, [mode]);

  // Build the responsive MUI theme
  const theme = useMemo(() => {
    return createTheme({
      palette: {
        mode,
        primary: {
          main: mode === 'dark' ? '#6366f1' : '#4f46e5', // Deep Indigo
          light: mode === 'dark' ? '#818cf8' : '#6366f1',
          dark: mode === 'dark' ? '#4f46e5' : '#3730a3',
        },
        secondary: {
          main: mode === 'dark' ? '#38bdf8' : '#0284c7', // Sky Blue
          light: mode === 'dark' ? '#7dd3fc' : '#38bdf8',
          dark: mode === 'dark' ? '#0284c7' : '#0369a1',
        },
        background: {
          default: mode === 'dark' ? '#0b0f19' : '#f1f5f9', // Rich Slate vs Warm Soft Grey
          paper: mode === 'dark' ? '#111827' : '#ffffff',   // Darker Slate vs Crisp White
        },
        text: {
          primary: mode === 'dark' ? '#f3f4f6' : '#1f2937',
          secondary: mode === 'dark' ? '#9ca3af' : '#4b5563',
        },
        divider: mode === 'dark' ? 'rgba(255, 255, 255, 0.07)' : 'rgba(0, 0, 0, 0.08)',
        success: {
          main: '#10b981',
        },
        warning: {
          main: '#f59e0b',
        },
        error: {
          main: '#ef4444',
        },
        info: {
          main: '#3b82f6',
        },
      },
      typography: {
        fontFamily: "'Inter', sans-serif",
        h1: { fontWeight: 800, letterSpacing: '-0.025em' },
        h2: { fontWeight: 700, letterSpacing: '-0.02em' },
        h3: { fontWeight: 700 },
        h4: { fontWeight: 600, letterSpacing: '-0.01em' },
        h5: { fontWeight: 600 },
        h6: { fontWeight: 600 },
        subtitle1: { fontSize: '1rem', fontWeight: 500 },
        button: {
          textTransform: 'none',
          fontWeight: 600,
          letterSpacing: '0.02em',
        },
      },
      shape: {
        borderRadius: 10,
      },
      components: {
        MuiCssBaseline: {
          styleOverrides: {
            body: {
              scrollbarColor: mode === 'dark' ? '#374151 #111827' : '#d1d5db #f3f4f6',
              transition: 'background-color 0.2s ease, border-color 0.2s ease',
            },
          },
        },
        MuiButton: {
          styleOverrides: {
            root: {
              borderRadius: 8,
              padding: '8px 16px',
              transition: 'all 0.15s ease-in-out',
              boxShadow: 'none',
              '&:hover': {
                transform: 'translateY(-1px)',
                boxShadow: '0 4px 12px rgba(99, 102, 241, 0.15)',
              },
              '&:active': {
                transform: 'translateY(0)',
              },
            },
          },
        },
        MuiCard: {
          styleOverrides: {
            root: {
              borderRadius: 12,
              border: mode === 'dark' ? '1px solid rgba(255, 255, 255, 0.05)' : '1px solid rgba(0, 0, 0, 0.05)',
              boxShadow: mode === 'dark' 
                ? '0 10px 15px -3px rgba(0, 0, 0, 0.3), 0 4px 6px -2px rgba(0, 0, 0, 0.2)' 
                : '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
              backgroundImage: 'none',
            },
          },
        },
        MuiPaper: {
          styleOverrides: {
            root: {
              backgroundImage: 'none',
            },
          },
        },
        MuiTableCell: {
          styleOverrides: {
            head: {
              fontWeight: 600,
              backgroundColor: mode === 'dark' ? '#1f2937' : '#f8fafc',
            },
          },
        },
      },
    });
  }, [mode]);

  return (
    <ThemeContext.Provider value={{ mode, toggleTheme }}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeContext.Provider>
  );
};
