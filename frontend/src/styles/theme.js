import { createTheme } from '@mui/material/styles';

const font = '"Plus Jakarta Sans", system-ui, -apple-system, "Segoe UI", sans-serif';

export default createTheme({
  palette: {
    primary: { main: '#635BFF', dark: '#5046E5', contrastText: '#fff' },
    success: { main: '#16A34A' },
    error: { main: '#DC2626' },
    background: { default: '#F8F9FC', paper: '#FFFFFF' },
    text: { primary: '#171923', secondary: '#718096' },
    divider: '#E9ECF2',
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: font,
    h1: { fontWeight: 800, letterSpacing: '-0.03em' },
    h2: { fontWeight: 800, letterSpacing: '-0.02em' },
    h3: { fontWeight: 700, letterSpacing: '-0.02em' },
    h4: { fontWeight: 700, letterSpacing: '-0.02em' },
    h5: { fontWeight: 700 },
    h6: { fontWeight: 700 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiButton: { defaultProps: { disableElevation: true }, styleOverrides: { root: { borderRadius: 10, padding: '9px 18px' } } },
    MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 10, background: '#fff' }, notchedOutline: { borderColor: '#E9ECF2' } } },
    MuiDialog: { styleOverrides: { paper: { borderRadius: 16 } } },
    MuiMenu: { styleOverrides: { paper: { borderRadius: 12, border: '1px solid #E9ECF2', boxShadow: '0 8px 24px rgba(23,25,35,.08)' } } },
  },
});
