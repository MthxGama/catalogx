'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase } from '@/src/lib/supabase'; // Ajuste o caminho se necessário
import SearchBar from './SearchBar';
import CartIcon from './CartIcon';
import CartDrawer from './CartDrawer';

export default function Header() {
  // Estados para guardar a logo e o nome que vêm do banco de dados
  // Deixei o seu /img/logo.png como padrão para evitar que fique em branco antes de carregar
  const [logoUrl, setLogoUrl] = useState<string | null>('/img/logo.png');
  const [nomeLoja, setNomeLoja] = useState<string>('Profilter');

  // Busca as informações da tabela store_settings assim que o componente monta
  useEffect(() => {
    const fetchSettings = async () => {
      const { data, error } = await supabase
        .from('store_settings')
        .select('logo_url, nome_loja')
        .limit(1)
        .single();

      if (!error && data) {
        if (data.logo_url) setLogoUrl(data.logo_url);
        if (data.nome_loja) setNomeLoja(data.nome_loja);
      }
    };

    fetchSettings();
  }, []);

  return (
    <>
      {/* CABEÇALHO */}
      <header className="bg-loja-primaria py-5 w-full sticky top-0 z-50 shadow-sm">
        <div className="w-full max-w-[1500px] mx-auto px-4 lg:px-[5%] flex flex-col md:flex-row justify-between items-center gap-4">
          
          <Link href="/" title={`Página Inicial - ${nomeLoja}`}>
            {/* Lógica da Logo: Se tiver URL, mostra a imagem. Se não, mostra o Texto. */}
            {logoUrl ? (
              <img 
                src={logoUrl} 
                alt={`Logotipo ${nomeLoja}`} 
                className="h-10 w-auto block object-contain" 
              />
            ) : (
              <h1 className="text-2xl font-black text-gray-900 tracking-tight">
                {nomeLoja}
              </h1>
            )}
          </Link>
          
          {/* Nova barra de pesquisa no meio */}
          <div className="w-full md:flex-1 md:max-w-xl md:mx-6">
            <SearchBar />
          </div>

          {/* Ícone da Sacola e Botão Fale Conosco Original */}
          <div className="flex items-center gap-4 md:gap-6 w-full md:w-auto justify-between md:justify-end">
            
            <CartIcon />

            <button className="bg-loja-primaria text-brand-yellow border-none py-3 px-10 font-extrabold text-base cursor-pointer uppercase transition-all duration-200 hover:scale-105 hover:brightness-110 rounded-t-lg rounded-bl-lg [clip-path:polygon(0_0,100%_0,100%_calc(100%-15px),calc(100%-15px)_100%,0_100%)]">
              FALE CONOSCO
            </button>
            
          </div>

        </div>
      </header>

      {/* Drawer do Carrinho (Gaveta lateral que abre ao clicar na sacola) */}
      <CartDrawer />
    </>
  );
}