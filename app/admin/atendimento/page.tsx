'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';
import { useToast } from '@/src/components/ToastProvider';

export default function AtendimentoPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [contactId, setContactId] = useState<number | string | null>(null);

  const [whatsapp, setWhatsapp] = useState('');
  const [mensagemPadrao, setMensagemPadrao] = useState('');
  const [horarioAtendimento, setHorarioAtendimento] = useState('');

  useEffect(() => {
    const fetchContactSettings = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('store_contact')
        .select('*')
        .limit(1)
        .maybeSingle();

      if (!error && data) {
        setContactId(data.id ?? null);
        setWhatsapp(data.whatsapp || '');
        setMensagemPadrao(data.mensagem_padrao || '');
        setHorarioAtendimento(data.horario_atendimento || '');
      }
      setLoading(false);
    };

    fetchContactSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      whatsapp: whatsapp.replace(/\D/g, ''),
      mensagem_padrao: mensagemPadrao.trim(),
      horario_atendimento: horarioAtendimento.trim(),
    };

    let error;
    if (contactId !== null) {
      const res = await supabase
        .from('store_contact')
        .update(payload)
        .eq('id', contactId);
      error = res.error;
    } else {
      const res = await supabase
        .from('store_contact')
        .insert([payload])
        .select('id')
        .maybeSingle();
      error = res.error;
      if (res.data?.id !== undefined) setContactId(res.data.id);
    }

    setSaving(false);

    if (error) {
      console.error(error);
      toast.error('Erro ao salvar as configurações de atendimento.');
    } else {
      setWhatsapp(payload.whatsapp);
      toast.success('Configurações de atendimento salvas com sucesso!');
    }
  };

  if (loading) {
    return (
      <div className="w-full max-w-5xl mx-auto px-6 md:px-10 py-20 text-center font-bold text-gray-400 animate-pulse">
        Carregando dados de atendimento...
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-6 md:px-10 pb-20 pt-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
          Canais de Atendimento
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Configure o WhatsApp de contato e as mensagens direcionadas para os seus clientes
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6 max-w-3xl mx-auto"
      >
        <div>
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-100 pb-3">
            Suporte e Vendas via WhatsApp
          </h2>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Número do WhatsApp (com DDD)
              </label>
              <input
                type="text"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="Ex: 41999999999"
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
              />
              <p className="text-xs text-gray-400 mt-1">
                Insira apenas números com o DDD (Ex: 41988887777). O código do Brasil (55) é tratado automaticamente.
              </p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Mensagem Padrão de Boas-Vindas / Pedido
              </label>
              <textarea
                value={mensagemPadrao}
                onChange={(e) => setMensagemPadrao(e.target.value)}
                rows={4}
                placeholder="Ex: Olá, vim através do catálogo e gostaria de tirar dúvidas sobre os produtos..."
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm resize-none"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Horário de Atendimento (Opcional)
              </label>
              <input
                type="text"
                value={horarioAtendimento}
                onChange={(e) => setHorarioAtendimento(e.target.value)}
                placeholder="Ex: Seg a Sex das 09h às 18h"
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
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
            {saving ? 'Salvando...' : 'Salvar Configurações de Atendimento'}
          </button>
        </div>
      </form>
    </div>
  );
}
