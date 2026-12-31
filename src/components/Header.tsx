'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useStore } from '@/src/components/StoreProvider';
import { buildWhatsappUrl } from '@/src/lib/format';
import SearchBar from './SearchBar';
import CartIcon from './CartIcon';
import CartDrawer from './CartDrawer';

export default function Header() {
  const {
    logoUrl,
    nomeLoja,
    corPrincipal,
    categories,
    whatsapp,
    mensagemPadrao,
  } = useStore();

  const [categoriasAbertas, setCategoriasAbertas] = useState(false);

  const wppHref = buildWhatsappUrl(whatsapp, mensagemPadrao);

  return (
    <>
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-xs">
        <div className="w-full max-w-[1500px] mx-auto px-4 lg:px-[5%] py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <Link href="/" title={`Página Inicial - ${nomeLoja}`} className="shrink-0">
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={logoUrl}
                alt={`Logotipo ${nomeLoja}`}
                className="h-10 w-auto block object-contain"
              />
            ) : (
              <span className="text-2xl font-black text-gray-900 tracking-tight">
                {nomeLoja}
              </span>
            )}
          </Link>

          <div className="w-full md:flex-1 md:max-w-xl md:mx-6">
            <SearchBar />
          </div>

          <div className="flex items-center gap-4 md:gap-6 w-full md:w-auto justify-between md:justify-end">
            <CartIcon />

            {wppHref ? (
              <a
                href={wppHref}
                target="_blank"
                rel="noopener noreferrer"
                style={{ backgroundColor: corPrincipal }}
                className="border-none py-3 px-8 font-extrabold text-xs md:text-sm uppercase rounded-t-lg rounded-bl-lg [clip-path:polygon(0_0,100%_0,100%_calc(100%-12px),calc(100%-12px)_100%,0_100%)] flex items-center justify-center shadow-sm transition-all duration-200 text-white cursor-pointer hover:scale-105 hover:brightness-110"
              >
                Fale Conosco
              </a>
            ) : (
              <Link
                href="/catalogo"
                style={{ backgroundColor: corPrincipal }}
                className="border-none py-3 px-8 font-extrabold text-xs md:text-sm uppercase rounded-t-lg rounded-bl-lg [clip-path:polygon(0_0,100%_0,100%_calc(100%-12px),calc(100%-12px)_100%,0_100%)] flex items-center justify-center shadow-sm transition-all duration-200 text-white cursor-pointer hover:scale-105 hover:brightness-110"
              >
                Ver Catálogo
              </Link>
            )}
          </div>
        </div>

        <div className="border-t border-gray-100 bg-gray-50/50">
          <div className="w-full max-w-[1500px] mx-auto px-4 lg:px-[5%] flex items-center gap-6 overflow-x-auto py-2.5 no-scrollbar text-xs font-bold text-gray-600">
            <button
              type="button"
              onClick={() => setCategoriasAbertas(true)}
              className="flex items-center gap-2 text-gray-900 bg-white border border-gray-200 hover:bg-gray-100 px-3 py-1.5 rounded-lg shrink-0 transition-colors shadow-2xs cursor-pointer"
            >
              <svg
                className="w-4 h-4"
                style={{ color: corPrincipal }}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
              <span>Todas as Categorias</span>
            </button>

            <div className="h-4 w-px bg-gray-200 shrink-0" />

            <Link
              href="/catalogo"
              className="hover:opacity-75 whitespace-nowrap transition-colors text-gray-700"
            >
              Todos os Produtos
            </Link>

            <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={`/categoria/${encodeURIComponent(cat.nome)}`}
                  className="hover:opacity-75 whitespace-nowrap transition-colors"
                >
                  {cat.nome}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </header>

      {categoriasAbertas && (
        <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label="Categorias">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            onClick={() => setCategoriasAbertas(false)}
          />
          <div className="relative w-80 bg-white h-full shadow-2xl z-10 flex flex-col">
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
              <h2 className="font-bold text-base text-gray-900">Categorias</h2>
              <button
                type="button"
                onClick={() => setCategoriasAbertas(false)}
                aria-label="Fechar menu de categorias"
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              <Link
                href="/catalogo"
                onClick={() => setCategoriasAbertas(false)}
                className="block p-3 rounded-xl hover:bg-gray-50 text-sm font-bold text-gray-900 transition-colors"
              >
                Ver Todos os Produtos
              </Link>
              {categories.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-6">
                  Nenhuma categoria cadastrada.
                </p>
              ) : (
                categories.map((cat) => (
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

      <CartDrawer />
    </>
  );
}
