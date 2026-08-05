'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';

export default function DominioPróprioPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dominio, setDominio] = useState('');
  const [status, setStatus] = useState('pendente');

  // Busca o domínio configurado atual ao carregar a página
  useEffect(() => {
    const fetchDomain = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('store_domains')
        .select('*')
        .limit(1)
        .single();

      if (!error && data) {
        setDominio(data.dominio || '');
        setStatus(data.status || 'pendente');
      }
      setLoading(false);
    };

    fetchDomain();
  }, []);

  // Salva ou atualiza o domínio no Supabase
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dominio.trim()) {
      alert('Por favor, informe um domínio válido.');
      return;
    }

    setSaving(true);

    const { data: existingData } = await supabase
      .from('store_domains')
      .select('id')
      .limit(1)
      .single();

    let error;

    const dominioFormatado = dominio.toLowerCase().replace(/^(https?:\/\/)?(www\.)?/, '').trim();

    if (existingData) {
      const res = await supabase
        .from('store_domains')
        .update({
          dominio: dominioFormatado,
          status: 'pendente',
        })
        .eq('id', existingData.id);
      error = res.error;
    } else {
      const res = await supabase
        .from('store_domains')
        .insert([{
          dominio: dominioFormatado,
          status: 'pendente',
        }]);
      error = res.error;
    }

    setSaving(false);

    if (error) {
      console.error(error);
      alert('Erro ao salvar o domínio.');
    } else {
      setStatus('pendente');
      alert('Domínio cadastrado com sucesso! Configure os apontamentos DNS abaixo.');
    }
  };

  if (loading) {
    return (
      <div className="w-full max-w-5xl mx-auto px-6 md:px-10 py-20 text-center font-bold text-gray-400 animate-pulse">
        Carregando configurações de domínio...
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-6 md:px-10 pb-20 pt-8">
      
      {/* CABEÇALHO */}
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Domínio Próprio</h1>
          <span className="bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold px-2.5 py-0.5 rounded-md">Pro</span>
        </div>
        <p className="text-sm text-gray-500 mt-1">Conecte o seu próprio endereço web personalizado (ex: sua loja.com.br) à vitrine do catálogo</p>
      </div>

      <div className="max-w-3xl mx-auto space-y-6">
        
        {/* FORMULÁRIO DE DOMÍNIO */}
        <form onSubmit={handleSave} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6">
          <div>
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-100 pb-3">
              Configuração de Endereço
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Seu Domínio Personalizado</label>
                <div className="flex gap-3">
                  <input 
                    type="text" 
                    value={dominio} 
                    onChange={(e) => setDominio(e.target.value)}
                    placeholder="Ex: sualoja.com.br" 
                    className="flex-1 border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
                  />
                  <button 
                    type="submit" 
                    disabled={saving}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-6 rounded-xl transition-all disabled:opacity-50 shadow-sm uppercase tracking-wide"
                  >
                    {saving ? 'Salvando...' : 'Salvar Domínio'}
                  </button>
                </div>
                <p className="text-xs text-gray-400 mt-1">Não inclua http:// ou https://, apenas o endereço base do site.</p>
              </div>

              {dominio && (
                <div className="flex items-center gap-2 pt-2">
                  <span className="text-xs font-semibold text-gray-500">Status atual:</span>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-md ${
                    status === 'ativo' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {status === 'ativo' ? '🟢 Conectado e Ativo' : '🟡 Aguardando Apontamento DNS'}
                  </span>
                </div>
              )}
            </div>
          </div>
        </form>

        {/* INSTRUÇÕES DE DNS */}
        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 pb-3">
            Instruções de Apontamento DNS
          </h2>
          <p className="text-xs text-gray-600 leading-relaxed">
            Para que seu domínio aponte corretamente para o nosso servidor, acesse o painel onde você comprou o seu domínio (Registro.br, Hostinger, GoDaddy, etc.) e adicione as seguintes entradas de DNS:
          </p>

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 font-mono text-xs text-gray-700 space-y-2">
            <div className="flex justify-between items-center border-b border-gray-200/60 pb-2">
              <span>Tipo: <b>A</b></span>
              <span>Nome / Host: <b>@</b></span>
              <span>Valor / IP: <b>192.0.2.1 (Exemplo IP)</b></span>
            </div>
            <div className="flex justify-between items-center pt-1">
              <span>Tipo: <b>CNAME</b></span>
              <span>Nome / Host: <b>www</b></span>
              <span>Valor / Alvo: <b>app.catalogx.com</b></span>
            </div>
          </div>
          <p className="text-[11px] text-gray-400">
            * A propagação do DNS pode levar de 1 a 24 horas para atualizar completamente em toda a internet.
          </p>
        </div>

      </div>
    </div>
  );
}