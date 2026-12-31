import type { Metadata } from 'next';
import Link from 'next/link';
import { createServerSupabaseClient } from '@/src/lib/supabase-server';
import { getStoreBundle } from '@/src/lib/store-data';
import ProductCard from '@/src/components/ProductCard';
import type { Product } from '@/src/types/database';

const PAGE_SIZE = 24;

interface CatalogoPageProps {
  searchParams: Promise<{
    busca?: string;
    categoria?: string;
    pagina?: string;
  }>;
}

export async function generateMetadata({
  searchParams,
}: CatalogoPageProps): Promise<Metadata> {
  const { busca, categoria } = await searchParams;
  if (busca) {
    return { title: `Busca: ${busca}` };
  }
  if (categoria) {
    return { title: categoria };
  }
  return { title: 'Catálogo' };
}

export default async function CatalogoPage({ searchParams }: CatalogoPageProps) {
  const params = await searchParams;
  const termoBusca = params.busca?.trim() || '';
  const categoriaAtiva = params.categoria?.trim() || '';
  const paginaAtual = Math.max(1, Number.parseInt(params.pagina || '1', 10) || 1);

  const [bundle, supabase] = await Promise.all([
    getStoreBundle(),
    createServerSupabaseClient(),
  ]);

  let produtos: Product[] = [];
  let totalCount = 0;

  if (supabase) {
    const from = (paginaAtual - 1) * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;

    let query = supabase
      .from('products')
      .select('*', { count: 'exact' })
      .eq('status', 'ativo')
      .order('title', { ascending: true });

    if (categoriaAtiva) {
      query = query.ilike('categoria', categoriaAtiva);
    }

    if (termoBusca) {
      const escaped = termoBusca.replace(/[%_,()]/g, '');
      if (escaped) {
        query = query.or(
          `title.ilike.%${escaped}%,sku.ilike.%${escaped}%,categoria.ilike.%${escaped}%`
        );
      }
    }

    const { data, count, error } = await query.range(from, to);

    if (error) {
      console.error('Erro ao buscar produtos no catálogo:', error);
    } else if (data) {
      produtos = data as Product[];
      totalCount = count ?? data.length;
    }
  }

  const totalPaginas = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const buildFilterHref = (nextCategoria: string, nextPage = 1) => {
    const qs = new URLSearchParams();
    if (termoBusca) qs.set('busca', termoBusca);
    if (nextCategoria) qs.set('categoria', nextCategoria);
    if (nextPage > 1) qs.set('pagina', String(nextPage));
    const queryStr = qs.toString();
    return queryStr ? `/catalogo?${queryStr}` : '/catalogo';
  };

  return (
    <div className="max-w-[1500px] mx-auto px-4 lg:px-[5%] py-8 flex flex-col md:flex-row gap-8">
      {/* Barra Lateral de Filtros Dinâmicos */}
      <aside className="w-full md:w-64 shrink-0">
        <div className="bg-white p-5 rounded-xl shadow-xs border border-gray-200 sticky top-28">
          <h2 className="text-sm font-black text-gray-900 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">
            Categorias
          </h2>
          <div className="space-y-1.5">
            <Link
              href={buildFilterHref('')}
              style={
                categoriaAtiva === ''
                  ? { backgroundColor: bundle.corPrincipal, color: '#ffffff' }
                  : undefined
              }
              className={`block w-full text-left px-3 py-2 rounded-lg text-sm font-bold transition-colors ${
                categoriaAtiva === ''
                  ? ''
                  : 'text-gray-600 hover:bg-gray-100'
              }`}
            >
              Todos os Produtos
            </Link>

            {bundle.categories.map((cat) => {
              const isSelected =
                categoriaAtiva.toLowerCase() === cat.nome.toLowerCase();
              return (
                <Link
                  key={cat.id}
                  href={buildFilterHref(cat.nome)}
                  style={
                    isSelected
                      ? { backgroundColor: bundle.corPrincipal, color: '#ffffff' }
                      : undefined
                  }
                  className={`block w-full text-left px-3 py-2 rounded-lg text-sm font-bold transition-colors ${
                    isSelected ? '' : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {cat.nome}
                </Link>
              );
            })}
          </div>
        </div>
      </aside>

      {/* Grade de Produtos */}
      <section className="flex-1 min-w-0">
        <div className="mb-6 flex flex-wrap justify-between items-center gap-3">
          <div>
            <h1 className="text-2xl font-black text-gray-900 tracking-tight">
              {termoBusca
                ? `Resultados para "${termoBusca}"`
                : categoriaAtiva || 'Nosso Catálogo'}
            </h1>
            {(termoBusca || categoriaAtiva) && (
              <Link
                href="/catalogo"
                className="text-xs font-bold hover:underline mt-1 inline-block"
                style={{ color: bundle.corPrincipal }}
              >
                Limpar filtros
              </Link>
            )}
          </div>
          <span className="text-sm font-bold text-gray-400">
            {totalCount} {totalCount === 1 ? 'produto' : 'produtos'}
          </span>
        </div>

        {produtos.length > 0 ? (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {produtos.map((produto) => (
                <ProductCard key={produto.id} produto={produto} />
              ))}
            </div>

            {totalPaginas > 1 && (
              <nav
                aria-label="Paginação do catálogo"
                className="mt-10 flex justify-center items-center gap-2"
              >
                {paginaAtual > 1 && (
                  <Link
                    href={buildFilterHref(categoriaAtiva, paginaAtual - 1)}
                    className="px-4 py-2 rounded-lg border border-gray-200 bg-white text-sm font-bold text-gray-700 hover:bg-gray-50"
                  >
                    ← Anterior
                  </Link>
                )}
                <span className="text-xs font-bold text-gray-500 px-3">
                  Página {paginaAtual} de {totalPaginas}
                </span>
                {paginaAtual < totalPaginas && (
                  <Link
                    href={buildFilterHref(categoriaAtiva, paginaAtual + 1)}
                    className="px-4 py-2 rounded-lg border border-gray-200 bg-white text-sm font-bold text-gray-700 hover:bg-gray-50"
                  >
                    Próxima →
                  </Link>
                )}
              </nav>
            )}
          </>
        ) : (
          <div className="bg-white rounded-xl p-10 text-center border border-gray-200 space-y-3">
            <h3 className="text-lg font-bold text-gray-700">
              Nenhum produto encontrado
            </h3>
            <p className="text-sm text-gray-500">
              Tente limpar os filtros ou buscar por outro termo ou código.
            </p>
            <Link
              href="/catalogo"
              style={{ backgroundColor: bundle.corPrincipal }}
              className="text-white px-6 py-2.5 rounded-lg font-bold text-sm uppercase hover:brightness-110 transition-all inline-block"
            >
              Ver Todos os Produtos
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
