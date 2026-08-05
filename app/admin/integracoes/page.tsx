'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';

export default function IntegracoesPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [blingToken, setBlingToken] = useState('');
  const [tinyToken, setTinyToken] = useState('');
  const [webhookUrl, setWebhookUrl] = useState('');

  // Busca as configurações de integrações atuais ao carregar a página
  useEffect(() => {
    const fetchIntegrations = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('store_integrations')
        .select('*')
        .limit(1)
        .single();

      if (!error && data) {
        setBlingToken(data.bling_token || '');
        setTinyToken(data.tiny_token || '');
        setWebhookUrl(data.webhook_url || '');
      }
      setLoading(false);
    };

    fetchIntegrations();
  }, []);

  // Salva ou atualiza as chaves de integração no Supabase
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const { data: existingData } = await supabase
      .from('store_integrations')
      .select('id')
      .limit(1)
      .single();

    let error;

    if (existingData) {
      const res = await supabase
        .from('store_integrations')
        .update({
          bling_token: blingToken,
          tiny_token: tinyToken,
          webhook_url: webhookUrl,
        })
        .eq('id', existingData.id);
      error = res.error;
    } else {
      const res = await supabase
        .from('store_integrations')
        .insert([{
          bling_token: blingToken,
          tiny_token: tinyToken,
          webhook_url: webhookUrl,
        }]);
      error = res.error;
    }

    setSaving(false);

    if (error) {
      console.error(error);
      alert('Erro ao salvar as integrações.');
    } else {
      alert('Configurações de integração salvas com sucesso!');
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
      
      {/* CABEÇALHO */}
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Integrações & APIs</h1>
          <span className="bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold px-2.5 py-0.5 rounded-md">Scale</span>
        </div>
        <p className="text-sm text-gray-500 mt-1">Conecte o seu catálogo a ERPs de gestão, webhooks e ferramentas de automação</p>
      </div>

      <form onSubmit={handleSave} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6 max-w-3xl mx-auto">
        
        <div>
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-100 pb-3">
            ERPs e Sistemas de Gestão
          </h2>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Token de Integração Bling ERP</label>
              <input 
                type="text" 
                value={blingToken} 
                onChange={(e) => setBlingToken(e.target.value)}
                placeholder="Insira sua API Key do Bling v3..." 
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm font-mono"
              />
              <p className="text-xs text-gray-400 mt-1">Sincroniza automaticamente produtos e estoque diretamente com o Bling.</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Token de Integração Tiny ERP</label>
              <input 
                type="text" 
                value={tinyToken} 
                onChange={(e) => setTinyToken(e.target.value)}
                placeholder="Insira seu Token do Tiny ERP..." 
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm font-mono"
              />
              <p className="text-xs text-gray-400 mt-1">Integre pedidos e controle fiscal de estoque com o Tiny.</p>
            </div>

            <div className="pt-2">
              <label className="block text-sm font-semibold text-gray-700 mb-1">URL de Webhook Personalizado (Zapier / Make)</label>
              <input 
                type="text" 
                value={webhookUrl} 
                onChange={(e) => setWebhookUrl(e.target.value)}
                placeholder="https://hooks.zapier.com/hooks/catch/..." 
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm font-mono"
              />
              <p className="text-xs text-gray-400 mt-1">Receba notificações em tempo real sempre que um novo pedido for gerado na vitrine.</p>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100">
          <button 
            type="submit" 
            disabled={saving}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3.5 rounded-xl transition-all disabled:opacity-50 shadow-sm uppercase tracking-wide"
          >
            {saving ? 'Salvando...' : 'Salvar Configurações de Integração'}
          </button>
        </div>

      </form>
    </div>
  );
}