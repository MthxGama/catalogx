'use client';

import { useState } from 'react';

interface GaleriaImagensProps {
  imagens: string[];
  titulo: string;
  corPrincipal: string;
  imagemExterna?: string | null;
}

export default function GaleriaImagens({
  imagens,
  titulo,
  corPrincipal,
  imagemExterna,
}: GaleriaImagensProps) {
  const [indiceSelecionado, setIndiceSelecionado] = useState(0);

  const fotoAtiva =
    imagemExterna || imagens[indiceSelecionado] || imagens[0] || '';

  if (!fotoAtiva) {
    return (
      <div className="w-full aspect-square flex flex-col items-center justify-center text-gray-400 gap-3 bg-gray-50 rounded-2xl">
        <svg className="w-12 h-12 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.25}
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
        <span className="text-sm font-medium">Sem imagem cadastrada</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col md:flex-row gap-4 w-full">
      {imagens.length > 1 && (
        <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-y-auto max-h-[500px] no-scrollbar order-2 md:order-1">
          {imagens.map((img, idx) => {
            const isSelected = fotoAtiva === img;
            return (
              <button
                key={`${img}-${idx}`}
                type="button"
                onClick={() => setIndiceSelecionado(idx)}
                style={{ borderColor: isSelected ? corPrincipal : '#E5E7EB' }}
                className={`w-16 h-16 rounded-xl border-2 overflow-hidden bg-gray-50 shrink-0 transition-all cursor-pointer ${
                  isSelected ? 'shadow-sm' : 'opacity-70 hover:opacity-100'
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img}
                  alt={`${titulo} - miniatura ${idx + 1}`}
                  className="w-full h-full object-contain"
                />
              </button>
            );
          })}
        </div>
      )}

      <div className="flex-1 bg-gray-50 rounded-2xl overflow-hidden relative aspect-square w-full order-1 md:order-2">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={fotoAtiva}
          alt={titulo}
          className="absolute inset-0 w-full h-full object-contain p-4 mix-blend-multiply"
        />
      </div>
    </div>
  );
}
