import Link from 'next/link';
import { createServerSupabaseClient } from '@/src/lib/supabase-server';
import { getStoreBundle } from '@/src/lib/store-data';
import HeroCarousel from '@/src/components/HeroCarousel';
import ProductCard from '@/src/components/ProductCard';
import type { Product } from '@/src/types/database';

export default async function HomePublica() {
  const [bundle, supabase] = await Promise.all([
    getStoreBundle(),
    createServerSupabaseClient(),
  ]);

  let produtos: Product[] = [];

  if (supabase) {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('status', 'ativo')
      .order('created_at', { ascending: false })
      .limit(18);

    if (error) {
      console.error('Erro ao buscar produtos da vitrine:', error);
    } else if (data) {
      produtos = data as Product[];
    }
  }

  const sessoes = [
    { titulo: 'Destaques', itens: produtos.slice(0, 6) },
    { titulo: 'Ofertas Especiais', itens: produtos.slice(6, 12) },
    { titulo: 'Lançamentos', itens: produtos.slice(12, 18) },
  ].filter((s) => s.itens.length > 0);

  return (
    <div className="text-gray-800 font-sans pb-16">
      <HeroCarousel
        banners={bundle.banners}
        storeName={bundle.nomeLoja}
        corPrincipal={bundle.corPrincipal}
      />

      <div className="max-w-[1500px] mx-auto px-4 lg:px-[5%] py-10 space-y-12">
        {sessoes.length === 0 ? (
          <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-xs space-y-3">
            <h2 className="text-lg font-bold text-gray-800">
              Catálogo em preparação
            </h2>
            <p className="text-sm text-gray-500">
              Ainda não há produtos ativos cadastrados para exibição.
            </p>
          </div>
        ) : (
          sessoes.map((sessao) => (
            <section key={sessao.titulo} className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-gray-900 tracking-tight">
                  {sessao.titulo}
                </h2>
                <Link
                  href="/catalogo"
                  className="text-xs font-bold uppercase tracking-wider hover:underline"
                  style={{ color: bundle.corPrincipal }}
                >
                  Ver tudo →
                </Link>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {sessao.itens.map((p) => (
                  <ProductCard key={p.id} produto={p} />
                ))}
              </div>
            </section>
          ))
        )}
      </div>
    </div>
  );
}
