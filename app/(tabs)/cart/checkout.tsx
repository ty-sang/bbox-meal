import { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCartStore } from '../../../store/cart';
import { splitCartByDate, getCartTotal } from '../../../lib/cart-split';
import { parseDateKey } from '../../../lib/cutoff';
import { createOrders } from '../../../lib/api';
import { Colors, FontSize, Spacing, Radius } from '../../../constants/theme';

export default function CheckoutScreen() {
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clearCart);
  const groups = splitCartByDate(items);
  const total = getCartTotal(groups);

  const [name, setName] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [city, setCity] = useState('');
  const [zip, setZip] = useState('');
  const [coupon, setCoupon] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePlaceOrder = async () => {
    if (!name.trim() || !addressLine.trim() || !city.trim()) {
      Alert.alert('Missing info', 'Please fill in all address fields.');
      return;
    }
    setLoading(true);
    try {
      const payload = {
        groups: groups.map((g) => ({
          deliveryDate: g.deliveryDate,
          items: g.items.map((i) => ({
            variantId: i.variantId,
            quantity: i.quantity,
            mealTitle: i.title,
          })),
        })),
        addressId: `${name}|${addressLine}|${city}|${zip}`,
        discountCode: coupon.trim() || undefined,
      };
      const { orderIds } = await createOrders(payload);
      clearCart();
      Alert.alert(
        'Order placed!',
        `${orderIds.length} order${orderIds.length !== 1 ? 's' : ''} created successfully.`,
        [{ text: 'View Orders', onPress: () => router.replace('/(tabs)/orders') }]
      );
    } catch (err: any) {
      Alert.alert('Order failed', err.message ?? 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Checkout</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        {/* Order summary */}
        <Text style={styles.sectionTitle}>Order Summary</Text>
        {groups.map((g) => {
          const date = parseDateKey(g.deliveryDate);
          const label = date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
          return (
            <View key={g.deliveryDate} style={styles.summaryCard}>
              <Text style={styles.summaryDate}>{label}</Text>
              {g.items.map((i) => (
                <View key={i.variantId} style={styles.summaryRow}>
                  <Text style={styles.summaryItem} numberOfLines={1}>{i.quantity}× {i.title}</Text>
                  <Text style={styles.summaryPrice}>
                    ${(parseFloat(i.price) * i.quantity).toFixed(2)}
                  </Text>
                </View>
              ))}
            </View>
          );
        })}

        {/* Delivery address */}
        <Text style={styles.sectionTitle}>Delivery Address</Text>
        <View style={styles.formCard}>
          <TextInput
            style={styles.input}
            placeholder="Full name"
            placeholderTextColor={Colors.textSecondary}
            value={name}
            onChangeText={setName}
          />
          <TextInput
            style={styles.input}
            placeholder="Street address"
            placeholderTextColor={Colors.textSecondary}
            value={addressLine}
            onChangeText={setAddressLine}
          />
          <View style={styles.row}>
            <TextInput
              style={[styles.input, { flex: 2, marginRight: Spacing.sm }]}
              placeholder="City"
              placeholderTextColor={Colors.textSecondary}
              value={city}
              onChangeText={setCity}
            />
            <TextInput
              style={[styles.input, { flex: 1 }]}
              placeholder="ZIP"
              placeholderTextColor={Colors.textSecondary}
              value={zip}
              onChangeText={setZip}
              keyboardType="number-pad"
            />
          </View>
        </View>

        {/* Coupon */}
        <Text style={styles.sectionTitle}>Coupon Code</Text>
        <View style={styles.formCard}>
          <TextInput
            style={styles.input}
            placeholder="Enter coupon code (optional)"
            placeholderTextColor={Colors.textSecondary}
            value={coupon}
            onChangeText={setCoupon}
            autoCapitalize="characters"
          />
        </View>

        {/* Total */}
        <View style={styles.totalCard}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>
              Subtotal ({groups.length} order{groups.length !== 1 ? 's' : ''})
            </Text>
            <Text style={styles.totalValue}>${total.toFixed(2)}</Text>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.placeBtn, loading && styles.placeBtnDisabled]}
          onPress={handlePlaceOrder}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.placeBtnText}>Place Order · ${total.toFixed(2)}</Text>
          )}
        </TouchableOpacity>
      </View>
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
  scroll: { paddingHorizontal: Spacing.md, paddingBottom: Spacing.xxl, gap: Spacing.sm },
  sectionTitle: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginTop: Spacing.md,
  },
  summaryCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.xs,
  },
  summaryDate: { fontSize: FontSize.sm, fontWeight: '600', color: Colors.primary, marginBottom: 2 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  summaryItem: { fontSize: FontSize.sm, color: Colors.textPrimary, flex: 1, marginRight: Spacing.sm },
  summaryPrice: { fontSize: FontSize.sm, color: Colors.textSecondary, fontWeight: '500' },
  formCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  input: {
    backgroundColor: Colors.background,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: Radius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    fontSize: FontSize.md,
    color: Colors.textPrimary,
  },
  row: { flexDirection: 'row' },
  totalCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    padding: Spacing.md,
    marginTop: Spacing.sm,
  },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between' },
  totalLabel: { fontSize: FontSize.md, color: Colors.textSecondary },
  totalValue: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.textPrimary },
  footer: {
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  placeBtn: {
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  placeBtnDisabled: { opacity: 0.5 },
  placeBtnText: { color: '#fff', fontSize: FontSize.md, fontWeight: '600' },
});
