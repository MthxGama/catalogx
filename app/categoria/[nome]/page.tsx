'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';
import { useParams } from 'next/navigation';
import Link from 'next/link';

// Importando o Header e o Footer (ajuste o caminho se a sua pasta components for diferente)
import Header from '@/src/components/Header';
import Footer from '@/src/components/Footer';

export default function CategoriaPage() {
  const params = useParams();
  const categoriaNome = decodeURIComponent(params.nome as string);

  const [produtos, setProdutos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProdutosPorCategoria = async () => {
      setLoading(true);

      const { data, error } = await supabase
        .from('products')
        .select('*')
        .ilike('categoria', categoriaNome)
        .eq('status', 'ativo');

      if (error) {
        console.error('Erro ao buscar produtos da categoria:', error);
      } else if (data) {
        setProdutos(data);
      }

      setLoading(false);
    };

    if (categoriaNome) {
      fetchProdutosPorCategoria();
    }
  }, [categoriaNome]);

  const formatarMoeda = (valor: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
  };

  return (
    <>
      <Header />
      
      <div className="min-h-screen bg-[#F8F9FA] text-gray-800 font-sans pt-10 pb-20">
        <main className="max-w-[1500px] mx-auto px-4 lg:px-[5%] space-y-8">
          
          {/* Cabeçalho da Categoria */}
          <div>
            <Link href="/" className="text-sm text-emerald-600 hover:underline mb-2 inline-block">
              &larr; Voltar para o início
            </Link>
            <h1 className="text-3xl font-black text-gray-900 tracking-tight">
              {categoriaNome}
            </h1>
            <p className="text-gray-500 mt-2">
              {produtos.length} {produtos.length === 1 ? 'produto encontrado' : 'produtos encontrados'}
            </p>
          </div>

          {/* Loading ou Grid de Produtos */}
          {loading ? (
            <div className="flex justify-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-emerald-500 border-solid"></div>
            </div>
          ) : produtos.length === 0 ? (
            <div className="bg-white rounded-2xl p-12 text-center border border-gray-100 shadow-sm">
              <p className="text-gray-500">Nenhum produto encontrado nesta categoria no momento.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {produtos.map((p) => (
                <Link 
                  key={p.id} 
                  href={`/produto/${p.id}`} 
                  className="bg-white rounded-xl border border-gray-100 p-3 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between group cursor-pointer"
                >
                  <div>
                    <div className="relative aspect-square w-full bg-gray-50 rounded-lg mb-3 overflow-hidden">
                      {p.img_url ? (
                        <img 
                          src={p.img_url} 
                          alt={p.title} 
                          className="absolute inset-0 w-full h-full object-cover mix-blend-multiply group-hover:scale-105 transition-transform duration-500" 
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full">
                          <span className="text-xs text-gray-400">Sem foto</span>
                        </div>
                      )}
                    </div>
                    <h3 className="text-xs font-bold text-gray-800 line-clamp-2 group-hover:text-emerald-600 transition-colors">
                      {p.title}
                    </h3>
                  </div>
                  <div className="mt-3 pt-2 border-t border-gray-50">
                    {p.preco_promocional && p.price && p.price > p.preco_promocional ? (
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[11px] text-gray-400 line-through">
                            {formatarMoeda(p.price)}
                          </span>
                          <span className="bg-[#ccff00] text-black font-black text-[10px] px-1.5 py-0.5 rounded shadow-sm">
                            {Math.round(((p.price - p.preco_promocional) / p.price) * 100)}% OFF
                          </span>
                        </div>
                        <span className="text-sm font-black text-gray-900 block">
                          {formatarMoeda(p.preco_promocional)}
                        </span>
                      </div>
                    ) : (
                      <span className="text-sm font-black text-gray-900 block">
                        {p.price ? formatarMoeda(p.price) : 'Sob Consulta'}
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}

        </main>
      </div>

      <Footer />
    </>
  );
}