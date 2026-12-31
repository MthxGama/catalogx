'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';
import { useToast } from '@/src/components/ToastProvider';

export default function PagamentosPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [recordId, setRecordId] = useState<number | string | null>(null);

  const [pixTipoChave, setPixTipoChave] = useState('cpf');
  const [pixChave, setPixChave] = useState('');
  const [beneficiarioNome, setBeneficiarioNome] = useState('');
  const [instrucoes, setInstrucoes] = useState('');

  useEffect(() => {
    const fetchPaymentSettings = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('payment_settings')
        .select('*')
        .limit(1)
        .maybeSingle();

      if (!error && data) {
        setRecordId(data.id ?? null);
        setPixTipoChave(data.pix_tipo_chave || 'cpf');
        setPixChave(data.pix_chave || '');
        setBeneficiarioNome(data.beneficiario_nome || '');
        setInstrucoes(data.instrucoes || '');
      }
      setLoading(false);
    };

    fetchPaymentSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const payload = {
      pix_tipo_chave: pixTipoChave,
      pix_chave: pixChave.trim(),
      beneficiario_nome: beneficiarioNome.trim(),
      instrucoes: instrucoes.trim(),
    };

    let error;
    if (recordId !== null) {
      const res = await supabase
        .from('payment_settings')
        .update(payload)
        .eq('id', recordId);
      error = res.error;
    } else {
      const res = await supabase
        .from('payment_settings')
        .insert([payload])
        .select('id')
        .maybeSingle();
      error = res.error;
      if (res.data?.id !== undefined) setRecordId(res.data.id);
    }

    setSaving(false);

    if (error) {
      console.error(error);
      toast.error('Erro ao salvar as configurações de pagamento.');
    } else {
      toast.success('Configurações de pagamento salvas com sucesso!');
    }
  };

  if (loading) {
    return (
      <div className="w-full max-w-5xl mx-auto px-6 md:px-10 py-20 text-center font-bold text-gray-400 animate-pulse">
        Carregando dados de pagamento...
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-6 md:px-10 pb-20 pt-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
          Formas de Pagamento
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Configure os dados de recebimento Pix e instruções exibidas aos clientes na sacola de orçamento
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6 max-w-3xl mx-auto"
      >
        <div>
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-100 pb-3">
            Recebimento via Pix
          </h2>

          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Tipo de Chave
                </label>
                <select
                  value={pixTipoChave}
                  onChange={(e) => setPixTipoChave(e.target.value)}
                  className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm bg-white"
                >
                  <option value="cpf">CPF / CNPJ</option>
                  <option value="email">E-mail</option>
                  <option value="telefone">Telefone</option>
                  <option value="aleatoria">Chave Aleatória</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Chave Pix
                </label>
                <input
                  type="text"
                  value={pixChave}
                  onChange={(e) => setPixChave(e.target.value)}
                  placeholder="Digite sua chave Pix..."
                  className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Nome do Beneficiário / Titular
              </label>
              <input
                type="text"
                value={beneficiarioNome}
                onChange={(e) => setBeneficiarioNome(e.target.value)}
                placeholder="Ex: Nome da sua Empresa Ltda"
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Instruções de Pagamento para o Cliente
              </label>
              <textarea
                value={instrucoes}
                onChange={(e) => setInstrucoes(e.target.value)}
                rows={4}
                placeholder="Ex: Envie o comprovante do Pix via WhatsApp após finalizar o pedido..."
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm resize-none"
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
            {saving ? 'Salvando...' : 'Salvar Dados de Pagamento'}
          </button>
        </div>
      </form>
    </div>
  );
}
