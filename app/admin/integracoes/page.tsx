'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';
import { useToast } from '@/src/components/ToastProvider';

export default function IntegracoesPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [recordId, setRecordId] = useState<number | string | null>(null);
  const [showTokens, setShowTokens] = useState(false);

  const [blingToken, setBlingToken] = useState('');
  const [tinyToken, setTinyToken] = useState('');
  const [webhookUrl, setWebhookUrl] = useState('');

  useEffect(() => {
    const fetchIntegrations = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('store_integrations')
        .select('*')
        .limit(1)
        .maybeSingle();

      if (!error && data) {
        setRecordId(data.id ?? null);
        setBlingToken(data.bling_token || '');
        setTinyToken(data.tiny_token || '');
        setWebhookUrl(data.webhook_url || '');
      }
      setLoading(false);
    };

    fetchIntegrations();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    const cleanWebhook = webhookUrl.trim();
    if (cleanWebhook && !/^https:\/\//i.test(cleanWebhook)) {
      toast.error('A URL do webhook deve começar com https://');
      return;
    }

    setSaving(true);

    const payload = {
      bling_token: blingToken.trim() || null,
      tiny_token: tinyToken.trim() || null,
      webhook_url: cleanWebhook || null,
    };

    let error;
    if (recordId !== null) {
      const res = await supabase
        .from('store_integrations')
        .update(payload)
        .eq('id', recordId);
      error = res.error;
    } else {
      const res = await supabase
        .from('store_integrations')
        .insert([payload])
        .select('id')
        .maybeSingle();
      error = res.error;
      if (res.data?.id !== undefined) setRecordId(res.data.id);
    }

    setSaving(false);

    if (error) {
      console.error(error);
      toast.error('Erro ao salvar as integrações.');
    } else {
      toast.success('Configurações de integração salvas com sucesso!');
    }
  };

  if (loading) {
    return (
      <div className="w-full max-w-5xl mx-auto px-6 md:px-10 py-20 text-center font-bold text-gray-400 animate-pulse">
        Carregando integrações...
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-6 md:px-10 pb-20 pt-8">
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            Integrações & APIs
          </h1>
          <span className="bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold px-2.5 py-0.5 rounded-md">
            Scale
          </span>
        </div>
        <p className="text-sm text-gray-500 mt-1">
          Conecte o seu catálogo a ERPs de gestão, webhooks e ferramentas de automação
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6 max-w-3xl mx-auto"
      >
        <div>
          <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-3">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              ERPs e Webhooks
            </h2>
            <button
              type="button"
              onClick={() => setShowTokens((v) => !v)}
              className="text-xs font-semibold text-gray-500 hover:text-gray-800 cursor-pointer"
            >
              {showTokens ? 'Ocultar chaves' : 'Mostrar chaves'}
            </button>
          </div>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Token de Integração Bling ERP
              </label>
              <input
                type={showTokens ? 'text' : 'password'}
                autoComplete="off"
                value={blingToken}
                onChange={(e) => setBlingToken(e.target.value)}
                placeholder="Insira sua API Key do Bling v3..."
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm font-mono"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Token de Integração Tiny ERP
              </label>
              <input
                type={showTokens ? 'text' : 'password'}
                autoComplete="off"
                value={tinyToken}
                onChange={(e) => setTinyToken(e.target.value)}
                placeholder="Insira seu Token do Tiny ERP..."
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm font-mono"
              />
            </div>

            <div className="pt-2">
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                URL de Webhook Personalizado (Zapier / Make / n8n)
              </label>
              <input
                type="url"
                value={webhookUrl}
                onChange={(e) => setWebhookUrl(e.target.value)}
                placeholder="https://hooks.zapier.com/hooks/catch/..."
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm font-mono"
              />
              <p className="text-xs text-gray-400 mt-1">
                Disparado automaticamente pelo servidor (/api/pedidos) sempre que um novo orçamento for registrado.
              </p>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100">
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3.5 rounded-xl transition-all disabled:opacity-50 shadow-sm uppercase tracking-wide cursor-pointer"
          >
            {saving ? 'Salvando...' : 'Salvar Configurações de Integração'}
          </button>
        </div>
      </form>
    </div>
  );
}
