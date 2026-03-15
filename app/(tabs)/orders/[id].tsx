import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, Spacing, Radius } from '../../../constants/theme';

export default function OrderDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  // In a real app, fetch the order by id via Shopify Admin API / custom API
  // For now, navigate back and show placeholder

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Order Details</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.card}>
          <Text style={styles.orderId}>Order ID</Text>
          <Text style={styles.orderIdValue} selectable>{id}</Text>
        </View>

        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            Full order details are fetched from your Shopify Admin API.{'\n\n'}
            Connect your custom API endpoint at{' '}
            <Text style={styles.code}>/api/orders/[id]</Text> to populate this screen.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.md,
  },
  backText: { color: Colors.primary, fontSize: FontSize.md, width: 60 },
  headerTitle: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.textPrimary },
  scroll: { padding: Spacing.md, gap: Spacing.md },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.xs,
  },
  orderId: { fontSize: FontSize.sm, color: Colors.textSecondary },
  orderIdValue: { fontSize: FontSize.md, color: Colors.textPrimary, fontWeight: '500' },
  infoBox: {
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.lg,
    padding: Spacing.md,
  },
  infoText: { fontSize: FontSize.sm, color: Colors.primary, lineHeight: 20 },
  code: { fontWeight: '700' },
});
