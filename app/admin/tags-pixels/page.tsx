'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';
import { useToast } from '@/src/components/ToastProvider';

const GA4_REGEX = /^G-[A-Z0-9]{4,20}$/i;
const GTM_REGEX = /^GTM-[A-Z0-9]{4,20}$/i;
const META_REGEX = /^\d{5,20}$/;

export default function TagsPixelsPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [recordId, setRecordId] = useState<number | string | null>(null);

  const [facebookPixel, setFacebookPixel] = useState('');
  const [googleAnalytics, setGoogleAnalytics] = useState('');
  const [googleTagManager, setGoogleTagManager] = useState('');

  useEffect(() => {
    const fetchPixels = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('store_pixels')
        .select('*')
        .limit(1)
        .maybeSingle();

      if (!error && data) {
        setRecordId(data.id ?? null);
        setFacebookPixel(data.facebook_pixel || '');
        setGoogleAnalytics(data.google_analytics || '');
        setGoogleTagManager(data.google_tag_manager || '');
      }
      setLoading(false);
    };

    fetchPixels();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    const fb = facebookPixel.trim();
    const ga = googleAnalytics.trim().toUpperCase();
    const gtm = googleTagManager.trim().toUpperCase();

    if (fb && !META_REGEX.test(fb)) {
      toast.error('ID do Meta Pixel deve conter apenas números (5 a 20 dígitos).');
      return;
    }
    if (ga && !GA4_REGEX.test(ga)) {
      toast.error('ID do Google Analytics deve seguir o padrão G-XXXXXXXXXX.');
      return;
    }
    if (gtm && !GTM_REGEX.test(gtm)) {
      toast.error('ID do Google Tag Manager deve seguir o padrão GTM-XXXXXXX.');
      return;
    }

    setSaving(true);

    const payload = {
      facebook_pixel: fb || null,
      google_analytics: ga || null,
      google_tag_manager: gtm || null,
    };

    let error;
    if (recordId !== null) {
      const res = await supabase
        .from('store_pixels')
        .update(payload)
        .eq('id', recordId);
      error = res.error;
    } else {
      const res = await supabase
        .from('store_pixels')
        .insert([payload])
        .select('id')
        .maybeSingle();
      error = res.error;
      if (res.data?.id !== undefined) setRecordId(res.data.id);
    }

    setSaving(false);

    if (error) {
      console.error(error);
      toast.error('Erro ao salvar os códigos de rastreamento.');
    } else {
      setFacebookPixel(fb);
      setGoogleAnalytics(ga);
      setGoogleTagManager(gtm);
      toast.success('Tags e Pixels salvos e ativados na loja!');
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
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            Tags & Pixels de Rastreamento
          </h1>
          <span className="bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold px-2.5 py-0.5 rounded-md">
            Pro
          </span>
        </div>
        <p className="text-sm text-gray-500 mt-1">
          Insira os IDs de rastreamento para injeção automática na vitrine
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6 max-w-3xl mx-auto"
      >
        <div>
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-100 pb-3">
            Ferramentas de Marketing
          </h2>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Pixel do Facebook / Meta (ID numérico)
              </label>
              <input
                type="text"
                value={facebookPixel}
                onChange={(e) => setFacebookPixel(e.target.value)}
                placeholder="Ex: 123456789012345"
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Google Analytics 4 (G-XXXXXXXXXX)
              </label>
              <input
                type="text"
                value={googleAnalytics}
                onChange={(e) => setGoogleAnalytics(e.target.value)}
                placeholder="Ex: G-ABC123XYZ"
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Google Tag Manager (GTM-XXXXXXX)
              </label>
              <input
                type="text"
                value={googleTagManager}
                onChange={(e) => setGoogleTagManager(e.target.value)}
                placeholder="Ex: GTM-WXYZ123"
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm font-mono"
              />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100">
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3.5 rounded-xl transition-all disabled:opacity-50 shadow-sm uppercase tracking-wide cursor-pointer"
          >
            {saving ? 'Salvando...' : 'Salvar Códigos de Rastreamento'}
          </button>
        </div>
      </form>
    </div>
  );
}
