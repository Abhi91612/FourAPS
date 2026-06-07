import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import { createBottomTabNavigator, BottomTabBar } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppTheme } from '../theme';
import { TabParamList } from './types';
import { HomeScreen } from '../screens/HomeScreen';
import { BillingScreen } from '../screens/BillingScreen';
import { HistoryScreen } from '../screens/HistoryScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { BillTemplateScreen } from '../screens/BillTemplateScreen';
import { useResponsive } from '../hooks/useResponsive';
import { DesktopSidebar } from '../components/layout/DesktopSidebar';

const Tab = createBottomTabNavigator<TabParamList>();

const DesktopKeyboardNav: React.FC<{
  state: { routes: { name: string }[]; index: number };
  navigation: { navigate: (name: string) => void };
}> = ({ state, navigation }) => {
  useEffect(() => {
    if (Platform.OS !== 'web') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      const tabIndex = parseInt(e.key, 10) - 1;
      if (tabIndex < 0 || tabIndex >= state.routes.length) return;
      e.preventDefault();
      navigation.navigate(state.routes[tabIndex].name);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigation, state]);

  return null;
};

export const TabNavigator: React.FC = () => {
  const { colors } = useAppTheme();
  const { useDesktopLayout, sidebarWidth } = useResponsive();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        sceneStyle: useDesktopLayout ? { marginLeft: sidebarWidth } : undefined,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: useDesktopLayout
          ? { display: 'none' }
          : {
              backgroundColor: colors.surface,
              borderTopColor: colors.border,
              height: 60,
              paddingBottom: 8,
              paddingTop: 4,
            },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        tabBarIcon: ({ color, size }) => {
          const icons: Record<keyof TabParamList, keyof typeof MaterialCommunityIcons.glyphMap> = {
            HomeTab: 'view-dashboard',
            BillingTab: 'cash-register',
            HistoryTab: 'history',
            BillTemplateTab: 'file-document-outline',
            SettingsTab: 'cog',
          };
          return (
            <MaterialCommunityIcons name={icons[route.name]} size={size} color={color} />
          );
        },
      })}
      tabBar={(props) => (
        <>
          {useDesktopLayout && (
            <>
              <DesktopSidebar {...props} />
              <DesktopKeyboardNav state={props.state} navigation={props.navigation} />
            </>
          )}
          {!useDesktopLayout && <BottomTabBar {...props} />}
        </>
      )}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} options={{ title: 'Home' }} />
      <Tab.Screen name="BillingTab" component={BillingScreen} options={{ title: 'Billing' }} />
      <Tab.Screen name="HistoryTab" component={HistoryScreen} options={{ title: 'History' }} />
      <Tab.Screen name="BillTemplateTab" component={BillTemplateScreen} options={{ title: 'Bill Template' }} />
      <Tab.Screen name="SettingsTab" component={SettingsScreen} options={{ title: 'Settings' }} />
    </Tab.Navigator>
  );
};
