'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';
import { useToast } from '@/src/components/ToastProvider';
import type { Category } from '@/src/types/database';

export default function CategoriasPage() {
  const toast = useToast();
  const [categorias, setCategorias] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [novaCategoria, setNovaCategoria] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchCategorias = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('categories')
        .select('id, nome')
        .order('nome', { ascending: true });

      if (error) {
        toast.error('Erro ao carregar categorias.');
      } else if (data) {
        setCategorias(data as Category[]);
      }
      setLoading(false);
    };

    fetchCategorias();
  }, [toast]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = novaCategoria.trim();
    if (!cleaned) return;

    setSaving(true);
    const { data, error } = await supabase
      .from('categories')
      .insert([{ nome: cleaned }])
      .select('id, nome')
      .maybeSingle();

    if (error || !data) {
      console.error('Erro ao criar categoria:', error);
      toast.error('Erro ao criar categoria. Verifique se ela já existe.');
    } else {
      setCategorias((prev) =>
        [...prev, data as Category].sort((a, b) => a.nome.localeCompare(b.nome))
      );
      setNovaCategoria('');
      toast.success('Categoria adicionada!');
    }
    setSaving(false);
  };

  const handleDelete = async (id: string, nome: string) => {
    const confirmar = window.confirm(
      `Tem certeza que deseja excluir a categoria "${nome}"?`
    );
    if (!confirmar) return;

    const { error } = await supabase.from('categories').delete().eq('id', id);

    if (error) {
      toast.error('Erro ao excluir. Verifique se existem produtos usando esta categoria.');
    } else {
      setCategorias((prev) => prev.filter((cat) => cat.id !== id));
      toast.success('Categoria removida.');
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-6 md:px-10 pb-20 pt-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
          Categorias
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Organize seus produtos por seções (Ex: Camisetas, Calçados)
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <form
            onSubmit={handleAdd}
            className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm sticky top-8"
          >
            <h2 className="text-sm font-bold text-gray-900 mb-4">
              Nova Categoria
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-gray-500 mb-1 uppercase tracking-wider">
                  Nome
                </label>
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
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3 rounded-xl transition-all disabled:opacity-50 shadow-sm cursor-pointer"
              >
                {saving ? 'Adicionando...' : '+ Adicionar'}
              </button>
            </div>
          </form>
        </div>

        <div className="md:col-span-2">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-gray-100 bg-gray-50/50">
              <h2 className="text-sm font-bold text-gray-700">
                Categorias Cadastradas ({categorias.length})
              </h2>
            </div>

            {loading ? (
              <div className="p-8 text-center text-sm font-bold text-gray-400 animate-pulse">
                Carregando...
              </div>
            ) : categorias.length === 0 ? (
              <div className="p-12 text-center">
                <p className="text-sm text-gray-500 font-medium">
                  Nenhuma categoria criada.
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Use o formulário ao lado para adicionar.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-gray-100">
                {categorias.map((cat) => (
                  <li
                    key={cat.id}
                    className="p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
                  >
                    <span className="text-sm font-bold text-gray-800">
                      {cat.nome}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleDelete(cat.id, cat.nome)}
                      className="text-xs font-bold text-gray-400 hover:text-red-500 bg-white hover:bg-red-50 px-3 py-1.5 rounded-lg border border-gray-100 hover:border-red-100 transition-all cursor-pointer"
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
