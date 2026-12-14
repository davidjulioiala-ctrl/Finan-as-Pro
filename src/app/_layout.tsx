import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { useColorScheme } from 'react-native';

import { FirstAccessGate } from '@/components/financas/FirstAccessGate';
import AppTabs from '@/components/app-tabs';
import { FinancasProvider } from '@/contexts/FinancasContext';

export default function TabLayout() {
  const colorScheme = useColorScheme();
  return (
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <FinancasProvider>
          <FirstAccessGate>
            <AppTabs />
          </FirstAccessGate>
        </FinancasProvider>
      </ThemeProvider>
  );
}
