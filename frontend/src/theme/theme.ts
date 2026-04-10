import { createTheme, Theme, alpha } from '@mui/material/styles';

export type ColorMode = 'light' | 'dark';

export function buildTheme(mode: ColorMode): Theme {
  const isDark = mode === 'dark';

  return createTheme({
    palette: {
      mode,
      primary: {
        main: '#6366f1',
        light: '#818cf8',
        dark: '#4f46e5',
        contrastText: '#ffffff',
      },
      secondary: {
        main: '#8b5cf6',
        light: '#a78bfa',
        dark: '#7c3aed',
        contrastText: '#ffffff',
      },
      error: {
        main: '#ef4444',
        light: '#fca5a5',
        dark: '#dc2626',
        contrastText: '#ffffff',
      },
      warning: {
        main: '#f59e0b',
        light: '#fde68a',
        dark: '#d97706',
        contrastText: '#ffffff',
      },
      success: {
        main: '#10b981',
        light: '#6ee7b7',
        dark: '#059669',
        contrastText: '#ffffff',
      },
      info: {
        main: '#06b6d4',
        light: '#67e8f9',
        dark: '#0891b2',
        contrastText: '#ffffff',
      },
      ...(isDark
        ? {
            background: {
              default: '#09090b',
              paper: '#18181b',
            },
            text: {
              primary: '#f4f4f5',
              secondary: '#a1a1aa',
              disabled: '#52525b',
            },
            divider: '#27272a',
          }
        : {
            background: {
              default: '#f4f4f5',
              paper: '#ffffff',
            },
            text: {
              primary: '#09090b',
              secondary: '#71717a',
              disabled: '#a1a1aa',
            },
            divider: '#e4e4e7',
          }),
    },
    shape: { borderRadius: 12 },
    typography: {
      fontFamily:
        '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif',
      h1: { fontWeight: 800, letterSpacing: '-0.025em' },
      h2: { fontWeight: 700, letterSpacing: '-0.025em' },
      h3: { fontWeight: 700, letterSpacing: '-0.02em' },
      h4: { fontWeight: 700, letterSpacing: '-0.015em' },
      h5: { fontWeight: 700, letterSpacing: '-0.01em' },
      h6: { fontWeight: 600, letterSpacing: '-0.005em' },
      subtitle1: { fontWeight: 500 },
      subtitle2: { fontWeight: 500 },
      button: { fontWeight: 500, letterSpacing: '0' },
      body1: { lineHeight: 1.6 },
      body2: { lineHeight: 1.5 },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          '*': {
            boxSizing: 'border-box',
          },
          html: {
            WebkitFontSmoothing: 'antialiased',
            MozOsxFontSmoothing: 'grayscale',
          },
          body: {
            scrollbarWidth: 'thin',
            scrollbarColor: isDark ? '#3f3f46 transparent' : '#d4d4d8 transparent',
            '&::-webkit-scrollbar': { width: 6 },
            '&::-webkit-scrollbar-track': { background: 'transparent' },
            '&::-webkit-scrollbar-thumb': {
              background: isDark ? '#3f3f46' : '#d4d4d8',
              borderRadius: 3,
            },
          },
        },
      },
      MuiAppBar: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            backgroundColor: isDark
              ? alpha('#09090b', 0.8)
              : alpha('#ffffff', 0.8),
            backdropFilter: 'blur(12px)',
            borderBottom: `1px solid ${isDark ? '#27272a' : '#e4e4e7'}`,
            color: isDark ? '#f4f4f5' : '#09090b',
          },
        },
        defaultProps: { elevation: 0 },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 16,
            backgroundImage: 'none',
            border: `1px solid ${isDark ? '#27272a' : '#e4e4e7'}`,
            boxShadow: isDark
              ? '0 1px 3px rgba(0,0,0,0.4)'
              : '0 1px 3px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.03)',
            transition: 'box-shadow 0.2s ease, border-color 0.2s ease, transform 0.2s ease',
          },
        },
        defaultProps: { elevation: 0 },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            borderRadius: 10,
            fontWeight: 500,
            letterSpacing: 0,
            transition: 'all 0.15s ease',
          },
          contained: {
            boxShadow: 'none',
            '&:hover': {
              boxShadow: '0 4px 12px rgba(99, 102, 241, 0.35)',
            },
            '&:active': {
              boxShadow: 'none',
              transform: 'scale(0.98)',
            },
          },
          outlined: {
            borderColor: isDark ? '#3f3f46' : '#d4d4d8',
            '&:hover': {
              borderColor: '#6366f1',
              backgroundColor: isDark
                ? alpha('#6366f1', 0.08)
                : alpha('#6366f1', 0.04),
            },
          },
          text: {
            '&:hover': {
              backgroundColor: isDark
                ? alpha('#6366f1', 0.08)
                : alpha('#6366f1', 0.06),
            },
          },
        },
      },
      MuiTextField: {
        defaultProps: { variant: 'outlined' },
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 10,
              '& fieldset': {
                borderColor: isDark ? '#3f3f46' : '#d4d4d8',
                transition: 'border-color 0.15s',
              },
              '&:hover fieldset': {
                borderColor: isDark ? '#52525b' : '#a1a1aa',
              },
              '&.Mui-focused fieldset': {
                borderColor: '#6366f1',
                borderWidth: 2,
              },
            },
          },
        },
      },
      MuiSelect: {
        styleOverrides: {
          outlined: {
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: isDark ? '#3f3f46' : '#d4d4d8',
            },
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            '& fieldset': {
              borderColor: isDark ? '#3f3f46' : '#d4d4d8',
              transition: 'border-color 0.15s',
            },
            '&:hover fieldset': {
              borderColor: isDark ? '#52525b' : '#a1a1aa',
            },
            '&.Mui-focused fieldset': {
              borderColor: '#6366f1',
              borderWidth: 2,
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            fontWeight: 500,
            borderRadius: 8,
            fontSize: '0.75rem',
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 20,
            border: `1px solid ${isDark ? '#27272a' : '#e4e4e7'}`,
            backgroundImage: 'none',
            boxShadow: isDark
              ? '0 25px 50px rgba(0,0,0,0.6)'
              : '0 25px 50px rgba(0,0,0,0.12)',
          },
        },
      },
      MuiDialogTitle: {
        styleOverrides: {
          root: {
            fontSize: '1.125rem',
            fontWeight: 700,
            padding: '24px 24px 16px',
          },
        },
      },
      MuiDialogContent: {
        styleOverrides: {
          root: {
            padding: '8px 24px 16px',
          },
        },
      },
      MuiDialogActions: {
        styleOverrides: {
          root: {
            padding: '8px 24px 20px',
            gap: 8,
          },
        },
      },
      MuiAvatar: {
        styleOverrides: {
          root: {
            background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
            fontWeight: 600,
          },
        },
      },
      MuiTooltip: {
        styleOverrides: {
          tooltip: {
            borderRadius: 8,
            fontSize: '0.75rem',
            fontWeight: 500,
            backgroundColor: isDark ? '#3f3f46' : '#18181b',
          },
          arrow: {
            color: isDark ? '#3f3f46' : '#18181b',
          },
        },
        defaultProps: { arrow: true },
      },
      MuiSnackbar: {
        styleOverrides: {
          root: {
            '& .MuiSnackbarContent-root': {
              borderRadius: 12,
              fontWeight: 500,
            },
          },
        },
      },
      MuiDivider: {
        styleOverrides: {
          root: {
            borderColor: isDark ? '#27272a' : '#e4e4e7',
          },
        },
      },
      MuiIconButton: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            transition: 'all 0.15s ease',
            '&:hover': {
              backgroundColor: isDark
                ? alpha('#ffffff', 0.06)
                : alpha('#000000', 0.04),
            },
          },
        },
      },
      MuiSkeleton: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            backgroundColor: isDark
              ? alpha('#ffffff', 0.06)
              : alpha('#000000', 0.06),
          },
        },
      },
      MuiAlert: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            border: '1px solid',
          },
          standardError: {
            borderColor: alpha('#ef4444', isDark ? 0.3 : 0.2),
            backgroundColor: alpha('#ef4444', isDark ? 0.1 : 0.05),
          },
          standardSuccess: {
            borderColor: alpha('#10b981', isDark ? 0.3 : 0.2),
            backgroundColor: alpha('#10b981', isDark ? 0.1 : 0.05),
          },
          standardWarning: {
            borderColor: alpha('#f59e0b', isDark ? 0.3 : 0.2),
            backgroundColor: alpha('#f59e0b', isDark ? 0.1 : 0.05),
          },
          standardInfo: {
            borderColor: alpha('#06b6d4', isDark ? 0.3 : 0.2),
            backgroundColor: alpha('#06b6d4', isDark ? 0.1 : 0.05),
          },
        },
      },
    },
  });
}
