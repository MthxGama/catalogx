'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase } from '@/src/lib/supabase';
import SearchBar from './SearchBar';
import CartIcon from './CartIcon';
import CartDrawer from './CartDrawer';

export default function Header() {
  // 1. Estados iniciais limpos e estado de loading adicionado
  const [loadingHeader, setLoadingHeader] = useState(true);
  const [logoUrl, setLogoUrl] = useState<string | null>('');
  const [nomeLoja, setNomeLoja] = useState<string>('');
  const [corPrincipal, setCorPrincipal] = useState<string>('#E5E7EB'); // Cor neutra padrão
  
  const [categorias, setCategorias] = useState<any[]>([]);
  const [categoriasAbertas, setCategoriasAbertas] = useState(false);
  const [whatsapp, setWhatsapp] = useState('');

  useEffect(() => {
    const fetchHeaderData = async () => {
      // 1. Configurações da Loja (Logo, Nome e Cor Principal) - usando maybeSingle()
      const { data: settings } = await supabase
        .from('store_settings')
        .select('logo_url, nome_loja, cor_principal')
        .limit(1)
        .maybeSingle();

      if (settings) {
        if (settings.logo_url) setLogoUrl(settings.logo_url);
        if (settings.nome_loja) setNomeLoja(settings.nome_loja);
        if (settings.cor_principal) setCorPrincipal(settings.cor_principal);
      }

      // 2. WhatsApp de Atendimento - usando maybeSingle()
      const { data: contact } = await supabase
        .from('store_contact')
        .select('whatsapp')
        .limit(1)
        .maybeSingle();

      if (contact && contact.whatsapp) {
        setWhatsapp(contact.whatsapp);
      }

      // 3. Categorias cadastradas
      const { data: cats } = await supabase
        .from('categories')
        .select('*')
        .order('nome');

      if (cats) {
        setCategorias(cats);
      }

      // Finaliza o estado de carregamento
      setLoadingHeader(false);
    };

    fetchHeaderData();
  }, []);

  return (
    <>
      {/* CABEÇALHO PRINCIPAL */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-xs">
        
        {/* Linha Superior (Logo, Busca, Carrinho e Fale Conosco) */}
        <div className="w-full max-w-[1500px] mx-auto px-4 lg:px-[5%] py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          
          <Link href="/" title={`Página Inicial - ${nomeLoja || 'Loja'}`}>
            {loadingHeader ? (
              // Esqueleto carregando a Logo
              <div className="w-32 h-10 bg-gray-200 animate-pulse rounded-md"></div>
            ) : logoUrl ? (
              <img 
                src={logoUrl} 
                alt={`Logotipo ${nomeLoja}`} 
                className="h-10 w-auto block object-contain" 
              />
            ) : (
              <h1 className="text-2xl font-black text-gray-900 tracking-tight">
                {nomeLoja || 'Catálogo'}
              </h1>
            )}
          </Link>
          
          {/* Barra de pesquisa central */}
          <div className="w-full md:flex-1 md:max-w-xl md:mx-6">
            <SearchBar />
          </div>

          {/* Ícone da Sacola e Botão Fale Conosco / WhatsApp */}
          <div className="flex items-center gap-4 md:gap-6 w-full md:w-auto justify-between md:justify-end">
            <CartIcon />

            <a 
              href={whatsapp && !loadingHeader ? `https://wa.me/55${whatsapp}?text=Olá,%20vim%20pelo%20catálogo%20e%20gostaria%20de%20atendimento.` : '#'}
              target="_blank"
              rel="noreferrer"
              style={{ backgroundColor: corPrincipal }}
              className={`border-none py-3 px-8 font-extrabold text-xs md:text-sm uppercase rounded-t-lg rounded-bl-lg [clip-path:polygon(0_0,100%_0,100%_calc(100%-12px),calc(100%-12px)_100%,0_100%)] flex items-center justify-center shadow-sm transition-all duration-200 ${
                loadingHeader 
                  ? 'text-transparent animate-pulse pointer-events-none' 
                  : 'text-white cursor-pointer hover:scale-105 hover:brightness-110'
              }`}
            >
              Fale Conosco
            </a>
          </div>

        </div>

        {/* Linha Inferior: Barra de Categorias Alinhada ao Container Principal */}
        <div className="border-t border-gray-100 bg-gray-50/50">
          <div className="w-full max-w-[1500px] mx-auto px-4 lg:px-[5%] flex items-center gap-6 overflow-x-auto py-2.5 no-scrollbar text-xs font-bold text-gray-600">
            
            {/* Botão Gatilho da Gaveta de Categorias */}
            <button 
              onClick={() => setCategoriasAbertas(true)}
              className="flex items-center gap-2 text-gray-900 bg-white border border-gray-200 hover:bg-gray-100 px-3 py-1.5 rounded-lg shrink-0 transition-colors shadow-2xs cursor-pointer"
            >
              <svg className="w-4 h-4" style={{ color: loadingHeader ? '#9CA3AF' : corPrincipal }} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              <span>Todas as Categorias</span>
            </button>

            {/* Divisor vertical sutil */}
            <div className="h-4 w-px bg-gray-200 shrink-0"></div>

            {/* Lista de Categorias Lado a Lado */}
            <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
              {loadingHeader ? (
                // Esqueleto para as categorias
                <div className="flex gap-4">
                  <div className="w-16 h-4 bg-gray-200 animate-pulse rounded"></div>
                  <div className="w-20 h-4 bg-gray-200 animate-pulse rounded"></div>
                  <div className="w-24 h-4 bg-gray-200 animate-pulse rounded"></div>
                </div>
              ) : (
                categorias.map((cat) => (
                  <Link 
                    key={cat.id} 
                    href={`/categoria/${encodeURIComponent(cat.nome)}`}
                    className="hover:opacity-75 whitespace-nowrap transition-colors"
                    style={{ '--hover-color': corPrincipal } as React.CSSProperties}
                  >
                    {cat.nome}
                  </Link>
                ))
              )}
            </div>

          </div>
        </div>
      </header>

      {/* GAVETA LATERAL DE CATEGORIAS */}
      {categoriasAbertas && (
        <div className="fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setCategoriasAbertas(false)}></div>
          <div className="relative w-80 bg-white h-full shadow-2xl z-10 flex flex-col">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-bold text-base text-gray-900">Categorias</h2>
              <button 
                onClick={() => setCategoriasAbertas(false)} 
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {categorias.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-6">Nenhuma categoria cadastrada.</p>
              ) : (
                categorias.map((cat) => (
                  <Link 
                    key={cat.id} 
                    href={`/categoria/${encodeURIComponent(cat.nome)}`}
                    onClick={() => setCategoriasAbertas(false)} 
                    className="block p-3 rounded-xl hover:bg-gray-50 text-sm font-semibold text-gray-700 transition-colors"
                  >
                    {cat.nome}
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Drawer do Carrinho */}
      <CartDrawer />
    </>
  );
}