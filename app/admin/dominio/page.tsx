'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';
import { useToast } from '@/src/components/ToastProvider';

export default function DominioProprioPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [recordId, setRecordId] = useState<number | string | null>(null);
  const [dominio, setDominio] = useState('');
  const [status, setStatus] = useState('pendente');

  useEffect(() => {
    const fetchDomain = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('store_domains')
        .select('*')
        .limit(1)
        .maybeSingle();

      if (!error && data) {
        setRecordId(data.id ?? null);
        setDominio(data.dominio || '');
        setStatus(data.status || 'pendente');
      }
      setLoading(false);
    };

    fetchDomain();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const dominioFormatado = dominio
      .toLowerCase()
      .replace(/^(https?:\/\/)?(www\.)?/, '')
      .replace(/\/.*$/, '')
      .trim();

    if (!dominioFormatado || !dominioFormatado.includes('.')) {
      toast.error('Por favor, informe um domínio válido (ex: sualoja.com.br).');
      return;
    }

    setSaving(true);

    let error;
    if (recordId !== null) {
      const res = await supabase
        .from('store_domains')
        .update({ dominio: dominioFormatado, status: 'pendente' })
        .eq('id', recordId);
      error = res.error;
    } else {
      const res = await supabase
        .from('store_domains')
        .insert([{ dominio: dominioFormatado, status: 'pendente' }])
        .select('id')
        .maybeSingle();
      error = res.error;
      if (res.data?.id !== undefined) setRecordId(res.data.id);
    }

    setSaving(false);

    if (error) {
      console.error(error);
      toast.error('Erro ao salvar o domínio.');
    } else {
      setDominio(dominioFormatado);
      setStatus('pendente');
      toast.success('Domínio salvo! Configure os apontamentos DNS abaixo.');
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
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            Domínio Próprio
          </h1>
          <span className="bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold px-2.5 py-0.5 rounded-md">
            Pro
          </span>
        </div>
        <p className="text-sm text-gray-500 mt-1">
          Conecte o seu próprio endereço web personalizado (ex: sualoja.com.br) à vitrine do catálogo
        </p>
      </div>

      <div className="max-w-3xl mx-auto space-y-6">
        <form
          onSubmit={handleSave}
          className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6"
        >
          <div>
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-100 pb-3">
              Configuração de Endereço
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Seu Domínio Personalizado
                </label>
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
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm px-6 rounded-xl transition-all disabled:opacity-50 shadow-sm uppercase tracking-wide cursor-pointer"
                  >
                    {saving ? 'Salvando...' : 'Salvar Domínio'}
                  </button>
                </div>
                <p className="text-xs text-gray-400 mt-1">
                  Não inclua http:// ou https://, apenas o endereço base do site.
                </p>
              </div>

              {dominio && (
                <div className="flex items-center gap-2 pt-2">
                  <span className="text-xs font-semibold text-gray-500">
                    Status atual:
                  </span>
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-md ${
                      status === 'ativo'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-amber-100 text-amber-700'
                    }`}
                  >
                    {status === 'ativo'
                      ? 'Conectado e Ativo'
                      : 'Aguardando Apontamento DNS'}
                  </span>
                </div>
              )}
            </div>
          </div>
        </form>

        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-4">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 pb-3">
            Instruções de Apontamento DNS (Vercel)
          </h2>
          <p className="text-xs text-gray-600 leading-relaxed">
            Após adicionar o domínio também nas configurações de domínio do seu projeto na Vercel, configure as entradas abaixo no painel do seu registrador (Registro.br, Cloudflare, Hostinger, etc.):
          </p>

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 font-mono text-xs text-gray-700 space-y-2">
            <div className="flex flex-wrap justify-between gap-2 items-center border-b border-gray-200/60 pb-2">
              <span>
                Tipo: <b>A</b>
              </span>
              <span>
                Host: <b>@</b>
              </span>
              <span>
                Valor: <b>76.76.21.21</b>
              </span>
            </div>
            <div className="flex flex-wrap justify-between gap-2 items-center pt-1">
              <span>
                Tipo: <b>CNAME</b>
              </span>
              <span>
                Host: <b>www</b>
              </span>
              <span>
                Alvo: <b>cname.vercel-dns.com</b>
              </span>
            </div>
          </div>
          <p className="text-[11px] text-gray-400">
            * A propagação do DNS pode levar de 1 a 24 horas.
          </p>
        </div>
      </div>
    </div>
  );
}
