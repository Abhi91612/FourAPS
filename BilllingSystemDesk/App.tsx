import React from 'react';
import { Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';

if (Platform.OS === 'web') {
  require('./global.css');
}
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { PaperProvider, MD3DarkTheme, MD3LightTheme } from 'react-native-paper';
import { RootNavigator } from './src/navigation/RootNavigator';
import { ErrorBoundary } from './src/components/common/ErrorBoundary';
import { Toast } from './src/components/common/Toast';
import { useAppInit } from './src/hooks/useAppInit';
import { useAppTheme } from './src/theme';

const AppContent: React.FC = () => {
  const { isLoaded } = useAppInit();
  const { isDark, colors } = useAppTheme();

  if (!isLoaded) {
    return null;
  }

  const paperTheme = isDark
    ? { ...MD3DarkTheme, colors: { ...MD3DarkTheme.colors, primary: colors.primary } }
    : { ...MD3LightTheme, colors: { ...MD3LightTheme.colors, primary: colors.primary } };

  return (
    <PaperProvider theme={paperTheme}>
      <RootNavigator />
      <Toast />
      <StatusBar style={isDark ? 'light' : 'dark'} />
    </PaperProvider>
  );
};

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ErrorBoundary>
          <AppContent />
        </ErrorBoundary>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
