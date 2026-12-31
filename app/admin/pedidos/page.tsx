'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/src/lib/supabase';
import { formatCurrency } from '@/src/lib/format';
import { useToast } from '@/src/components/ToastProvider';
import type { Pedido } from '@/src/types/database';

const PAGE_SIZE = 20;

export default function DashboardPedidosPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [page, setPage] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [totalValor, setTotalValor] = useState(0);

  useEffect(() => {
    const fetchMetrics = async () => {
      const { data, count, error } = await supabase
        .from('pedidos')
        .select('valor_total', { count: 'exact' });

      if (!error && data) {
        setTotalCount(count ?? data.length);
        const sum = data.reduce(
          (acc, curr) => acc + (Number(curr.valor_total) || 0),
          0
        );
        setTotalValor(sum);
      }
    };

    fetchMetrics();
  }, []);

  useEffect(() => {
    const fetchPage = async () => {
      setLoading(true);
      const from = page * PAGE_SIZE;
      const to = from + PAGE_SIZE - 1;

      const { data, error } = await supabase
        .from('pedidos')
        .select('*')
        .order('created_at', { ascending: false })
        .range(from, to);

      if (error) {
        console.error('Erro ao buscar pedidos:', error);
        toast.error('Erro ao carregar histórico de pedidos.');
      } else if (data) {
        setPedidos(data as Pedido[]);
      }
      setLoading(false);
    };

    fetchPage();
  }, [page, toast]);

  const ticketMedio = totalCount > 0 ? totalValor / totalCount : 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const formatarData = (dataIso: string) => {
    const data = new Date(dataIso);
    if (Number.isNaN(data.getTime())) return '—';
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(data);
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">
          Dashboard de Vendas
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Acompanhe o volume de orçamentos e intenções de compra geradas pelo seu catálogo.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm relative overflow-hidden">
          <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">
            Potencial Gerado
          </p>
          <h2 className="text-3xl font-black text-gray-900">
            {formatCurrency(totalValor)}
          </h2>
          <p className="text-xs text-blue-600 font-bold mt-2">
            Valor total em orçamentos
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm relative overflow-hidden">
          <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">
            Orçamentos (Cliques)
          </p>
          <h2 className="text-3xl font-black text-gray-900">{totalCount}</h2>
          <p className="text-xs text-emerald-600 font-bold mt-2">
            Iniciados no WhatsApp
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm relative overflow-hidden">
          <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">
            Ticket Médio
          </p>
          <h2 className="text-3xl font-black text-gray-900">
            {formatCurrency(ticketMedio)}
          </h2>
          <p className="text-xs text-purple-600 font-bold mt-2">
            Média por solicitação
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-base font-bold text-gray-900">
            Últimos Orçamentos Enviados
          </h3>
          <span className="text-xs font-medium bg-blue-50 text-blue-700 px-3 py-1 rounded-full">
            Página {page + 1} de {totalPages}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-gray-600">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500 border-b border-gray-200">
              <tr>
                <th className="px-6 py-4 font-bold">Data / Hora</th>
                <th className="px-6 py-4 font-bold">Origem</th>
                <th className="px-6 py-4 font-bold">Resumo dos Itens</th>
                <th className="px-6 py-4 font-bold text-right">Valor Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-gray-400">
                    Carregando orçamentos...
                  </td>
                </tr>
              ) : pedidos.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-gray-400">
                    Nenhum orçamento registrado ainda. Comece a compartilhar seu catálogo!
                  </td>
                </tr>
              ) : (
                pedidos.map((pedido) => {
                  const listaItens = Array.isArray(pedido.itens) ? pedido.itens : [];
                  return (
                    <tr
                      key={pedido.id}
                      className="hover:bg-gray-50/50 transition-colors"
                    >
                      <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                        {formatarData(pedido.created_at)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {pedido.origem === 'carrinho' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-purple-50 text-purple-700 border border-purple-100">
                            Sacola
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                            Direto
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="max-w-[300px] md:max-w-[500px] truncate">
                          {pedido.quantidade_itens} item(ns):{' '}
                          <span className="text-gray-500">
                            {listaItens.map((i) => i.title).join(', ') || '—'}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right font-black text-gray-900">
                        {formatCurrency(pedido.valor_total)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {totalPages > 1 && (
          <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
            <button
              type="button"
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="px-4 py-2 rounded-lg border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
            >
              ← Anterior
            </button>
            <button
              type="button"
              disabled={page + 1 >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="px-4 py-2 rounded-lg border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 disabled:opacity-40 cursor-pointer"
            >
              Próxima →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
