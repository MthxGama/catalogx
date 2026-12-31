'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Erro inesperado na aplicação:', error);
  }, [error]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 px-4 text-center">
      <div className="bg-white border border-gray-200 rounded-2xl p-10 max-w-md w-full shadow-xs space-y-5">
        <span className="inline-block text-xs font-black uppercase tracking-widest text-red-500">
          Ops! Algo deu errado
        </span>
        <h1 className="text-2xl font-black text-gray-900">
          Não foi possível carregar esta página
        </h1>
        <p className="text-sm text-gray-500">
          Ocorreu um erro inesperado ao processar sua solicitação. Tente novamente em instantes.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <button
            type="button"
            onClick={reset}
            className="bg-gray-900 text-white font-bold text-sm px-6 py-3 rounded-xl hover:bg-gray-800 transition-all cursor-pointer"
          >
            Tentar novamente
          </button>
          <Link
            href="/"
            className="bg-gray-100 text-gray-800 font-bold text-sm px-6 py-3 rounded-xl hover:bg-gray-200 transition-all"
          >
            Ir para o Início
          </Link>
        </div>
      </div>
    </div>
  );
}
