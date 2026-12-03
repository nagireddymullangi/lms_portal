import { createTheme } from '@mui/material/styles';

export const buildLmsTheme = (mode = 'light') => {
  const isDark = mode === 'dark';

  return createTheme({
    palette: {
      mode,
      primary: {
        main: isDark ? '#6366F1' : '#4F46E5',
        light: '#818CF8',
        dark: '#4338CA',
      },
      secondary: {
        main: isDark ? '#10B981' : '#059669',
        light: '#34D399',
        dark: '#047857',
      },
      info: {
        main: isDark ? '#38BDF8' : '#0284C7',
      },
      text: isDark
        ? { primary: '#F8FAFC', secondary: '#94A3B8' }
        : { primary: '#0F172A', secondary: '#475569' },
      background: isDark
        ? { default: '#070B14', paper: 'rgba(15, 23, 42, 0.78)' }
        : { default: '#F8FAFC', paper: 'rgba(255, 255, 255, 0.92)' },
      divider: isDark ? 'rgba(148, 163, 184, 0.14)' : 'rgba(99, 102, 241, 0.12)',
    },
    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      h4: { fontFamily: '"Plus Jakarta Sans", "Inter", sans-serif', fontWeight: 800, letterSpacing: '-0.025em' },
      h5: { fontFamily: '"Plus Jakarta Sans", "Inter", sans-serif', fontWeight: 700, letterSpacing: '-0.02em' },
      h6: { fontFamily: '"Plus Jakarta Sans", "Inter", sans-serif', fontWeight: 700, letterSpacing: '-0.01em' },
    },
    shape: {
      borderRadius: 14,
    },
    components: {
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundImage: 'none',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            border: isDark
              ? '1px solid rgba(148, 163, 184, 0.14)'
              : '1px solid rgba(99, 102, 241, 0.11)',
            boxShadow: isDark
              ? '0 10px 30px -10px rgba(0, 0, 0, 0.6)'
              : '0 12px 32px -12px rgba(79, 70, 229, 0.10)',
            transition: 'transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease',
            '&:hover': {
              borderColor: isDark ? 'rgba(99, 102, 241, 0.35)' : 'rgba(79, 70, 229, 0.28)',
              boxShadow: isDark
                ? '0 18px 40px -14px rgba(0, 0, 0, 0.75)'
                : '0 18px 38px -12px rgba(79, 70, 229, 0.16)',
            },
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
      MuiAppBar: {
        styleOverrides: {
          root: {
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            backgroundColor: isDark ? 'rgba(11, 17, 32, 0.75)' : 'rgba(255, 255, 255, 0.82)',
          },
        },
      },
      MuiDrawer: {
        styleOverrides: {
          paper: {
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            backgroundColor: isDark ? 'rgba(11, 17, 32, 0.92)' : 'rgba(255, 255, 255, 0.96)',
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 600,
            borderRadius: 10,
            transition: 'all 0.18s ease',
          },
          containedPrimary: {
            background: 'linear-gradient(135deg, #4F46E5 0%, #2563EB 100%)',
            boxShadow: '0 6px 18px -4px rgba(79, 70, 229, 0.38)',
            '&:hover': {
              background: 'linear-gradient(135deg, #4338CA 0%, #1D4ED8 100%)',
              boxShadow: '0 10px 24px -4px rgba(79, 70, 229, 0.5)',
              transform: 'translateY(-1px)',
            },
          },
        },
      },
      MuiChip: {
        styleOverrides: {
          root: {
            fontWeight: 600,
            borderRadius: 8,
          },
        },
      },
      MuiTableHead: {
        styleOverrides: {
          root: {
            '& .MuiTableCell-head': {
              fontWeight: 700,
              fontSize: '0.75rem',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              color: isDark ? '#94A3B8' : '#475569',
              backgroundColor: isDark ? 'rgba(30, 41, 59, 0.45)' : 'rgba(241, 245, 249, 0.9)',
            },
          },
        },
      },
      MuiTableRow: {
        styleOverrides: {
          root: {
            transition: 'background-color 0.15s ease',
          },
        },
      },
      MuiLinearProgress: {
        styleOverrides: {
          root: {
            borderRadius: 999,
            backgroundColor: isDark ? 'rgba(148, 163, 184, 0.16)' : 'rgba(99, 102, 241, 0.12)',
          },
          bar: {
            borderRadius: 999,
            background: 'linear-gradient(90deg, #4F46E5 0%, #10B981 100%)',
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 10,
            backgroundColor: isDark ? 'transparent' : 'rgba(255, 255, 255, 0.75)',
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            border: isDark ? '1px solid rgba(148, 163, 184, 0.18)' : '1px solid rgba(99, 102, 241, 0.14)',
          },
        },
      },
    },
  });
};
