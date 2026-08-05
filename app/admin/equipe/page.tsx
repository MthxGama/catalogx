'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';

type MembroEquipe = {
  id: string;
  nome: string;
  email: string;
  funcao: string;
  status: string;
};

export default function EquipePage() {
  const [membros, setMembros] = useState<MembroEquipe[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Estados do formulário de convite
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [funcao, setFuncao] = useState('atendente');
  const [saving, setSaving] = useState(false);

  const fetchMembros = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('store_team')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setMembros(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchMembros();
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome || !email) return;

    setSaving(true);
    const { data, error } = await supabase
      .from('store_team')
      .insert([{
        nome,
        email,
        funcao,
        status: 'ativo'
      }])
      .select()
      .single();

    if (error) {
      alert('Erro ao adicionar membro à equipe.');
    } else if (data) {
      setMembros([data, ...membros]);
      setNome('');
      setEmail('');
    }
    setSaving(false);
  };

  const handleDelete = async (id: string, membroNome: string) => {
    const confirmar = window.confirm(`Deseja remover o acesso de ${membroNome}?`);
    if (!confirmar) return;

    const { error } = await supabase.from('store_team').delete().eq('id', id);
    if (!error) {
      setMembros(membros.filter(m => m.id !== id));
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-6 md:px-10 pb-20 pt-8">
      
      {/* CABEÇALHO */}
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Gestão de Equipe</h1>
          <span className="bg-amber-50 border border-amber-200 text-amber-700 text-xs font-bold px-2.5 py-0.5 rounded-md">Pro</span>
        </div>
        <p className="text-sm text-gray-500 mt-1">Adicione colaboradores e gerencie permissões de acesso ao painel do catálogo</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* COLUNA ESQUERDA: Convidar / Adicionar Membro */}
        <div className="md:col-span-1">
          <form onSubmit={handleAdd} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm sticky top-24 space-y-4">
            <h2 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-3">Novo Colaborador</h2>
            
            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Nome</label>
              <input 
                type="text" 
                value={nome} 
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex: Carlos Silva" 
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">E-mail de Acesso</label>
              <input 
                type="email" 
                value={email} 
                onChange={(e) => setEmail(e.target.value)}
                placeholder="carlos@sualoja.com" 
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Função / Permissão</label>
              <select 
                value={funcao} 
                onChange={(e) => setFuncao(e.target.value)}
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm bg-white"
              >
                <option value="atendente">Atendente (Gerencia Pedidos)</option>
                <option value="gerente">Gerente (Catálogo e Pedidos)</option>
                <option value="administrador">Administrador (Acesso Total)</option>
              </select>
            </div>

            <button 
              type="submit" 
              disabled={saving}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3 rounded-xl transition-all disabled:opacity-50 shadow-sm"
            >
              {saving ? 'Convidando...' : '+ Convidar Membro'}
            </button>
          </form>
        </div>

        {/* COLUNA DIREITA: Listagem de Membros */}
        <div className="md:col-span-2">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-100 bg-gray-50/50">
              <h2 className="text-sm font-bold text-gray-700">Membros da Equipe ({membros.length})</h2>
            </div>

            {loading ? (
              <div className="p-8 text-center text-sm font-bold text-gray-400 animate-pulse">Carregando equipe...</div>
            ) : membros.length === 0 ? (
              <div className="p-12 text-center text-gray-400 text-sm">Nenhum membro cadastrado além de você.</div>
            ) : (
              <div className="divide-y divide-gray-100">
                {membros.map((membro) => (
                  <div key={membro.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-bold text-gray-900">{membro.nome}</h3>
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-gray-100 text-gray-600 rounded">
                          {membro.funcao}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-0.5">{membro.email}</p>
                    </div>

                    <button 
                      onClick={() => handleDelete(membro.id, membro.nome)}
                      className="text-xs font-bold text-gray-400 hover:text-red-500 bg-white hover:bg-red-50 px-3 py-1.5 rounded-lg border border-gray-100 transition-all"
                    >
                      Remover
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