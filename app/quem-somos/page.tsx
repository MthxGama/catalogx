'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';
import Link from 'next/link';

export default function QuemSomosPage() {
  const [loading, setLoading] = useState(true);
  const [corPrincipal, setCorPrincipal] = useState('#25D366'); // Cor padrão
  const [nomeLoja, setNomeLoja] = useState('Nossa Loja');
  const [institucional, setInstitucional] = useState({
    titulo: 'Quem Somos',
    texto: 'Estamos trabalhando para trazer a melhor experiência e os melhores produtos para você. Em breve, contaremos mais sobre a nossa história por aqui!',
    imagem: 'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=1200&auto=format&fit=crop'
  });

  useEffect(() => {
    const fetchDadosInstitucionais = async () => {
      const { data: settings } = await supabase
        .from('store_settings')
        .select('nome_loja, cor_principal, sobre_titulo, sobre_texto, sobre_imagem')
        .limit(1)
        .maybeSingle();

      if (settings) {
        if (settings.nome_loja) setNomeLoja(settings.nome_loja);
        if (settings.cor_principal) setCorPrincipal(settings.cor_principal);
        
        // Atualiza apenas se o lojista tiver preenchido os campos no painel
        setInstitucional({
          titulo: settings.sobre_titulo || 'Quem Somos',
          texto: settings.sobre_texto || 'Nossa história ainda está sendo escrita. Acompanhe nosso catálogo para novidades.',
          imagem: settings.sobre_imagem || 'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=1200&auto=format&fit=crop'
        });
      }
      
      setLoading(false);
    };

    fetchDadosInstitucionais();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-solid" style={{ borderColor: corPrincipal }}></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-gray-800 font-sans">
      
      {/* HEADER DE TÍTULO DA PÁGINA */}
      <div 
        className="w-full py-16 md:py-24 px-4 flex items-center justify-center relative overflow-hidden"
        style={{ backgroundColor: `${corPrincipal}10` }} // Fundo com 10% de opacidade da cor principal
      >
        <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')]"></div>
        <div className="relative z-10 text-center max-w-2xl mx-auto space-y-4">
          <Link href="/" className="text-sm font-bold uppercase tracking-widest hover:underline" style={{ color: corPrincipal }}>
            ← Voltar para o Início
          </Link>
          <h1 className="text-3xl md:text-5xl font-black text-gray-900 tracking-tight">
            {institucional.titulo}
          </h1>
          <div className="w-20 h-1.5 mx-auto rounded-full" style={{ backgroundColor: corPrincipal }}></div>
        </div>
      </div>

      {/* CONTEÚDO PRINCIPAL (IMAGEM E TEXTO) */}
      <main className="max-w-[1200px] mx-auto px-4 lg:px-[5%] py-16 md:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          
          {/* Coluna da Imagem */}
          <div className="relative">
            <div 
              className="absolute -inset-4 rounded-3xl opacity-20 blur-xl"
              style={{ backgroundColor: corPrincipal }}
            ></div>
            <div className="relative aspect-square md:aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl bg-gray-200">
              <img 
                src={institucional.imagem} 
                alt={`Imagem Institucional - ${nomeLoja}`} 
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Coluna do Texto */}
          <div className="space-y-8">
            <h2 className="text-2xl md:text-3xl font-black text-gray-900 leading-tight">
              Bem-vindo(a) à {nomeLoja}
            </h2>
            
            {/* O texto renderizado suportando quebras de linha que o lojista der no <textarea> */}
            <div className="text-base md:text-lg text-gray-600 leading-relaxed space-y-6">
              {institucional.texto.split('\n').map((paragrafo, index) => (
                <p key={index}>{paragrafo}</p>
              ))}
            </div>

            <div className="pt-8 border-t border-gray-200">
              <Link 
                href="/"
                style={{ backgroundColor: corPrincipal }}
                className="inline-flex items-center justify-center text-white px-8 py-4 rounded-xl font-black uppercase text-sm tracking-wider transition-all hover:brightness-110 hover:shadow-lg shadow-md"
              >
                Explorar Catálogo
              </Link>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
}