'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';

export default function AtendimentoPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [whatsapp, setWhatsapp] = useState('');
  const [mensagemPadrao, setMensagemPadrao] = useState('');
  const [horarioAtendimento, setHorarioAtendimento] = useState('');

  // Busca os dados de atendimento atuais ao carregar a página
  useEffect(() => {
    const fetchContactSettings = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('store_contact')
        .select('*')
        .limit(1)
        .single();

      if (!error && data) {
        setWhatsapp(data.whatsapp || '');
        setMensagemPadrao(data.mensagem_padrao || '');
        setHorarioAtendimento(data.horario_atendimento || '');
      }
      setLoading(false);
    };

    fetchContactSettings();
  }, []);

  // Salva ou atualiza as configurações no Supabase
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const { data: existingData } = await supabase
      .from('store_contact')
      .select('id')
      .limit(1)
      .single();

    let error;

    if (existingData) {
      const res = await supabase
        .from('store_contact')
        .update({
          whatsapp: whatsapp,
          mensagem_padrao: mensagemPadrao,
          horario_atendimento: horarioAtendimento,
        })
        .eq('id', existingData.id);
      error = res.error;
    } else {
      const res = await supabase
        .from('store_contact')
        .insert([{
          whatsapp: whatsapp,
          mensagem_padrao: mensagemPadrao,
          horario_atendimento: horarioAtendimento,
        }]);
      error = res.error;
    }

    setSaving(false);

    if (error) {
      console.error(error);
      alert('Erro ao salvar as configurações de atendimento.');
    } else {
      alert('Configurações de atendimento salvas com sucesso!');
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
      
      {/* CABEÇALHO */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Canais de Atendimento</h1>
        <p className="text-sm text-gray-500 mt-1">Configure o WhatsApp de contato e as mensagens direcionadas para os seus clientes</p>
      </div>

      <form onSubmit={handleSave} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6 max-w-3xl mx-auto">
        
        <div>
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-100 pb-3">
            Suporte e Vendas via WhatsApp
          </h2>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Número do WhatsApp (com DDD)</label>
              <input 
                type="text" 
                value={whatsapp} 
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="Ex: 41999999999" 
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
              />
              <p className="text-xs text-gray-400 mt-1">Insira apenas números com o DDD (Ex: 41988887777).</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Mensagem Padrão de Boas-Vindas / Pedido</label>
              <textarea 
                value={mensagemPadrao} 
                onChange={(e) => setMensagemPadrao(e.target.value)}
                rows={4}
                placeholder="Ex: Olá, vim através do catálogo e gostaria de tirar dúvidas sobre os produtos..." 
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm resize-none"
              ></textarea>
              <p className="text-xs text-gray-400 mt-1">Texto que aparecerá pré-preenchido quando o cliente clicar no botão do WhatsApp na vitrine.</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Horário de Atendimento (Opcional)</label>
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
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3.5 rounded-xl transition-all disabled:opacity-50 shadow-sm uppercase tracking-wide"
          >
            {saving ? 'Salvando...' : 'Salvar Configurações de Atendimento'}
          </button>
        </div>

      </form>
    </div>
  );
}