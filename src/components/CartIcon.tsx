'use client';

import { useSyncExternalStore } from 'react';
import { useCartStore } from '@/src/store/CartStore';
import { useStore } from '@/src/components/StoreProvider';

const emptySubscribe = () => () => {};

export default function CartIcon() {
  const { getTotalItems, openCart } = useCartStore();
  const { corPrincipal } = useStore();
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const totalItems = isClient ? getTotalItems() : 0;

  return (
    <button
      type="button"
      onClick={openCart}
      className="relative p-2 text-gray-700 hover:text-black transition-colors cursor-pointer flex items-center justify-center"
      title="Abrir carrinho"
      aria-label={`Abrir sacola de orçamento (${totalItems} itens)`}
    >
      <svg className="w-6 h-6 md:w-7 md:h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
        />
      </svg>

      {totalItems > 0 && (
        <span
          style={{ backgroundColor: corPrincipal }}
          className="absolute top-0 right-0 md:-right-1 md:-top-1 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full shadow-sm border-2 border-white animate-pop-in"
        >
          {totalItems}
        </span>
      )}
    </button>
  );
}
