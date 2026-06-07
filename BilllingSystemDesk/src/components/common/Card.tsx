import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useAppTheme, borderRadius, shadows } from '../../theme';

interface CardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  glass?: boolean;
  /** Solid card with shadow only — no border in light mode */
  elevated?: boolean;
}

export const Card: React.FC<CardProps> = ({ children, style, glass, elevated }) => {
  const { colors, isDark } = useAppTheme();

  const useBorder = glass ? true : elevated ? isDark : true;

  return (
    <View
      style={[
        styles.card,
        elevated || glass ? shadows.md : shadows.sm,
        {
          backgroundColor: glass ? colors.glass : colors.card,
          borderColor: useBorder ? colors.border : 'transparent',
          borderWidth: useBorder ? 1 : 0,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.lg,
    padding: 16,
  },
});
