import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useCartStore } from '../../../store/cart';
import { isOrderingOpen } from '../../../lib/cutoff';
import { Colors, FontSize, Spacing, Radius } from '../../../constants/theme';

export default function MealDetailScreen() {
  const { id, deliveryDate, title, description, price, imageUrl, variantId } =
    useLocalSearchParams<{
      id: string;
      deliveryDate: string;
      title: string;
      description: string;
      price: string;
      imageUrl?: string;
      variantId: string;
    }>();

  const addItem = useCartStore((s) => s.addItem);
  const items = useCartStore((s) => s.items);
  const cartQty =
    items.find((i) => i.variantId === variantId && i.deliveryDate === deliveryDate)
      ?.quantity ?? 0;
  const open = isOrderingOpen(new Date((deliveryDate ?? '').replace(/-/g, '/')));

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} style={styles.image} />
        ) : (
          <View style={[styles.image, styles.imagePlaceholder]}>
            <Text style={{ fontSize: 64 }}>🍽️</Text>
          </View>
        )}

        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
          <Text style={styles.backBtnText}>←</Text>
        </TouchableOpacity>

        <View style={styles.body}>
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.dateLabel}>Delivery: {deliveryDate}</Text>
          <Text style={styles.description}>{description}</Text>

          <View style={styles.footer}>
            <Text style={styles.price}>${price}</Text>
            {open ? (
              <TouchableOpacity
                style={styles.addBtn}
                onPress={() => {
                  addItem({
                    variantId,
                    productId: id,
                    title,
                    deliveryDate,
                    price,
                    imageUrl,
                  });
                  router.back();
                }}
              >
                <Text style={styles.addBtnText}>
                  {cartQty > 0 ? `Add Another (${cartQty} in cart)` : 'Add to Cart'}
                </Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.closedChip}>
                <Text style={styles.closedChipText}>Order closed</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  image: { width: '100%', height: 260 },
  imagePlaceholder: {
    backgroundColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backBtn: {
    position: 'absolute',
    top: Spacing.md,
    left: Spacing.md,
    backgroundColor: 'rgba(0,0,0,0.4)',
    borderRadius: Radius.full,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backBtnText: { color: '#fff', fontSize: FontSize.xl },
  body: { padding: Spacing.lg, gap: Spacing.sm },
  title: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.textPrimary },
  dateLabel: { fontSize: FontSize.sm, color: Colors.primary, fontWeight: '500' },
  description: { fontSize: FontSize.md, color: Colors.textSecondary, lineHeight: 24 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
  },
  price: { fontSize: FontSize.xl, fontWeight: '700', color: Colors.primary },
  addBtn: {
    flex: 1,
    marginLeft: Spacing.md,
    backgroundColor: Colors.primary,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  addBtnText: { color: '#fff', fontSize: FontSize.md, fontWeight: '600' },
  closedChip: {
    flex: 1,
    marginLeft: Spacing.md,
    backgroundColor: Colors.disabled,
    borderRadius: Radius.md,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  closedChipText: { color: Colors.textSecondary, fontSize: FontSize.md },
});
