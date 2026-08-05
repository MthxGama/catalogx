'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';

type Pedido = {
  id: string;
  cliente_nome: string;
  cliente_whatsapp: string;
  itens: any[];
  total: number;
  status: string;
  created_at: string;
};

export default function PedidosPage() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPedidos = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setPedidos(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPedidos();
  }, []);

  // Função para alterar o status do pedido
  const atualizarStatus = async (id: string, novoStatus: string) => {
    const { error } = await supabase
      .from('orders')
      .update({ status: novoStatus })
      .eq('id', id);

    if (!error) {
      setPedidos(pedidos.map(p => p.id === id ? { ...p, status: novoStatus } : p));
    } else {
      alert('Erro ao atualizar o status do pedido.');
    }
  };

  const formatarMoeda = (valor: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-6 md:px-10 pb-20 pt-8">
      
      {/* CABEÇALHO */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Gerenciamento de Pedidos</h1>
        <p className="text-sm text-gray-500 mt-1">Acompanhe as vendas realizadas e o status de entrega dos pedidos</p>
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-400 font-bold animate-pulse">Carregando pedidos...</div>
      ) : pedidos.length === 0 ? (
        <div className="bg-white border border-gray-100 rounded-2xl p-12 text-center shadow-sm">
          <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>
          </div>
          <h3 className="text-lg font-bold text-gray-900 mb-1">Nenhum pedido recebido ainda</h3>
          <p className="text-gray-500 text-sm">Assim que os clientes finalizarem compras na vitrine, elas aparecerão aqui.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {pedidos.map((pedido) => (
            <div key={pedido.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              
              <div className="space-y-1">
                <div className="flex items-center gap-3">
                  <h3 className="font-bold text-gray-900 text-base">{pedido.cliente_nome}</h3>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-md ${
                    pedido.status === 'pago' ? 'bg-emerald-100 text-emerald-700' :
                    pedido.status === 'enviado' ? 'bg-blue-100 text-blue-700' :
                    'bg-amber-100 text-amber-700'
                  }`}>
                    {pedido.status.toUpperCase()}
                  </span>
                </div>
                <p className="text-xs text-gray-400">WhatsApp: {pedido.cliente_whatsapp || 'Não informado'}</p>
                <p className="text-xs text-gray-400">Data: {new Date(pedido.created_at).toLocaleDateString('pt-BR')} às {new Date(pedido.created_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</p>
                
                {/* LISTA DE ITENS DO PEDIDO */}
                <div className="mt-3 pt-3 border-t border-gray-50 space-y-1">
                  {pedido.itens?.map((item, index) => (
                    <p key={index} className="text-xs text-gray-600">
                      • {item.quantidade || 1}x {item.title} — {formatarMoeda(item.price || 0)}
                    </p>
                  ))}
                </div>
              </div>

              {/* VALOR E AÇÕES */}
              <div className="flex flex-col md:items-end gap-3 w-full md:w-auto border-t md:border-t-0 pt-4 md:pt-0 border-gray-100">
                <div className="text-left md:text-right">
                  <span className="text-xs text-gray-400 block">Total do Pedido</span>
                  <span className="text-lg font-black text-gray-900">{formatarMoeda(pedido.total)}</span>
                </div>

                <div className="flex items-center gap-2">
                  <select 
                    value={pedido.status}
                    onChange={(e) => atualizarStatus(pedido.id, e.target.value)}
                    className="border border-gray-200 bg-gray-50 text-xs font-bold p-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="pendente">Pendente</option>
                    <option value="pago">Pago</option>
                    <option value="enviado">Enviado</option>
                    <option value="cancelado">Cancelado</option>
                  </select>
                </div>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
}