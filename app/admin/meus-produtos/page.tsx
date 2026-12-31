'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/src/lib/supabase';
import { useToast } from '@/src/components/ToastProvider';
import { formatCurrency, getFirstImageUrl } from '@/src/lib/format';
import type { Product } from '@/src/types/database';

export default function MeusProdutosPage() {
  const toast = useToast();
  const [produtos, setProdutos] = useState<Product[]>([]);
  const [busca, setBusca] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProdutos = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        toast.error('Erro ao carregar produtos.');
      } else if (data) {
        setProdutos(data as Product[]);
      }
      setLoading(false);
    };

    fetchProdutos();
  }, [toast]);

  const handleDelete = async (id: string, nome: string) => {
    const confirmar = window.confirm(
      `Tem certeza que deseja APAGAR o produto: ${nome}?`
    );
    if (!confirmar) return;

    const { error } = await supabase.from('products').delete().eq('id', id);

    if (error) {
      toast.error('Erro ao apagar o produto. Tente novamente.');
    } else {
      setProdutos((prev) => prev.filter((p) => p.id !== id));
      toast.success('Produto removido com sucesso.');
    }
  };

  const alternarVisibilidade = async (id: string, statusAtual: string | null | undefined) => {
    const novoStatus = statusAtual === 'ativo' ? 'inativo' : 'ativo';

    const { error } = await supabase
      .from('products')
      .update({ status: novoStatus })
      .eq('id', id);

    if (error) {
      toast.error('Erro ao atualizar visibilidade.');
      return;
    }

    setProdutos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, status: novoStatus } : p))
    );
    toast.info(
      novoStatus === 'ativo' ? 'Produto visível na loja.' : 'Produto ocultado da loja.'
    );
  };

  const termo = busca.trim().toLowerCase();
  const produtosFiltrados = termo
    ? produtos.filter(
        (p) =>
          p.title.toLowerCase().includes(termo) ||
          (p.sku || '').toLowerCase().includes(termo) ||
          (p.categoria || '').toLowerCase().includes(termo)
      )
    : produtos;

  return (
    <div className="w-full max-w-7xl mx-auto px-6 md:px-8 pb-20 pt-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            Meus Produtos
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Gerencie os itens do seu catálogo ({produtos.length})
          </p>
        </div>
        <Link
          href="/admin/novo"
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-sm transition-colors"
        >
          + Novo Produto
        </Link>
      </div>

      <div className="mb-6">
        <input
          type="search"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          placeholder="Filtrar por nome, SKU ou categoria..."
          className="w-full max-w-md bg-white border border-gray-200 px-4 py-2.5 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
        />
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-500 font-bold animate-pulse">
          Carregando catálogo...
        </div>
      ) : produtosFiltrados.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center text-gray-400">
          Nenhum produto encontrado.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {produtosFiltrados.map((produto) => {
            const isAtivo = produto.status === 'ativo';
            const imgUrl = getFirstImageUrl(produto.img_url);

            return (
              <div
                key={produto.id}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col group hover:shadow-md transition-all"
              >
                <div className="aspect-square bg-gray-50 relative border-b border-gray-100">
                  <div className="absolute top-3 left-3 z-10">
                    {isAtivo ? (
                      <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-2.5 py-1 rounded-md">
                        Ativo
                      </span>
                    ) : (
                      <span className="bg-red-100 text-red-700 text-xs font-bold px-2.5 py-1 rounded-md">
                        Inativo
                      </span>
                    )}
                  </div>
                  {imgUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imgUrl}
                      alt={produto.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300 text-sm">
                      Sem Imagem
                    </div>
                  )}
                </div>

                <div className="p-4 flex flex-col flex-1">
                  <p className="text-xs font-bold text-gray-400 mb-1">
                    SKU: {produto.sku || produto.procod || 'N/A'}
                  </p>
                  <h3
                    className="text-sm font-bold text-gray-800 leading-tight mb-2 line-clamp-2"
                    title={produto.title}
                  >
                    {produto.title}
                  </h3>
                  <p className="text-lg font-black text-gray-900">
                    {typeof produto.price === 'number' && produto.price > 0
                      ? formatCurrency(produto.price)
                      : 'Sob Consulta'}
                  </p>

                  <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => alternarVisibilidade(produto.id, produto.status)}
                      className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                        isAtivo
                          ? 'bg-gray-50 text-gray-500 hover:bg-orange-50 hover:text-orange-600'
                          : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'
                      }`}
                    >
                      {isAtivo ? 'Ocultar' : 'Mostrar'}
                    </button>

                    <div className="flex gap-2">
                      <Link
                        href={`/admin/editar/${encodeURIComponent(produto.id)}`}
                        className="text-xs font-bold text-gray-600 bg-gray-50 hover:bg-blue-50 hover:text-blue-600 px-3 py-1.5 rounded-lg transition-all"
                      >
                        Editar
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleDelete(produto.id, produto.title)}
                        className="text-xs font-bold text-gray-600 bg-gray-50 hover:bg-red-50 hover:text-red-600 px-3 py-1.5 rounded-lg transition-all cursor-pointer"
                      >
                        Excluir
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
