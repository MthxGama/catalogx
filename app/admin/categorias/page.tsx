'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';

type Categoria = {
  id: string;
  nome: string;
};

export default function CategoriasPage() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Estado para o formulário de nova categoria
  const [novaCategoria, setNovaCategoria] = useState('');
  const [saving, setSaving] = useState(false);

  // Busca as categorias ao carregar a página
  const fetchCategorias = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('nome', { ascending: true });

    if (!error && data) {
      setCategorias(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCategorias();
  }, []);

  // Adiciona uma nova categoria
  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!novaCategoria.trim()) return;

    setSaving(true);
    const { data, error } = await supabase
      .from('categories')
      .insert([{ nome: novaCategoria.trim() }])
      .select()
      .single();

    if (error) {
      console.error('ERRO DETALHADO DO SUPABASE:', error);
      alert(`Erro no banco de dados: ${error.message} (Código: ${error.code})`);
    } else if (data) {
      setCategorias([...categorias, data].sort((a, b) => a.nome.localeCompare(b.nome)));
      setNovaCategoria(''); // Limpa o campo
    }
    setSaving(false);
  };

  // Exclui uma categoria
  const handleDelete = async (id: string, nome: string) => {
    const confirmar = window.confirm(`Tem certeza que deseja excluir a categoria "${nome}"?`);
    if (!confirmar) return;

    const { error } = await supabase.from('categories').delete().eq('id', id);

    if (error) {
      alert('Erro ao excluir. Verifique se existem produtos usando esta categoria.');
    } else {
      setCategorias(categorias.filter((cat) => cat.id !== id));
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-6 md:px-10 pb-20 pt-8">
      
      {/* CABEÇALHO */}
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Categorias</h1>
          <p className="text-sm text-gray-500 mt-1">Organize seus produtos por seções (Ex: Camisetas, Calçados)</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* COLUNA ESQUERDA: Formulário para Adicionar */}
        <div className="md:col-span-1">
          <form onSubmit={handleAdd} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm sticky top-24">
            <h2 className="text-sm font-bold text-gray-900 mb-4">Nova Categoria</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">Nome</label>
                <input 
                  type="text" 
                  value={novaCategoria} 
                  onChange={(e) => setNovaCategoria(e.target.value)}
                  placeholder="Ex: Eletrônicos"
                  className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm transition-all"
                  required
                />
              </div>
              <button 
                type="submit" 
                disabled={saving || !novaCategoria.trim()}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3 rounded-xl transition-all disabled:opacity-50 shadow-sm"
              >
                {saving ? 'Adicionando...' : '+ Adicionar'}
              </button>
            </div>
          </form>
        </div>

        {/* COLUNA DIREITA: Lista de Categorias */}
        <div className="md:col-span-2">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-100 bg-gray-50/50">
              <h2 className="text-sm font-bold text-gray-700">Categorias Cadastradas ({categorias.length})</h2>
            </div>
            
            {loading ? (
              <div className="p-8 text-center text-sm font-bold text-gray-400 animate-pulse">
                Carregando...
              </div>
            ) : categorias.length === 0 ? (
              <div className="p-12 text-center">
                <div className="w-12 h-12 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-3">
                  <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>
                </div>
                <p className="text-sm text-gray-500 font-medium">Nenhuma categoria criada.</p>
                <p className="text-xs text-gray-400 mt-1">Use o formulário ao lado para adicionar.</p>
              </div>
            ) : (
              <ul className="divide-y divide-gray-100">
                {categorias.map((cat) => (
                  <li key={cat.id} className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors group">
                    <span className="text-sm font-bold text-gray-800">{cat.nome}</span>
                    
                    <button 
                      onClick={() => handleDelete(cat.id, cat.nome)}
                      className="text-xs font-bold text-gray-400 hover:text-red-500 bg-white hover:bg-red-50 px-3 py-1.5 rounded-lg border border-transparent hover:border-red-100 transition-all opacity-0 group-hover:opacity-100"
                      title="Excluir categoria"
                    >
                      Excluir
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}