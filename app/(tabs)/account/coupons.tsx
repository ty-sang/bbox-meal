import { View, Text, FlatList, StyleSheet, TouchableOpacity, Clipboard } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors, FontSize, Spacing, Radius } from '../../../constants/theme';

interface Coupon {
  code: string;
  description: string;
  expiresAt?: string;
  used: boolean;
}

// Replace with real API call to fetch customer coupons from Shopify metafields
async function fetchCoupons(): Promise<Coupon[]> {
  return [
    { code: 'WELCOME10', description: '10% off your first order', expiresAt: '2026-06-30', used: false },
    { code: 'SUMMER5', description: '$5 off orders over $30', expiresAt: '2026-08-31', used: false },
    { code: 'NEWUSER', description: 'Free delivery', used: true },
  ];
}

export default function CouponsScreen() {
  const { data: coupons = [], isLoading } = useQuery({
    queryKey: ['coupons'],
    queryFn: fetchCoupons,
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Coupons</Text>
        <View style={{ width: 60 }} />
      </View>

      <FlatList
        data={coupons}
        keyExtractor={(c) => c.code}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.card, item.used && styles.cardUsed]}
            onPress={() => {
              if (!item.used) {
                Clipboard.setString(item.code);
              }
            }}
            disabled={item.used}
          >
            <View style={styles.cardLeft}>
              <Text style={styles.code}>{item.code}</Text>
              <Text style={styles.desc}>{item.description}</Text>
              {item.expiresAt && (
                <Text style={styles.expires}>Expires {item.expiresAt}</Text>
              )}
            </View>
            <View style={styles.cardRight}>
              {item.used ? (
                <Text style={styles.usedText}>Used</Text>
              ) : (
                <Text style={styles.copyText}>Copy</Text>
              )}
            </View>
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          !isLoading ? (
            <Text style={styles.emptyText}>No coupons available.</Text>
          ) : null
        }
      />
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
  list: { padding: Spacing.md, gap: Spacing.sm },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 4,
    borderLeftColor: Colors.primary,
  },
  cardUsed: { opacity: 0.5, borderLeftColor: Colors.disabled },
  cardLeft: { flex: 1, gap: 2 },
  cardRight: { marginLeft: Spacing.md },
  code: { fontSize: FontSize.md, fontWeight: '700', color: Colors.textPrimary, letterSpacing: 1 },
  desc: { fontSize: FontSize.sm, color: Colors.textSecondary },
  expires: { fontSize: FontSize.xs, color: Colors.warning, marginTop: 2 },
  usedText: { fontSize: FontSize.sm, color: Colors.textSecondary },
  copyText: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: '600' },
  emptyText: { textAlign: 'center', color: Colors.textSecondary, marginTop: Spacing.xxl },
});
