'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';

export default function ConfiguracoesLoja() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Estados dos campos de configuração
  const [nomeLoja, setNomeLoja] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [corPrincipal, setCorPrincipal] = useState('#FFD700');
  const [corFundo, setCorFundo] = useState('#F9FAFB');

  // Busca as configurações atuais ao carregar a página
  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('store_settings')
        .select('*')
        .limit(1)
        .single();

      if (!error && data) {
        setNomeLoja(data.nome_loja || '');
        setLogoUrl(data.logo_url || '');
        setCorPrincipal(data.cor_principal || '#FFD700');
        setCorFundo(data.cor_fundo || '#F9FAFB');
      }
      setLoading(false);
    };

    fetchSettings();
  }, []);

  // Salva as configurações atualizadas no Supabase
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const { error } = await supabase
      .from('store_settings')
      .update({
        nome_loja: nomeLoja,
        logo_url: logoUrl,
        cor_principal: corPrincipal,
        cor_fundo: corFundo,
      })
      .eq('id', 1);

    setSaving(false);

    if (error) {
      console.error(error);
      alert('Erro ao salvar as configurações.');
    } else {
      alert('Configurações salvas com sucesso! Recarregue a página da loja para ver as mudanças.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-emerald-500 border-solid"></div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl">
      {/* TÍTULO CLEAN E MINIMALISTA */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Aparência da Loja</h1>
        <p className="text-sm text-gray-500">Personalize a identidade visual e as cores do seu catálogo</p>
      </div>

      {/* FORMULÁRIO */}
      <form onSubmit={handleSave} className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6">
        
        <div>
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Identidade Visual</h2>
          
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Nome da Loja</label>
              <input 
                type="text" 
                value={nomeLoja} 
                onChange={(e) => setNomeLoja(e.target.value)}
                placeholder="Ex: Minha Super Loja"
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">URL do Logotipo</label>
              <input 
                type="text" 
                value={logoUrl} 
                onChange={(e) => setLogoUrl(e.target.value)}
                placeholder="https://meusite.com/logo.png"
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm transition-all"
              />
              {logoUrl && (
                <div className="mt-3 p-4 bg-gray-50 rounded-xl flex items-center justify-center border border-gray-100 h-24">
                   <img src={logoUrl} alt="Preview do Logo" className="max-h-full max-w-full object-contain" />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Cor Principal (Destaques)</label>
                <div className="flex items-center gap-3">
                  <input 
                    type="color" 
                    value={corPrincipal} 
                    onChange={(e) => setCorPrincipal(e.target.value)}
                    className="h-10 w-14 p-1 border border-gray-200 rounded-lg cursor-pointer"
                  />
                  <input 
                    type="text" 
                    value={corPrincipal} 
                    onChange={(e) => setCorPrincipal(e.target.value)}
                    className="flex-1 border border-gray-200 p-2.5 rounded-xl font-mono text-sm uppercase focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Cor de Fundo da Loja</label>
                <div className="flex items-center gap-3">
                  <input 
                    type="color" 
                    value={corFundo} 
                    onChange={(e) => setCorFundo(e.target.value)}
                    className="h-10 w-14 p-1 border border-gray-200 rounded-lg cursor-pointer"
                  />
                  <input 
                    type="text" 
                    value={corFundo} 
                    onChange={(e) => setCorFundo(e.target.value)}
                    className="flex-1 border border-gray-200 p-2.5 rounded-xl font-mono text-sm uppercase focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100">
          <button 
            type="submit" 
            disabled={saving}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3.5 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center shadow-sm"
          >
            {saving ? 'Salvando...' : 'Salvar Alterações'}
          </button>
        </div>

      </form>
    </div>
  );
}