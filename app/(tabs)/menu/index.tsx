import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
  ActivityIndicator,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { shopifyClient, MENU_QUERY } from '../../../lib/shopify';
import {
  getAvailableDeliveryDates,
  formatDateKey,
  isOrderingOpen,
  getCutoffDate,
} from '../../../lib/cutoff';
import { useCartStore } from '../../../store/cart';
import { Colors, FontSize, Spacing, Radius } from '../../../constants/theme';

interface Meal {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  variantId: string;
  price: string;
  available: boolean;
}

function parseMeals(data: any): Meal[] {
  return (data?.products?.edges ?? []).map((edge: any) => {
    const node = edge.node;
    const variant = node.variants?.edges?.[0]?.node;
    return {
      id: node.id,
      title: node.title,
      description: node.description,
      imageUrl: node.images?.edges?.[0]?.node?.url,
      variantId: variant?.id ?? '',
      price: variant?.price?.amount ?? '0',
      available: variant?.availableForSale ?? false,
    };
  });
}

function DateTab({
  date,
  selected,
  onPress,
}: {
  date: Date;
  selected: boolean;
  onPress: () => void;
}) {
  const open = isOrderingOpen(date);
  const label = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.dateTab, selected && styles.dateTabSelected, !open && styles.dateTabClosed]}
    >
      <Text style={[styles.dateTabText, selected && styles.dateTabTextSelected]}>
        {label}
      </Text>
      {!open && <Text style={styles.closedBadge}>Closed</Text>}
    </TouchableOpacity>
  );
}

function MealCard({ meal, deliveryDate }: { meal: Meal; deliveryDate: string }) {
  const addItem = useCartStore((s) => s.addItem);
  const items = useCartStore((s) => s.items);
  const cartQty = items.find(
    (i) => i.variantId === meal.variantId && i.deliveryDate === deliveryDate
  )?.quantity ?? 0;
  const open = isOrderingOpen(new Date(deliveryDate.replace(/-/g, '/')));

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push({ pathname: '/(tabs)/menu/[id]', params: { id: meal.id, deliveryDate } })}
      activeOpacity={0.85}
    >
      {meal.imageUrl ? (
        <Image source={{ uri: meal.imageUrl }} style={styles.cardImage} />
      ) : (
        <View style={[styles.cardImage, styles.cardImagePlaceholder]}>
          <Text style={{ fontSize: 40 }}>🍽️</Text>
        </View>
      )}
      <View style={styles.cardBody}>
        <Text style={styles.cardTitle} numberOfLines={2}>{meal.title}</Text>
        <Text style={styles.cardDesc} numberOfLines={2}>{meal.description}</Text>
        <View style={styles.cardFooter}>
          <Text style={styles.cardPrice}>${meal.price}</Text>
          {open && meal.available ? (
            <TouchableOpacity
              style={styles.addBtn}
              onPress={() =>
                addItem({
                  variantId: meal.variantId,
                  productId: meal.id,
                  title: meal.title,
                  deliveryDate,
                  price: meal.price,
                  imageUrl: meal.imageUrl,
                })
              }
            >
              <Text style={styles.addBtnText}>
                {cartQty > 0 ? `+  (${cartQty})` : '+ Add'}
              </Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.closedChip}>
              <Text style={styles.closedChipText}>
                {!open ? 'Order closed' : 'Sold out'}
              </Text>
            </View>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function MenuScreen() {
  const dates = getAvailableDeliveryDates(5);
  const [selectedDate, setSelectedDate] = useState(dates[0]);
  const dateKey = formatDateKey(selectedDate);

  const { data, isLoading, isError } = useQuery({
    queryKey: ['menu', dateKey],
    queryFn: async () => {
      const { data } = await shopifyClient.request(MENU_QUERY, {
        variables: { tag: `delivery_date:${dateKey}` },
      });
      return parseMeals(data);
    },
    enabled: !!selectedDate,
  });

  const cutoff = getCutoffDate(selectedDate);
  const open = isOrderingOpen(selectedDate);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Daily Menu</Text>
        <Text style={styles.headerSub}>Min. 2 meals per day</Text>
      </View>

      {/* Date tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.dateTabs}
        contentContainerStyle={{ paddingHorizontal: Spacing.md, gap: Spacing.sm }}
      >
        {dates.map((d) => (
          <DateTab
            key={formatDateKey(d)}
            date={d}
            selected={formatDateKey(d) === dateKey}
            onPress={() => setSelectedDate(d)}
          />
        ))}
      </ScrollView>

      {/* Cutoff info */}
      {open && (
        <View style={styles.cutoffBanner}>
          <Text style={styles.cutoffText}>
            Order by {cutoff.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}{' '}
            at 2 PM
          </Text>
        </View>
      )}

      {/* Meals */}
      {isLoading ? (
        <ActivityIndicator style={{ marginTop: Spacing.xxl }} color={Colors.primary} />
      ) : isError ? (
        <Text style={styles.errorText}>Failed to load menu. Please try again.</Text>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(m) => m.id}
          renderItem={({ item }) => (
            <MealCard meal={item} deliveryDate={dateKey} />
          )}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No meals available for this date.</Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xs,
  },
  headerTitle: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.textPrimary },
  headerSub: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  dateTabs: { maxHeight: 60, marginBottom: Spacing.xs },
  dateTab: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  dateTabSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  dateTabClosed: { opacity: 0.55 },
  dateTabText: { fontSize: FontSize.sm, color: Colors.textPrimary, fontWeight: '500' },
  dateTabTextSelected: { color: '#fff' },
  closedBadge: {
    fontSize: 9,
    backgroundColor: Colors.error,
    color: '#fff',
    borderRadius: 4,
    paddingHorizontal: 4,
    paddingVertical: 1,
    overflow: 'hidden',
  },
  cutoffBanner: {
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
    backgroundColor: Colors.primaryLight,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  cutoffText: { fontSize: FontSize.xs, color: Colors.primary, fontWeight: '500' },
  list: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.xxl, gap: Spacing.md },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    overflow: 'hidden',
    flexDirection: 'row',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
  },
  cardImage: { width: 100, height: 100 },
  cardImagePlaceholder: {
    backgroundColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardBody: { flex: 1, padding: Spacing.md, justifyContent: 'space-between' },
  cardTitle: { fontSize: FontSize.md, fontWeight: '600', color: Colors.textPrimary },
  cardDesc: { fontSize: FontSize.xs, color: Colors.textSecondary, marginTop: 2 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: Spacing.sm },
  cardPrice: { fontSize: FontSize.md, fontWeight: '700', color: Colors.primary },
  addBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  addBtnText: { color: '#fff', fontSize: FontSize.sm, fontWeight: '600' },
  closedChip: {
    backgroundColor: Colors.disabled,
    borderRadius: Radius.full,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
  },
  closedChipText: { color: Colors.textSecondary, fontSize: FontSize.sm },
  emptyText: { textAlign: 'center', color: Colors.textSecondary, marginTop: Spacing.xxl },
  errorText: { textAlign: 'center', color: Colors.error, marginTop: Spacing.xxl },
});
