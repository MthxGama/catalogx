import type { Metadata } from 'next';
import Link from 'next/link';
import { createServerSupabaseClient } from '@/src/lib/supabase-server';
import { getStoreBundle } from '@/src/lib/store-data';
import ProductCard from '@/src/components/ProductCard';
import type { Product } from '@/src/types/database';

interface CategoriaPageProps {
  params: Promise<{ nome: string }>;
}

export async function generateMetadata({
  params,
}: CategoriaPageProps): Promise<Metadata> {
  const { nome } = await params;
  const categoriaNome = decodeURIComponent(nome);
  return {
    title: categoriaNome,
    description: `Explore os produtos da categoria ${categoriaNome}.`,
  };
}

export default async function CategoriaPage({ params }: CategoriaPageProps) {
  const { nome } = await params;
  const categoriaNome = decodeURIComponent(nome);

  const [bundle, supabase] = await Promise.all([
    getStoreBundle(),
    createServerSupabaseClient(),
  ]);

  let produtos: Product[] = [];

  if (supabase && categoriaNome) {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .ilike('categoria', categoriaNome)
      .eq('status', 'ativo')
      .order('title', { ascending: true });

    if (error) {
      console.error('Erro ao buscar produtos da categoria:', error);
    } else if (data) {
      produtos = data as Product[];
    }
  }

  return (
    <div className="text-gray-800 font-sans pt-10 pb-20">
      <div className="max-w-[1500px] mx-auto px-4 lg:px-[5%] space-y-8">
        <div>
          <Link
            href="/"
            className="text-sm font-semibold hover:underline mb-2 inline-block"
            style={{ color: bundle.corPrincipal }}
          >
            ← Voltar para o início
          </Link>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">
            {categoriaNome}
          </h1>
          <p className="text-gray-500 mt-1 text-sm">
            {produtos.length}{' '}
            {produtos.length === 1 ? 'produto encontrado' : 'produtos encontrados'}
          </p>
        </div>

        {produtos.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-xs space-y-4">
            <p className="text-gray-500">
              Nenhum produto encontrado nesta categoria no momento.
            </p>
            <Link
              href="/catalogo"
              style={{ backgroundColor: bundle.corPrincipal }}
              className="inline-block text-white text-xs font-bold uppercase px-6 py-3 rounded-xl hover:brightness-110 transition-all"
            >
              Ver catálogo completo
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {produtos.map((p) => (
              <ProductCard key={p.id} produto={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
