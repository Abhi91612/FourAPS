import React, { useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import { useAppTheme, borderRadius } from '../../theme';
import { Card } from '../common/Card';

interface SalesChartProps {
  labels: string[];
  data: number[];
  title?: string;
}

export const SalesChart: React.FC<SalesChartProps> = ({
  labels,
  data,
  title = 'Weekly Sales',
}) => {
  const { colors, isDark } = useAppTheme();
  const [chartWidth, setChartWidth] = useState(0);

  if (data.every((d) => d === 0)) {
    return (
      <Card elevated>
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.empty, { color: colors.textMuted }]}>No sales data yet</Text>
      </Card>
    );
  }

  return (
    <Card elevated style={styles.card}>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <View
        style={styles.chartContainer}
        onLayout={(e) => setChartWidth(e.nativeEvent.layout.width)}
      >
        {chartWidth > 0 && (
          <LineChart
            data={{
              labels,
              datasets: [{ data: data.length ? data : [0] }],
            }}
            width={chartWidth}
            height={180}
            chartConfig={{
              backgroundColor: colors.card,
              backgroundGradientFrom: colors.card,
              backgroundGradientTo: colors.surfaceVariant,
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(99, 102, 241, ${opacity})`,
              labelColor: () => colors.textSecondary,
              propsForDots: { r: '4', strokeWidth: '2', stroke: colors.primary },
              propsForBackgroundLines: { stroke: colors.border },
            }}
            bezier
            style={styles.chart}
            withInnerLines={!isDark}
          />
        )}
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  card: { overflow: 'hidden' },
  title: { fontSize: 16, fontWeight: '700', marginBottom: 12 },
  chartContainer: { width: '100%', overflow: 'hidden' },
  chart: { marginLeft: -8, borderRadius: borderRadius.md },
  empty: { textAlign: 'center', paddingVertical: 40, fontSize: 14 },
});
