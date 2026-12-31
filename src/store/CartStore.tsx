import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { buildCartItemKey } from '@/src/lib/format';

export interface CartItem {
  cartKey: string;
  id: string;
  procod: string;
  title: string;
  img_url: string | null;
  price: number | null;
  quantity: number;
  variacoes?: Record<string, string>;
}

export interface AddCartItemInput {
  id: string;
  procod: string;
  title: string;
  img_url: string | null;
  price?: number | null;
  variacoes?: Record<string, string>;
}

interface CartState {
  items: CartItem[];
  isPriceHidden: boolean;
  isOpen: boolean;

  addItem: (item: AddCartItemInput) => void;
  removeItem: (cartKey: string) => void;
  updateQuantity: (cartKey: string, quantity: number) => void;
  clearCart: () => void;
  togglePriceVisibility: (hidden: boolean) => void;

  openCart: () => void;
  closeCart: () => void;

  getTotalItems: () => number;
  getTotalPrice: () => number;
}

function sanitizePrice(price: number | null | undefined): number | null {
  if (typeof price === 'number' && Number.isFinite(price) && price > 0) {
    return price;
  }
  return null;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isPriceHidden: false,
      isOpen: false,

      addItem: (newItem) => {
        const cleanVariacoes =
          newItem.variacoes && Object.keys(newItem.variacoes).length > 0
            ? { ...newItem.variacoes }
            : undefined;
        const cartKey = buildCartItemKey(newItem.id || newItem.procod, cleanVariacoes);
        const safePrice = sanitizePrice(newItem.price);

        set((state) => {
          const existingItem = state.items.find((item) => item.cartKey === cartKey);
          if (existingItem) {
            return {
              items: state.items.map((item) =>
                item.cartKey === cartKey
                  ? { ...item, quantity: item.quantity + 1 }
                  : item
              ),
              isOpen: true,
            };
          }
          return {
            items: [
              ...state.items,
              {
                cartKey,
                id: newItem.id,
                procod: newItem.procod,
                title: newItem.title,
                img_url: newItem.img_url ?? null,
                price: safePrice,
                variacoes: cleanVariacoes,
                quantity: 1,
              },
            ],
            isOpen: true,
          };
        });
      },

      removeItem: (cartKey) => {
        set((state) => ({
          items: state.items.filter((item) => item.cartKey !== cartKey),
        }));
      },

      updateQuantity: (cartKey, quantity) => {
        if (quantity <= 0) {
          set((state) => ({
            items: state.items.filter((item) => item.cartKey !== cartKey),
          }));
          return;
        }
        set((state) => ({
          items: state.items.map((item) =>
            item.cartKey === cartKey ? { ...item, quantity } : item
          ),
        }));
      },

      clearCart: () => set({ items: [] }),
      togglePriceVisibility: (hidden) => set({ isPriceHidden: hidden }),

      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

      getTotalItems: () =>
        get().items.reduce((total, item) => total + item.quantity, 0),
      getTotalPrice: () =>
        get().items.reduce(
          (total, item) => total + (item.price ?? 0) * item.quantity,
          0
        ),
    }),
    {
      name: 'catalogx-cart-storage',
      // Persist only items (never persist isOpen drawer state across reloads)
      partialize: (state) => ({
        items: state.items,
        isPriceHidden: state.isPriceHidden,
      }),
    }
  )
);
