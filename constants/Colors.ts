const tintColorLight = '#22c55e';
const tintColorDark = '#22c55e'; // Green tint like in the sample

export const Colors = {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
    card: '#f8f9fa',
    border: '#e1e4e8',
  },
  dark: {
    text: '#ECEDEE',
    background: '#121212', // Deep charcoal
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
    card: '#1E1E1E', // Lighter dark for cards
    border: '#333333',
    error: '#ef4444',
    success: '#22c55e',
    accent: '#3b82f6',
  },
};

export default Colors;
