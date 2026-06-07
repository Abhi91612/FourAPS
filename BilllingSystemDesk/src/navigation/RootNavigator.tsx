import React from 'react';
import { NavigationContainer, DarkTheme, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useAppTheme } from '../theme';
import { RootStackParamList } from './types';
import { TabNavigator } from './TabNavigator';
import { SplashScreen } from '../screens/SplashScreen';
import { InvoicePreviewScreen } from '../screens/InvoicePreviewScreen';
import { InvoiceDetailScreen } from '../screens/InvoiceDetailScreen';
import { PrintScreen } from '../screens/PrintScreen';
import { ManageProductsScreen } from '../screens/ManageProductsScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator: React.FC = () => {
  const { colors, isDark } = useAppTheme();

  const theme = isDark
    ? {
        ...DarkTheme,
        colors: {
          ...DarkTheme.colors,
          primary: colors.primary,
          background: colors.background,
          card: colors.surface,
          text: colors.text,
          border: colors.border,
        },
      }
    : {
        ...DefaultTheme,
        colors: {
          ...DefaultTheme.colors,
          primary: colors.primary,
          background: colors.background,
          card: colors.surface,
          text: colors.text,
          border: colors.border,
        },
      };

  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: true,
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: '700' },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="Splash" component={SplashScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Main" component={TabNavigator} options={{ headerShown: false }} />
        <Stack.Screen
          name="InvoicePreview"
          component={InvoicePreviewScreen}
          options={{ title: 'Invoice Preview' }}
        />
        <Stack.Screen
          name="InvoiceDetail"
          component={InvoiceDetailScreen}
          options={{ title: 'Invoice Details' }}
        />
        <Stack.Screen
          name="Print"
          component={PrintScreen}
          options={{ title: 'Print Bill', presentation: 'modal' }}
        />
        <Stack.Screen
          name="ManageProducts"
          component={ManageProductsScreen}
          options={{ title: 'Manage Products' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
