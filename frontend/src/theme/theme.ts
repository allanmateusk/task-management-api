import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  shape: {
    borderRadius: 8,
  },
  typography: {
    fontFamily: 'var(--font-sans)',
    fontSize: 15,
    h1: {
      fontSize: 32,
      fontWeight: 700,
      letterSpacing: 0,
    },
    h2: {
      fontSize: 24,
      fontWeight: 700,
      letterSpacing: 0,
    },
    h3: {
      fontSize: 20,
      fontWeight: 700,
      letterSpacing: 0,
    },
    body1: {
      fontSize: 15,
      letterSpacing: 0,
    },
    body2: {
      fontSize: 14,
      letterSpacing: 0,
    },
    caption: {
      fontSize: 13,
      letterSpacing: 0,
    },
    button: {
      fontWeight: 700,
      letterSpacing: 0,
      textTransform: 'none',
    },
  },
  palette: {
    primary: {
      main: '#27ae60',
      dark: '#219653',
      light: '#e9f7ef',
      contrastText: '#ffffff',
    },
    background: {
      default: '#f4f6f8',
      paper: '#ffffff',
    },
    text: {
      primary: '#17202a',
      secondary: '#667085',
    },
    divider: '#dde3ea',
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 'var(--radius-sm)',
          boxShadow: 'none',
          minHeight: 38,
          paddingInline: 14,
        },
        containedPrimary: {
          backgroundColor: 'var(--color-primary)',
          '&:hover': {
            backgroundColor: 'var(--color-primary-hover)',
            boxShadow: 'none',
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          borderRadius: 'var(--radius-sm)',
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
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--color-border)',
          boxShadow: 'var(--shadow-sm)',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottomColor: 'var(--color-border)',
          fontSize: 14,
        },
        head: {
          color: 'var(--color-fg-muted)',
          fontSize: 13,
          fontWeight: 700,
          backgroundColor: 'var(--color-bg-soft)',
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        size: 'small',
      },
    },
    MuiSelect: {
      defaultProps: {
        size: 'small',
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: '999px',
          fontWeight: 700,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 'var(--radius-md)',
        },
      },
    },
  },
});
