'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/src/lib/supabase';
import Link from 'next/link';

export default function MeusProdutos() {
  const [produtos, setProdutos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sobreTitulo, setSobreTitulo] = useState('');
  const [sobreTexto, setSobreTexto] = useState('');
  const [sobreImagem, setSobreImagem] = useState('');

  const fetchProdutos = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setProdutos(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProdutos();
  }, []);

  // DELETE AGORA USA O 'id' DO SUPABASE (Mais seguro que SKU)
  const handleDelete = async (id: string, nome: string) => {
    const confirmar = window.confirm(`Tem certeza que deseja APAGAR o produto: ${nome}?`);
    if (!confirmar) return;

    const { error } = await supabase.from('products').delete().eq('id', id);

    if (error) {
      alert('Erro ao apagar o produto. Tente novamente.');
    } else {
      setProdutos(produtos.filter((p) => p.id !== id));
    }
  };

  // ATUALIZAR STATUS AGORA USA 'status' ('ativo'/'inativo') E BUSCA PELO 'id'
  const alternarVisibilidade = async (id: string, statusAtual: string) => {
    const novoStatus = statusAtual === 'ativo' ? 'inativo' : 'ativo';

    const { error } = await supabase
      .from('products')
      .update({ status: novoStatus })
      .eq('id', id);

    if (!error) {
      setProdutos(produtos.map(p => 
        p.id === id ? { ...p, status: novoStatus } : p
      ));
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto pb-20">
      
      {/* CABEÇALHO */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Meus Produtos</h1>
          <p className="text-sm text-gray-500 mt-1">Gerencie os itens do seu catálogo</p>
        </div>
        <Link href="/admin/novo" className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-sm">
          + Novo Produto
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-500 font-bold animate-pulse">Carregando catálogo...</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {produtos.map((produto) => {
            const isAtivo = produto.status === 'ativo';
            
            return (
              <div key={produto.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col group hover:shadow-md transition-all">
                
                {/* IMAGEM E BADGE */}
                <div className="aspect-square bg-gray-50 relative border-b border-gray-100">
                  <div className="absolute top-3 left-3 z-10">
                    {isAtivo ? (
                      <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-2.5 py-1 rounded-md">Ativo</span>
                    ) : (
                      <span className="bg-red-100 text-red-700 text-xs font-bold px-2.5 py-1 rounded-md">Inativo</span>
                    )}
                  </div>
                  {produto.img_url ? (
                    <img src={produto.img_url} alt={produto.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300">Sem Imagem</div>
                  )}
                </div>

                {/* INFORMAÇÕES */}
                <div className="p-4 flex flex-col flex-1">
                  <p className="text-xs font-bold text-gray-400 mb-1">SKU: {produto.sku}</p>
                  <h3 className="text-sm font-bold text-gray-800 leading-tight mb-2 line-clamp-2">{produto.title}</h3>
                  <p className="text-lg font-black text-gray-900">
                    {produto.price ? `R$ ${produto.price.toFixed(2).replace('.', ',')}` : 'Sob Consulta'}
                  </p>
                  
                  {/* AÇÕES */}
                  <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                    <button 
                      onClick={() => alternarVisibilidade(produto.id, produto.status)}
                      className={`text-xs font-bold ${isAtivo ? 'text-gray-500 hover:text-orange-500' : 'text-emerald-600 hover:text-emerald-700'}`}
                    >
                      {isAtivo ? 'Ocultar' : 'Mostrar'}
                    </button>
                    
                    <div className="flex gap-3">
                      <Link href={`/admin/editar/${produto.id}`} className="text-gray-400 hover:text-blue-600">Editar</Link>
                      <button onClick={() => handleDelete(produto.id, produto.title)} className="text-gray-400 hover:text-red-500">Excluir</button>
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