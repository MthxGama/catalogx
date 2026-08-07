'use client';

import { useEffect, useState } from 'react';
import { useCartStore } from '@/src/store/CartStore';
import { supabase } from '@/src/lib/supabase';

export default function CartIcon() {
  const { getTotalItems, openCart } = useCartStore();
  const [mounted, setMounted] = useState(false);
  const [corPrincipal, setCorPrincipal] = useState('#EF4444'); // Cor padrão (Vermelho) caso não carregue

  useEffect(() => {
    // Evita erro de hidratação do Next.js (renderiza o número só depois que a página carregar)
    setMounted(true);

    // Busca a cor principal da loja para pintar a bolinha da notificação dinamicamente
    const fetchColor = async () => {
      const { data } = await supabase
        .from('store_settings')
        .select('cor_principal')
        .limit(1)
        .maybeSingle();

      if (data && data.cor_principal) {
        setCorPrincipal(data.cor_principal);
      }
    };

    fetchColor();
  }, []);

  const totalItems = getTotalItems();

  return (
    <button 
      onClick={openCart}
      className="relative p-2 text-gray-700 hover:text-black transition-colors cursor-pointer flex items-center justify-center"
      title="Abrir carrinho"
    >
      {/* Ícone do Carrinho (SVG) */}
      <svg className="w-6 h-6 md:w-7 md:h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>

      {/* Bolinha de Notificação (Badge) */}
      {mounted && totalItems > 0 && (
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