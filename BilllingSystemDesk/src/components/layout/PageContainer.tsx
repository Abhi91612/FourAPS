import React from 'react';
import { View, StyleSheet, ScrollView, ViewStyle } from 'react-native';
import { useResponsive } from '../../hooks/useResponsive';
import { spacing } from '../../theme';

interface PageContainerProps {
  children: React.ReactNode;
  scrollable?: boolean;
  style?: ViewStyle;
  contentStyle?: ViewStyle;
  noPadding?: boolean;
}

export const PageContainer: React.FC<PageContainerProps> = ({
  children,
  scrollable = false,
  style,
  contentStyle,
  noPadding = false,
}) => {
  const { contentMaxWidth, useDesktopLayout } = useResponsive();

  const inner = (
    <View
      style={[
        styles.inner,
        useDesktopLayout && contentMaxWidth ? { maxWidth: contentMaxWidth, alignSelf: 'center', width: '100%' } : null,
        !noPadding && useDesktopLayout ? styles.desktopPadding : null,
        contentStyle,
      ]}
    >
      {children}
    </View>
  );

  if (scrollable) {
    return (
      <ScrollView
        style={[styles.container, style]}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={useDesktopLayout}
      >
        {inner}
      </ScrollView>
    );
  }

  return <View style={[styles.container, style]}>{inner}</View>;
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: spacing.xl },
  inner: { flex: 1 },
  desktopPadding: { paddingHorizontal: spacing.lg, paddingTop: spacing.md },
});
