import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
  withDelay,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useBillStore } from '../store/useBillStore';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

export const SplashScreen: React.FC<Props> = ({ navigation }) => {
  const scale = useSharedValue(0.5);
  const opacity = useSharedValue(0);
  const loadBills = useBillStore((s) => s.loadBills);

  useEffect(() => {
    scale.value = withSequence(
      withTiming(1.1, { duration: 600 }),
      withTiming(1, { duration: 200 }),
    );
    opacity.value = withTiming(1, { duration: 800 });

    const init = async () => {
      await loadBills();
      setTimeout(() => navigation.replace('Main'), 2200);
    };
    init();
  }, [navigation, scale, opacity, loadBills]);

  const logoStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <LinearGradient colors={['#6366F1', '#8B5CF6', '#A78BFA']} style={styles.container}>
      <Animated.View style={[styles.logoWrap, logoStyle]}>
        <MaterialCommunityIcons name="cash-register" size={64} color="#fff" />
      </Animated.View>
      <Text style={styles.title}>BillFlow POS</Text>
      <Text style={styles.subtitle}>Smart Billing System</Text>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logoWrap: {
    width: 120,
    height: 120,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  title: { fontSize: 32, fontWeight: '800', color: '#fff', letterSpacing: -0.5 },
  subtitle: { fontSize: 16, color: 'rgba(255,255,255,0.85)', marginTop: 8 },
});
