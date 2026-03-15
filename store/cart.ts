import { create } from 'zustand';

export interface CartItem {
  variantId: string;
  productId: string;
  title: string;
  deliveryDate: string; // 'YYYY-MM-DD'
  price: string;        // e.g. "12.00"
  imageUrl?: string;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (variantId: string, deliveryDate: string) => void;
  updateQuantity: (variantId: string, deliveryDate: string, quantity: number) => void;
  clearCart: () => void;
  getItemCount: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],

  addItem: (newItem) => {
    set((state) => {
      const existing = state.items.find(
        (i) => i.variantId === newItem.variantId && i.deliveryDate === newItem.deliveryDate
      );
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.variantId === newItem.variantId && i.deliveryDate === newItem.deliveryDate
              ? { ...i, quantity: i.quantity + 1 }
              : i
          ),
        };
      }
      return { items: [...state.items, { ...newItem, quantity: 1 }] };
    });
  },

  removeItem: (variantId, deliveryDate) => {
    set((state) => ({
      items: state.items.filter(
        (i) => !(i.variantId === variantId && i.deliveryDate === deliveryDate)
      ),
    }));
  },

  updateQuantity: (variantId, deliveryDate, quantity) => {
    if (quantity <= 0) {
      get().removeItem(variantId, deliveryDate);
      return;
    }
    set((state) => ({
      items: state.items.map((i) =>
        i.variantId === variantId && i.deliveryDate === deliveryDate
          ? { ...i, quantity }
          : i
      ),
    }));
  },

  clearCart: () => set({ items: [] }),

  getItemCount: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
}));
