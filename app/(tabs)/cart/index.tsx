import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCartStore } from '../../../store/cart';
import { splitCartByDate, validateCartGroups, getCartTotal, DayGroup } from '../../../lib/cart-split';
import { parseDateKey } from '../../../lib/cutoff';
import { Colors, FontSize, Spacing, Radius } from '../../../constants/theme';

function GroupHeader({ group }: { group: DayGroup }) {
  const date = parseDateKey(group.deliveryDate);
  const label = date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
  const mealCount = group.items.reduce((s, i) => s + i.quantity, 0);
  return (
    <View style={styles.groupHeader}>
      <Text style={styles.groupDate}>{label}</Text>
      <Text style={styles.groupCount}>{mealCount} meal{mealCount !== 1 ? 's' : ''}</Text>
    </View>
  );
}

function CartItemRow({
  item,
  onIncrease,
  onDecrease,
  onRemove,
}: {
  item: ReturnType<typeof useCartStore.getState>['items'][0];
  onIncrease: () => void;
  onDecrease: () => void;
  onRemove: () => void;
}) {
  return (
    <View style={styles.itemRow}>
      {item.imageUrl ? (
        <Image source={{ uri: item.imageUrl }} style={styles.itemImage} />
      ) : (
        <View style={[styles.itemImage, styles.itemImagePlaceholder]}>
          <Text>🍽️</Text>
        </View>
      )}
      <View style={styles.itemInfo}>
        <Text style={styles.itemTitle} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.itemPrice}>${(parseFloat(item.price) * item.quantity).toFixed(2)}</Text>
      </View>
      <View style={styles.qtyRow}>
        <TouchableOpacity style={styles.qtyBtn} onPress={onDecrease}>
          <Text style={styles.qtyBtnText}>−</Text>
        </TouchableOpacity>
        <Text style={styles.qtyValue}>{item.quantity}</Text>
        <TouchableOpacity style={styles.qtyBtn} onPress={onIncrease}>
          <Text style={styles.qtyBtnText}>+</Text>
        </TouchableOpacity>
      </View>
      <TouchableOpacity onPress={onRemove} style={styles.removeBtn}>
        <Text style={styles.removeBtnText}>✕</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function CartScreen() {
  const items = useCartStore((s) => s.items);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const removeItem = useCartStore((s) => s.removeItem);

  const groups = splitCartByDate(items);
  const errors = validateCartGroups(groups);
  const total = getCartTotal(groups);

  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Cart</Text>
        </View>
        <View style={styles.empty}>
          <Text style={styles.emptyEmoji}>🛒</Text>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySub}>Browse the daily menu to add meals.</Text>
          <TouchableOpacity
            style={styles.browseBtn}
            onPress={() => router.push('/(tabs)/menu')}
          >
            <Text style={styles.browseBtnText}>Browse Menu</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Cart</Text>
      </View>

      <FlatList
        data={groups}
        keyExtractor={(g) => g.deliveryDate}
        renderItem={({ item: group }) => (
          <View style={styles.group}>
            <GroupHeader group={group} />
            {group.items.map((item) => (
              <CartItemRow
                key={`${item.variantId}-${item.deliveryDate}`}
                item={item}
                onIncrease={() =>
                  updateQuantity(item.variantId, item.deliveryDate, item.quantity + 1)
                }
                onDecrease={() =>
                  updateQuantity(item.variantId, item.deliveryDate, item.quantity - 1)
                }
                onRemove={() => removeItem(item.variantId, item.deliveryDate)}
              />
            ))}
          </View>
        )}
        contentContainerStyle={styles.list}
        ListFooterComponent={
          <View style={styles.footer}>
            {errors.length > 0 && (
              <View style={styles.errorBox}>
                {errors.map((e, i) => (
                  <Text key={i} style={styles.errorText}>⚠ {e}</Text>
                ))}
              </View>
            )}
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total ({groups.length} order{groups.length !== 1 ? 's' : ''})</Text>
              <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
            </View>
            <TouchableOpacity
              style={[styles.checkoutBtn, errors.length > 0 && styles.checkoutBtnDisabled]}
              disabled={errors.length > 0}
              onPress={() => router.push('/(tabs)/cart/checkout')}
            >
              <Text style={styles.checkoutBtnText}>Proceed to Checkout</Text>
            </TouchableOpacity>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: Spacing.md, paddingVertical: Spacing.md },
  headerTitle: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.textPrimary },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xl,
  },
  emptyEmoji: { fontSize: 64 },
  emptyTitle: { fontSize: FontSize.lg, fontWeight: '600', color: Colors.textPrimary },
  emptySub: { fontSize: FontSize.sm, color: Colors.textSecondary, textAlign: 'center' },
  browseBtn: {
    marginTop: Spacing.md,
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.xl,
    paddingVertical: Spacing.md,
  },
  browseBtnText: { color: '#fff', fontWeight: '600', fontSize: FontSize.md },
  list: { paddingHorizontal: Spacing.md, paddingBottom: 100, gap: Spacing.md },
  group: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    overflow: 'hidden',
  },
  groupHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    backgroundColor: Colors.primaryLight,
  },
  groupDate: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.primary },
  groupCount: { fontSize: FontSize.xs, color: Colors.primary },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    gap: Spacing.sm,
  },
  itemImage: { width: 56, height: 56, borderRadius: Radius.sm },
  itemImagePlaceholder: {
    backgroundColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemInfo: { flex: 1 },
  itemTitle: { fontSize: FontSize.sm, fontWeight: '500', color: Colors.textPrimary },
  itemPrice: { fontSize: FontSize.sm, color: Colors.primary, marginTop: 2, fontWeight: '600' },
  qtyRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  qtyBtnText: { fontSize: FontSize.lg, color: Colors.primary, fontWeight: '600', lineHeight: 24 },
  qtyValue: { fontSize: FontSize.md, fontWeight: '600', minWidth: 20, textAlign: 'center' },
  removeBtn: { padding: Spacing.xs },
  removeBtnText: { color: Colors.textSecondary, fontSize: FontSize.sm },
  footer: { gap: Spacing.md, marginTop: Spacing.sm },
  errorBox: {
    backgroundColor: '#FEF3CD',
    borderRadius: Radius.md,
    padding: Spacing.md,
    gap: Spacing.xs,
  },
  errorText: { color: '#92400E', fontSize: FontSize.sm },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.xs,
  },
  totalLabel: { fontSize: FontSize.md, color: Colors.textSecondary },
  totalValue: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.textPrimary },
  checkoutBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  checkoutBtnDisabled: { opacity: 0.45 },
  checkoutBtnText: { color: '#fff', fontSize: FontSize.md, fontWeight: '600' },
});
