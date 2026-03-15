import { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { shopifyClient, CUSTOMER_ORDERS_QUERY } from '../../../lib/shopify';
import { useAuthStore } from '../../../store/auth';
import { Colors, FontSize, Spacing, Radius } from '../../../constants/theme';

interface Order {
  id: string;
  orderNumber: number;
  processedAt: string;
  financialStatus: string;
  fulfillmentStatus: string;
  totalPrice: { amount: string; currencyCode: string };
  lineItems: Array<{ title: string; quantity: number }>;
}

function parseOrders(data: any): Order[] {
  return (data?.customer?.orders?.edges ?? []).map((edge: any) => {
    const node = edge.node;
    return {
      id: node.id,
      orderNumber: node.orderNumber,
      processedAt: node.processedAt,
      financialStatus: node.financialStatus,
      fulfillmentStatus: node.fulfillmentStatus,
      totalPrice: node.totalPrice,
      lineItems: (node.lineItems?.edges ?? []).map((e: any) => ({
        title: e.node.title,
        quantity: e.node.quantity,
      })),
    };
  });
}

function statusColor(status: string) {
  switch (status?.toLowerCase()) {
    case 'paid': case 'fulfilled': return Colors.success;
    case 'pending': case 'in_progress': return Colors.warning;
    case 'refunded': case 'unfulfilled': return Colors.error;
    default: return Colors.textSecondary;
  }
}

function OrderCard({ order }: { order: Order }) {
  const date = new Date(order.processedAt).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const mealSummary = order.lineItems
    .slice(0, 2)
    .map((i) => `${i.quantity}× ${i.title}`)
    .join(', ');
  const extra = order.lineItems.length > 2 ? ` +${order.lineItems.length - 2} more` : '';

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() =>
        router.push({ pathname: '/(tabs)/orders/[id]', params: { id: order.id } })
      }
    >
      <View style={styles.cardHeader}>
        <Text style={styles.orderNum}>Order #{order.orderNumber}</Text>
        <Text style={styles.date}>{date}</Text>
      </View>
      <Text style={styles.meals} numberOfLines={1}>
        {mealSummary}{extra}
      </Text>
      <View style={styles.cardFooter}>
        <Text style={styles.totalPrice}>
          ${parseFloat(order.totalPrice.amount).toFixed(2)}
        </Text>
        <View style={[styles.statusChip, { backgroundColor: statusColor(order.fulfillmentStatus) + '20' }]}>
          <Text style={[styles.statusText, { color: statusColor(order.fulfillmentStatus) }]}>
            {order.fulfillmentStatus}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function OrdersScreen() {
  const [tab, setTab] = useState<'active' | 'history'>('active');
  const token = useAuthStore((s) => s.token);

  const { data: orders = [], isLoading, isError, refetch } = useQuery({
    queryKey: ['orders', token],
    queryFn: async () => {
      if (!token) return [];
      const { data } = await shopifyClient.request(CUSTOMER_ORDERS_QUERY, {
        variables: { customerAccessToken: token, first: 50 },
      });
      return parseOrders(data);
    },
    enabled: !!token,
  });

  const activeOrders = orders.filter(
    (o) => o.fulfillmentStatus !== 'FULFILLED' && o.financialStatus !== 'REFUNDED'
  );
  const historyOrders = orders.filter(
    (o) => o.fulfillmentStatus === 'FULFILLED' || o.financialStatus === 'REFUNDED'
  );
  const displayed = tab === 'active' ? activeOrders : historyOrders;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Orders</Text>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity
          style={[styles.tab, tab === 'active' && styles.tabActive]}
          onPress={() => setTab('active')}
        >
          <Text style={[styles.tabText, tab === 'active' && styles.tabTextActive]}>
            Active {activeOrders.length > 0 ? `(${activeOrders.length})` : ''}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tab, tab === 'history' && styles.tabActive]}
          onPress={() => setTab('history')}
        >
          <Text style={[styles.tabText, tab === 'history' && styles.tabTextActive]}>
            History
          </Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <ActivityIndicator style={{ marginTop: Spacing.xxl }} color={Colors.primary} />
      ) : isError ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>Failed to load orders.</Text>
          <TouchableOpacity onPress={() => refetch()} style={styles.retryBtn}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={displayed}
          keyExtractor={(o) => o.id}
          renderItem={({ item }) => <OrderCard order={item} />}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              {tab === 'active' ? 'No active orders.' : 'No past orders yet.'}
            </Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.md },
  headerTitle: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.textPrimary },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  tab: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tabActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  tabText: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: '500' },
  tabTextActive: { color: '#fff' },
  list: { paddingHorizontal: Spacing.md, paddingBottom: 100, gap: Spacing.sm },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.xs,
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 1 },
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  orderNum: { fontSize: FontSize.md, fontWeight: '600', color: Colors.textPrimary },
  date: { fontSize: FontSize.xs, color: Colors.textSecondary },
  meals: { fontSize: FontSize.sm, color: Colors.textSecondary },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 2 },
  totalPrice: { fontSize: FontSize.md, fontWeight: '700', color: Colors.textPrimary },
  statusChip: {
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  statusText: { fontSize: FontSize.xs, fontWeight: '600', textTransform: 'capitalize' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: Spacing.md },
  errorText: { color: Colors.error },
  retryBtn: { backgroundColor: Colors.primary, borderRadius: Radius.md, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm },
  retryText: { color: '#fff', fontWeight: '600' },
  emptyText: { textAlign: 'center', color: Colors.textSecondary, marginTop: Spacing.xxl },
});
