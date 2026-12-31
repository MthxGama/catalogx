'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';

export default function QRCodePage() {
  const [loading, setLoading] = useState(true);
  const [storeUrl, setStoreUrl] = useState('');
  const [nomeLoja, setNomeLoja] = useState('Meu Catálogo');

  useEffect(() => {
    const fetchStoreInfo = async () => {
      setLoading(true);
      const { data } = await supabase
        .from('store_settings')
        .select('nome_loja')
        .limit(1)
        .maybeSingle();

      if (data?.nome_loja) {
        setNomeLoja(data.nome_loja);
      }

      if (typeof window !== 'undefined') {
        setStoreUrl(window.location.origin);
      }

      setLoading(false);
    };

    fetchStoreInfo();
  }, []);

  const qrCodeApiUrl = storeUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(storeUrl)}`
    : '';

  if (loading || !qrCodeApiUrl) {
    return (
      <div className="w-full max-w-5xl mx-auto px-6 md:px-10 py-20 text-center font-bold text-gray-400 animate-pulse">
        Gerando QR Code...
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-6 md:px-10 pb-20 pt-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
          QR Code da Vitrine
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Gere e baixe o QR Code do seu catálogo para divulgar em materiais impressos e redes sociais
        </p>
      </div>

      <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm max-w-md mx-auto text-center space-y-6">
        <div>
          <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider">
            {nomeLoja}
          </h2>
          <p className="text-xs text-gray-400 mt-0.5 break-all">{storeUrl}</p>
        </div>

        <div className="bg-gray-50 p-6 rounded-2xl border border-gray-100 inline-block shadow-inner">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={qrCodeApiUrl}
            alt="QR Code da Loja"
            className="w-56 h-56 mx-auto object-contain rounded-lg"
          />
        </div>

        <div className="space-y-3">
          <p className="text-xs text-gray-500">
            Qualquer smartphone com câmera poderá ler este código e abrir o seu catálogo instantaneamente.
          </p>

          <a
            href={qrCodeApiUrl}
            download="qrcode-catalogo.png"
            target="_blank"
            rel="noopener noreferrer"
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3.5 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 uppercase tracking-wide"
          >
            Baixar Imagem do QR Code
          </a>
        </div>
      </div>
    </div>
  );
}
