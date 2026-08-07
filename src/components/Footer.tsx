'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { supabase } from '@/src/lib/supabase'; 
// Importando os ícones do React Icons (FontAwesome)
import { FaFacebook, FaInstagram, FaLinkedin, FaWhatsapp, FaPhone, FaEnvelope, FaMapMarkerAlt } from 'react-icons/fa';

export default function Footer() {
  const [logoUrl, setLogoUrl] = useState<string | null>('/img/logo-branca.png');
  const [nomeLoja, setNomeLoja] = useState<string>('Profilter');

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
    <footer className="bg-loja-primaria text-white py-[60px] w-full  border-brand-yellow">
      <div className="w-full max-w-[1500px] mx-auto px-4 lg:px-[5%] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.2fr_0.8fr_1.2fr_1fr] gap-10 text-[0.9rem]">
        
        {/* Coluna 1 */}
        <div>
          {logoUrl ? (
            <img 
              src={logoUrl} 
              alt={`Logo ${nomeLoja}`} 
              loading="lazy" 
              className="max-w-[180px] mb-5 block object-contain" 
            />
          ) : (
            <h2 className="text-3xl font-black mb-5 tracking-tight">{nomeLoja}</h2>
          )}
          
          <p className="text-[#fff] leading-[1.5] mb-6 pr-5 text-[0.95rem]">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
          </p>
          <div className="flex gap-4">
            {/* Ícones com a cor secundária (text-brand-yellow) */}
            <a href="#" aria-label="Facebook">
              <FaFacebook className="w-7 h-7 text-brand-yellow transition-transform duration-200 hover:scale-110 block" />
            </a>
            <a href="#" aria-label="Instagram">
              <FaInstagram className="w-7 h-7 text-brand-yellow transition-transform duration-200 hover:scale-110 block" />
            </a>
            <a href="#" aria-label="LinkedIn">
              <FaLinkedin className="w-7 h-7 text-brand-yellow transition-transform duration-200 hover:scale-110 block" />
            </a>
          </div>
        </div>

        {/* Coluna 2 */}
        <nav aria-label="Navegação Institucional">
          <h4 className="text-brand-yellow mb-6 font-extrabold uppercase text-base">INSTITUCIONAL</h4>
          <ul className="list-none">
            <li className="mb-4"><Link href="/politica-de-entrega" className="text-[#fff] no-underline font-medium transition-colors hover:text-brand-yellow">Política de entrega</Link></li>
            <li className="mb-4"><Link href="/politica-de-privacidade" className="text-[#fff] no-underline font-medium transition-colors hover:text-brand-yellow">Política de Privacidade</Link></li>
            <li className="mb-4"><Link href="/duvidas-frequentes" className="text-[#fff] no-underline font-medium transition-colors hover:text-brand-yellow">Dúvidas Frequentes</Link></li>
            <li className="mb-4"><Link href="/trocas-e-devolucoes" className="text-[#fff] no-underline font-medium transition-colors hover:text-brand-yellow">Trocas e devoluções</Link></li>
            <li className="mb-4"><Link href="/fale-conosco" className="text-[#fff] no-underline font-medium transition-colors hover:text-brand-yellow">Fale Conosco</Link></li>
            <li className="mb-4"><Link href="/quem-somos" className="text-[#fff] no-underline font-medium transition-colors hover:text-brand-yellow">Quem Somos</Link></li>
          </ul>
        </nav>

        {/* Coluna 3 */}
        <address className="not-italic">
          <h4 className="text-brand-yellow mb-6 font-extrabold uppercase text-base">ATENDIMENTO</h4>
          
          <div className="flex items-start gap-4 pb-4 mb-4 border-b border-[#444]">
            <FaPhone className="w-5 h-5 text-brand-yellow mt-1 block" />
            <div className="flex flex-col">
              <span className="text-[#030011] text-[0.85rem] mb-0.5">Compre por telefone</span>
              <strong className="text-white text-base font-bold">(41) 0000-0000</strong>
            </div>
          </div>
          
          <div className="flex items-start gap-4 pb-4 mb-4 border-b border-[#444]">
            <FaWhatsapp className="w-6 h-6 text-brand-yellow mt-0.5 block" />
            <div className="flex flex-col">
              <span className="text-[#030011] text-[0.85rem] mb-0.5">Fale no WhatsApp</span>
              <span className="text-[#030011] text-[0.75rem] mb-0.5 uppercase">{nomeLoja}</span>
              <strong className="text-white text-base font-bold">(41) 99268-1533</strong>
            </div>
          </div>
          
          <div className="flex items-start gap-4 pb-4 mb-4 border-b border-[#444]">
            <FaEnvelope className="w-5 h-5 text-brand-yellow mt-0.5 block" />
            <div className="flex flex-col">
              <span className="text-[#030011] text-[0.85rem] mb-0.5">Envie um e-mail</span>
              <strong className="text-white text-base font-bold">contato@{nomeLoja.toLowerCase().replace(/\s+/g, '')}.com.br</strong>
            </div>
          </div>
          
          <div className="flex items-start gap-4">
            <FaMapMarkerAlt className="w-5 h-5 text-brand-yellow mt-0.5 block" />
            <div className="flex flex-col">
              <span className="text-[#030011] text-[0.85rem] mb-0.5">Onde estamos</span>
            </div>
          </div>
        </address>

        {/* Coluna 4 */}
        <div>
          <h4 className="text-brand-yellow mb-6 font-extrabold uppercase text-base">FORMAS DE PAGAMENTO</h4>
          <img src="/img/pagamentos.png" alt="Cartões e Pix" loading="lazy" className="max-w-full mb-8 block" />
          
          <h4 className="text-brand-yellow mb-6 font-extrabold uppercase text-base mt-5">SELOS DE SEGURANÇA</h4>
          <div className="flex flex-col gap-4">
            <img src="/img/selo-google.png" alt="Google Safe Browsing" loading="lazy" className="max-h-[30px] object-contain block" />
            <img src="/img/selo-loja.png" alt="Loja Protegida" loading="lazy" className="max-h-[30px] object-contain block" />
          </div>
        </div>
      </div>
    </footer>
  );
}