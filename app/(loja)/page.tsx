'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';
import Link from 'next/link';

export default function HomePublica() {
  const [loading, setLoading] = useState(true);
  const [storeName, setStoreName] = useState('Meu Catálogo');
  const [banners, setBanners] = useState<string[]>([]);
  const [bannerAtual, setBannerAtual] = useState(0);
  
  const [categorias, setCategorias] = useState<any[]>([]);
  const [produtos, setProdutos] = useState<any[]>([]);

  useEffect(() => {
    const fetchHomeData = async () => {
      setLoading(true);

      // 1. Busca Configurações da Loja (Nome e Banners Dinâmicos)
      const { data: settings, error: settingsError } = await supabase
        .from('store_settings')
        .select('*')
        .limit(1)
        .maybeSingle();

      if (settingsError) {
        console.error('Erro ao buscar store_settings. O RLS pode estar bloqueando:', settingsError);
      }

      if (settings) {
        setStoreName(settings.nome_loja || 'Meu Catálogo');
        
        if (Array.isArray(settings.banners) && settings.banners.length > 0) {
          setBanners(settings.banners);
        } else if (typeof settings.banners === 'string') {
          try {
            const parsedBanners = JSON.parse(settings.banners);
            if (Array.isArray(parsedBanners) && parsedBanners.length > 0) {
              setBanners(parsedBanners);
            }
          } catch (e) {
            console.error('Erro ao ler formato dos banners:', e);
          }
        }
      }

      // 2. Busca Categorias
      const { data: cats } = await supabase.from('categories').select('*').order('nome');
      if (cats) setCategorias(cats);

      // 3. Busca Produtos Ativos
      const { data: prods } = await supabase.from('products').select('*').eq('status', 'ativo').limit(18);
      if (prods) setProdutos(prods);

      setLoading(false);
    };

    fetchHomeData();
  }, []);

  // Efeito para rotacionar o carrossel automaticamente a cada 5 segundos
  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setBannerAtual((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const formatarMoeda = (valor: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-emerald-500 border-solid"></div>
      </div>
    );
  }

  const sessao1 = produtos.slice(0, 6);
  const sessao2 = produtos.slice(6, 12);
  const sessao3 = produtos.slice(12, 18);

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-gray-800 font-sans">
      
      {/* BANNER DINÂMICO (Espaçamento superior ajustado para colar no cabeçalho) */}
      <section className="max-w-[1500px] mx-auto px-4 lg:px-[5%] pt-4">
        <div className="w-full h-72 md:h-96 rounded-2xl overflow-hidden shadow-md relative bg-gray-900">
          
          {banners.length > 0 ? (
            banners.map((url, index) => (
              <div 
                key={index} 
                className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                  index === bannerAtual ? 'opacity-100 z-10' : 'opacity-0 z-0'
                }`}
              >
                <img src={url} alt={`Banner ${index + 1}`} className="w-full h-full object-cover" />
              </div>
            ))
          ) : (
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-800 to-teal-900 flex items-center justify-center text-white p-8 text-center">
              <div>
                <h1 className="text-3xl md:text-4xl font-black tracking-tight mb-2">Bem-vindo à {storeName}</h1>
                <p className="text-emerald-200 text-sm">Confira nossas novidades e ofertas exclusivas abaixo.</p>
              </div>
            </div>
          )}

          {banners.length > 1 && (
            <div className="absolute bottom-4 left-0 right-0 z-20 flex justify-center gap-2">
              {banners.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setBannerAtual(index)}
                  className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${
                    index === bannerAtual ? 'bg-white w-6' : 'bg-white/50'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* CONTEÚDO DE PRODUTOS E PRATELEIRAS */}
      <main className="max-w-[1500px] mx-auto px-4 lg:px-[5%] py-10 space-y-12">
        
        {/* SESSÃO 1: Destaques */}
        {sessao1.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-gray-900 tracking-tight">Destaques</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {sessao1.map((p) => (
                <Link 
                  key={p.id} 
                  href={`/produto/${p.id}`} 
                  className="bg-white rounded-xl border border-gray-100 p-3 shadow-2xs hover:shadow-md transition-shadow flex flex-col justify-between group cursor-pointer"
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
                    <h3 className="text-xs font-bold text-gray-800 line-clamp-2 group-hover:text-emerald-600 transition-colors">{p.title}</h3>
                  </div>
                  <div className="mt-3 pt-2 border-t border-gray-50">
                    {p.preco_promocional && p.price && p.price > p.preco_promocional ? (
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[11px] text-gray-400 line-through">
                            {formatarMoeda(p.price)}
                          </span>
                          <span className="bg-[#ccff00] text-black font-black text-[10px] px-1.5 py-0.5 rounded shadow-2xs">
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
          </section>
        )}

        {/* SESSÃO 2: Ofertas Especiais */}
        {sessao2.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-gray-900 tracking-tight">Ofertas Especiais</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {sessao2.map((p) => (
                <Link 
                  key={p.id} 
                  href={`/produto/${p.id}`} 
                  className="bg-white rounded-xl border border-gray-100 p-3 shadow-2xs hover:shadow-md transition-shadow flex flex-col justify-between group cursor-pointer"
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
                    <h3 className="text-xs font-bold text-gray-800 line-clamp-2 group-hover:text-emerald-600 transition-colors">{p.title}</h3>
                  </div>
                  <div className="mt-3 pt-2 border-t border-gray-50">
                    {p.preco_promocional && p.price && p.price > p.preco_promocional ? (
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[11px] text-gray-400 line-through">
                            {formatarMoeda(p.price)}
                          </span>
                          <span className="bg-[#ccff00] text-black font-black text-[10px] px-1.5 py-0.5 rounded shadow-2xs">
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
          </section>
        )}

        {/* SESSÃO 3: Lançamentos */}
        {sessao3.length > 0 && (
          <section className="space-y-4">
            <h2 className="text-xl font-bold text-gray-900 tracking-tight">Lançamentos</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {sessao3.map((p) => (
                <Link 
                  key={p.id} 
                  href={`/produto/${p.id}`} 
                  className="bg-white rounded-xl border border-gray-100 p-3 shadow-2xs hover:shadow-md transition-shadow flex flex-col justify-between group cursor-pointer"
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
                    <h3 className="text-xs font-bold text-gray-800 line-clamp-2 group-hover:text-emerald-600 transition-colors">{p.title}</h3>
                  </div>
                  <div className="mt-3 pt-2 border-t border-gray-50">
                    {p.preco_promocional && p.price && p.price > p.preco_promocional ? (
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-[11px] text-gray-400 line-through">
                            {formatarMoeda(p.price)}
                          </span>
                          <span className="bg-[#ccff00] text-black font-black text-[10px] px-1.5 py-0.5 rounded shadow-2xs">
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
          </section>
        )}

      </main>
    </div>
  );
}