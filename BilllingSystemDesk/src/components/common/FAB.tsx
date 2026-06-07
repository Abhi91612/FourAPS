import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme, shadows } from '../../theme';

interface FABProps {
  icon: keyof typeof MaterialCommunityIcons.glyphMap;
  onPress: () => void;
}

export const FAB: React.FC<FABProps> = ({ icon, onPress }) => {
  const { colors } = useAppTheme();

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={[styles.fab, shadows.lg]}>
      <LinearGradient
        colors={[colors.gradientStart, colors.gradientEnd]}
        style={styles.gradient}
      >
        <MaterialCommunityIcons name={icon} size={28} color="#fff" />
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  fab: { position: 'absolute', bottom: 24, right: 24, borderRadius: 28 },
  gradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
