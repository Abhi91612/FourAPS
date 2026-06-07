import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useAppTheme } from '../../theme';

interface StatusBadgeProps {
  status: 'success' | 'failed';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const { colors } = useAppTheme();
  const isSuccess = status === 'success';

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: isSuccess ? colors.successBg : colors.errorBg },
      ]}
    >
      <View
        style={[styles.dot, { backgroundColor: isSuccess ? colors.success : colors.error }]}
      />
      <Text
        style={[styles.text, { color: isSuccess ? colors.success : colors.error }]}
      >
        {isSuccess ? 'Success' : 'Failed'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    gap: 6,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  text: { fontSize: 12, fontWeight: '600' },
});
