import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getPoints, PointEntry } from '../../../lib/api';
import { Colors, FontSize, Spacing, Radius } from '../../../constants/theme';

export default function PointsScreen() {
  const { data, isLoading } = useQuery({
    queryKey: ['points'],
    queryFn: getPoints,
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Points & Rewards</Text>
        <View style={{ width: 60 }} />
      </View>

      <View style={styles.balanceCard}>
        <Text style={styles.balanceLabel}>Your Points</Text>
        <Text style={styles.balanceValue}>
          {isLoading ? '—' : (data?.balance ?? 0).toLocaleString()}
        </Text>
        <Text style={styles.balanceSub}>pts</Text>
      </View>

      {isLoading ? (
        <ActivityIndicator style={{ marginTop: Spacing.xxl }} color={Colors.primary} />
      ) : (
        <FlatList
          data={data?.history ?? []}
          keyExtractor={(p) => p.id}
          renderItem={({ item }: { item: PointEntry }) => (
            <View style={styles.row}>
              <View>
                <Text style={styles.rowDesc}>{item.description}</Text>
                <Text style={styles.rowDate}>
                  {new Date(item.createdAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </Text>
              </View>
              <Text
                style={[
                  styles.rowAmount,
                  { color: item.amount >= 0 ? Colors.success : Colors.error },
                ]}
              >
                {item.amount >= 0 ? '+' : ''}{item.amount} pts
              </Text>
            </View>
          )}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No points history yet.</Text>
          }
        />
      )}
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
  balanceCard: {
    margin: Spacing.md,
    backgroundColor: Colors.primary,
    borderRadius: Radius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    gap: 4,
  },
  balanceLabel: { color: 'rgba(255,255,255,0.8)', fontSize: FontSize.sm },
  balanceValue: { color: '#fff', fontSize: 48, fontWeight: '700' },
  balanceSub: { color: 'rgba(255,255,255,0.7)', fontSize: FontSize.sm },
  list: { paddingHorizontal: Spacing.md, paddingBottom: 80 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  rowDesc: { fontSize: FontSize.sm, fontWeight: '500', color: Colors.textPrimary },
  rowDate: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  rowAmount: { fontSize: FontSize.md, fontWeight: '700' },
  emptyText: { textAlign: 'center', color: Colors.textSecondary, marginTop: Spacing.xxl },
});
