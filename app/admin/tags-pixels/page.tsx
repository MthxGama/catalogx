'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';

export default function TagsPixelsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [facebookPixel, setFacebookPixel] = useState('');
  const [googleAnalytics, setGoogleAnalytics] = useState('');
  const [googleTagManager, setGoogleTagManager] = useState('');

  // Busca as configurações de pixels atuais ao carregar a página
  useEffect(() => {
    const fetchPixels = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('store_pixels')
        .select('*')
        .limit(1)
        .single();

      if (!error && data) {
        setFacebookPixel(data.facebook_pixel || '');
        setGoogleAnalytics(data.google_analytics || '');
        setGoogleTagManager(data.google_tag_manager || '');
      }
      setLoading(false);
    };

    fetchPixels();
  }, []);

  // Salva ou atualiza os códigos de rastreamento no Supabase
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const { data: existingData } = await supabase
      .from('store_pixels')
      .select('id')
      .limit(1)
      .single();

    let error;

    if (existingData) {
      const res = await supabase
        .from('store_pixels')
        .update({
          facebook_pixel: facebookPixel,
          google_analytics: googleAnalytics,
          google_tag_manager: googleTagManager,
        })
        .eq('id', existingData.id);
      error = res.error;
    } else {
      const res = await supabase
        .from('store_pixels')
        .insert([{
          facebook_pixel: facebookPixel,
          google_analytics: googleAnalytics,
          google_tag_manager: googleTagManager,
        }]);
      error = res.error;
    }

    setSaving(false);

    if (error) {
      console.error(error);
      alert('Erro ao salvar os códigos de rastreamento.');
    } else {
      alert('Tags e Pixels salvos com sucesso!');
    }
  };

  if (loading) {
    return (
      <div className="w-full max-w-5xl mx-auto px-6 md:px-10 py-20 text-center font-bold text-gray-400 animate-pulse">
        Carregando configurações de marketing...
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-6 md:px-10 pb-20 pt-8">
      
      {/* CABEÇALHO */}
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Tags & Pixels de Rastreamento</h1>
          <span className="bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold px-2.5 py-0.5 rounded-md">Pro</span>
        </div>
        <p className="text-sm text-gray-500 mt-1">Insira os códigos de rastreamento para monitorar visitas e otimizar suas campanhas de anúncios</p>
      </div>

      <form onSubmit={handleSave} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6 max-w-3xl mx-auto">
        
        <div>
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-100 pb-3">
            Ferramentas de Marketing
          </h2>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Pixel do Facebook / Meta (ID ou Código)</label>
              <input 
                type="text" 
                value={facebookPixel} 
                onChange={(e) => setFacebookPixel(e.target.value)}
                placeholder="Ex: 123456789012345" 
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm font-mono"
              />
              <p className="text-xs text-gray-400 mt-1">Cole o ID numérico do seu Pixel do Facebook para rastrear conversões.</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Google Analytics (ID de Medição / G-XXXXXXXXXX)</label>
              <input 
                type="text" 
                value={googleAnalytics} 
                onChange={(e) => setGoogleAnalytics(e.target.value)}
                placeholder="Ex: G-ABC123XYZ" 
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm font-mono"
              />
              <p className="text-xs text-gray-400 mt-1">Cole o ID de fluxo do Google Analytics 4 (GA4).</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Google Tag Manager (ID do Container / GTM-XXXXXXX)</label>
              <input 
                type="text" 
                value={googleTagManager} 
                onChange={(e) => setGoogleTagManager(e.target.value)}
                placeholder="Ex: GTM-WXYZ123" 
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm font-mono"
              />
              <p className="text-xs text-gray-400 mt-1">Gerencie múltiplas tags através do seu container do GTM.</p>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100">
          <button 
            type="submit" 
            disabled={saving}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3.5 rounded-xl transition-all disabled:opacity-50 shadow-sm uppercase tracking-wide"
          >
            {saving ? 'Salvando...' : 'Salvar Códigos de Rastreamento'}
          </button>
        </div>

      </form>
    </div>
  );
}