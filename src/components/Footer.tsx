'use client';

import Link from 'next/link';
import { FaWhatsapp, FaClock } from 'react-icons/fa';
import { useStore } from '@/src/components/StoreProvider';
import { buildWhatsappUrl, formatWhatsappDisplay } from '@/src/lib/format';

export default function Footer() {
  const {
    logoUrl,
    nomeLoja,
    corPrincipal,
    whatsapp,
    mensagemPadrao,
    horarioAtendimento,
    sobreTexto,
  } = useStore();

  const wppHref = buildWhatsappUrl(whatsapp, mensagemPadrao);
  const wppDisplay = formatWhatsappDisplay(whatsapp);
  const resumoSobre =
    sobreTexto.length > 180 ? `${sobreTexto.slice(0, 177).trim()}...` : sobreTexto;

  return (
    <footer className="bg-gray-900 text-white py-14 w-full border-t-4" style={{ borderColor: corPrincipal }}>
      <div className="w-full max-w-[1500px] mx-auto px-4 lg:px-[5%] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.3fr_0.9fr_1.1fr_1fr] gap-10 text-sm">
        {/* Coluna 1: Identidade da Loja */}
        <div>
          {logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logoUrl}
              alt={`Logo ${nomeLoja}`}
              loading="lazy"
              className="max-w-[180px] max-h-12 mb-5 block object-contain"
            />
          ) : (
            <h2 className="text-2xl font-black mb-4 tracking-tight text-white">{nomeLoja}</h2>
          )}

          <p className="text-gray-300 leading-relaxed mb-6 pr-4 text-sm">
            {resumoSobre}
          </p>
        </div>

        {/* Coluna 2: Institucional */}
        <nav aria-label="Navegação Institucional">
          <h4 className="mb-5 font-extrabold uppercase text-xs tracking-wider" style={{ color: corPrincipal }}>
            Institucional
          </h4>
          <ul className="list-none space-y-3">
            <li>
              <Link href="/quem-somos" className="text-gray-300 hover:text-white transition-colors font-medium">
                Quem Somos
              </Link>
            </li>
            <li>
              <Link href="/catalogo" className="text-gray-300 hover:text-white transition-colors font-medium">
                Catálogo Completo
              </Link>
            </li>
            <li>
              <Link href="/politica-de-entrega" className="text-gray-300 hover:text-white transition-colors font-medium">
                Política de Entrega
              </Link>
            </li>
            <li>
              <Link href="/politica-de-privacidade" className="text-gray-300 hover:text-white transition-colors font-medium">
                Política de Privacidade
              </Link>
            </li>
            <li>
              <Link href="/duvidas-frequentes" className="text-gray-300 hover:text-white transition-colors font-medium">
                Dúvidas Frequentes
              </Link>
            </li>
            <li>
              <Link href="/trocas-e-devolucoes" className="text-gray-300 hover:text-white transition-colors font-medium">
                Trocas e Devoluções
              </Link>
            </li>
          </ul>
        </nav>

        {/* Coluna 3: Atendimento */}
        <address className="not-italic">
          <h4 className="mb-5 font-extrabold uppercase text-xs tracking-wider" style={{ color: corPrincipal }}>
            Atendimento
          </h4>

          {wppHref ? (
            <a
              href={wppHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-start gap-3 pb-4 mb-4 border-b border-gray-800 group"
            >
              <FaWhatsapp className="w-5 h-5 mt-0.5 shrink-0 text-emerald-400" />
              <div className="flex flex-col">
                <span className="text-gray-400 text-xs mb-0.5">Fale no WhatsApp</span>
                <strong className="text-white text-base font-bold group-hover:underline">
                  {wppDisplay || whatsapp}
                </strong>
              </div>
            </a>
          ) : (
            <p className="text-gray-400 text-xs pb-4 mb-4 border-b border-gray-800">
              Canal de WhatsApp em configuração.
            </p>
          )}

          {horarioAtendimento && (
            <div className="flex items-start gap-3">
              <FaClock className="w-4 h-4 mt-1 shrink-0 text-gray-400" />
              <div className="flex flex-col">
                <span className="text-gray-400 text-xs mb-0.5">Horário de Atendimento</span>
                <span className="text-gray-200 text-sm font-medium">{horarioAtendimento}</span>
              </div>
            </div>
          )}
        </address>

        {/* Coluna 4: Pagamento e Segurança */}
        <div>
          <h4 className="mb-5 font-extrabold uppercase text-xs tracking-wider" style={{ color: corPrincipal }}>
            Formas de Pagamento
          </h4>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/img/pagamentos.png"
            alt="Cartões e Pix"
            loading="lazy"
            className="max-w-full mb-7 block rounded"
          />

          <h4 className="mb-4 font-extrabold uppercase text-xs tracking-wider" style={{ color: corPrincipal }}>
            Segurança
          </h4>
          <div className="flex flex-col gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/img/selo-google.png"
              alt="Google Safe Browsing"
              loading="lazy"
              className="max-h-[30px] object-contain object-left block"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/img/selo-loja.png"
              alt="Loja Protegida"
              loading="lazy"
              className="max-h-[30px] object-contain object-left block"
            />
          </div>
        </div>
      </div>

      <div className="w-full max-w-[1500px] mx-auto px-4 lg:px-[5%] mt-10 pt-6 border-t border-gray-800 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-gray-400">
        <p>
          © {new Date().getFullYear()} {nomeLoja}. Todos os direitos reservados.
        </p>
        <Link href="/login" className="text-gray-500 hover:text-gray-300 transition-colors">
          Área do Lojista
        </Link>
      </div>
    </footer>
  );
}
