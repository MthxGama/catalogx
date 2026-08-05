'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';

type RegraB2B = {
  id: string;
  titulo: string;
  tipo_regra: string;
  valor: number;
  status: string;
};

export default function RegrasB2BPage() {
  const [regras, setRegras] = useState<RegraB2B[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Estados do formulário
  const [titulo, setTitulo] = useState('');
  const [tipoRegra, setTipoRegra] = useState('desconto_percentual');
  const [valor, setValor] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchRegras = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('b2b_rules')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setRegras(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchRegras();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo || !valor) return;

    setSaving(true);
    const { data, error } = await supabase
      .from('b2b_rules')
      .insert([{
        titulo,
        tipo_regra: tipoRegra,
        valor: parseFloat(valor.replace(',', '.')),
        status: 'ativo'
      }])
      .select()
      .single();

    if (error) {
      alert('Erro ao criar regra B2B.');
    } else if (data) {
      setRegras([data, ...regras]);
      setTitulo('');
      setValor('');
    }
    setSaving(false);
  };

  const handleDelete = async (id: string) => {
    const confirmar = window.confirm('Deseja realmente excluir esta regra comercial?');
    if (!confirmar) return;

    const { error } = await supabase.from('b2b_rules').delete().eq('id', id);
    if (!error) {
      setRegras(regras.filter(r => r.id !== id));
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-6 md:px-10 pb-20 pt-8">
      
      {/* CABEÇALHO */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Regras Comerciais B2B</h1>
        <p className="text-sm text-gray-500 mt-1">Defina políticas de preços, descontos em massa e condições para revendedores</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* COLUNA ESQUERDA: Criar Regra */}
        <div className="md:col-span-1">
          <form onSubmit={handleAdd} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm sticky top-24 space-y-4">
            <h2 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-3">Nova Regra B2B</h2>
            
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Título da Regra</label>
              <input 
                type="text" 
                value={titulo} 
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ex: Desconto Atacado 10%" 
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Tipo de Aplicação</label>
              <select 
                value={tipoRegra} 
                onChange={(e) => setTipoRegra(e.target.value)}
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm bg-white"
              >
                <option value="desconto_percentual">Desconto Percentual (%)</option>
                <option value="pedido_minimo">Pedido Mínimo (R$)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Valor / Condição</label>
              <input 
                type="text" 
                value={valor} 
                onChange={(e) => setValor(e.target.value)}
                placeholder="Ex: 10 ou 500.00" 
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
                required
              />
            </div>

            <button 
              type="submit" 
              disabled={saving}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3 rounded-xl transition-all disabled:opacity-50 shadow-sm"
            >
              {saving ? 'Salvando...' : '+ Criar Regra'}
            </button>
          </form>
        </div>

        {/* COLUNA DIREITA: Listagem de Regras */}
        <div className="md:col-span-2">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-100 bg-gray-50/50">
              <h2 className="text-sm font-bold text-gray-700">Regras Ativas ({regras.length})</h2>
            </div>

            {loading ? (
              <div className="p-8 text-center text-sm font-bold text-gray-400 animate-pulse">Carregando regras...</div>
            ) : regras.length === 0 ? (
              <div className="p-12 text-center text-gray-400 text-sm">Nenhuma regra B2B cadastrada.</div>
            ) : (
              <div className="divide-y divide-gray-100">
                {regras.map((regra) => (
                  <div key={regra.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                    <div>
                      <h3 className="text-sm font-bold text-gray-900">{regra.titulo}</h3>
                      <p className="text-xs text-gray-500 mt-0.5">
                        {regra.tipo_regra === 'desconto_percentual' ? 'Desconto aplicado: ' : 'Valor mínimo exigido: '} 
                        <strong className="text-gray-800">{regra.valor}</strong>
                      </p>
                    </div>

                    <button 
                      onClick={() => handleDelete(regra.id)}
                      className="text-xs font-bold text-gray-400 hover:text-red-500 bg-white hover:bg-red-50 px-3 py-1.5 rounded-lg border border-gray-100 transition-all"
                    >
                      Excluir
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}