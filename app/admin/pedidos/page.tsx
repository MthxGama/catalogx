'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/src/lib/supabase';

interface Pedido {
  id: string;
  created_at: string;
  valor_total: number;
  quantidade_itens: number;
  origem: string;
  status: string;
  itens: any[];
}

export default function DashboardPedidos() {
  const [loading, setLoading] = useState(true);
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  
  // Métricas do Dashboard
  const [totalValor, setTotalValor] = useState(0);
  const [totalOrcamentos, setTotalOrcamentos] = useState(0);
  const [ticketMedio, setTicketMedio] = useState(0);

  useEffect(() => {
    const fetchPedidos = async () => {
      // Busca os pedidos mais recentes
      const { data, error } = await supabase
        .from('pedidos')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro ao buscar pedidos:', error);
        setLoading(false);
        return;
      }

      if (data) {
        setPedidos(data);
        
        // Calcula as métricas
        const totalReq = data.length;
        const totalVal = data.reduce((acc, curr) => acc + Number(curr.valor_total || 0), 0);
        
        setTotalOrcamentos(totalReq);
        setTotalValor(totalVal);
        setTicketMedio(totalReq > 0 ? totalVal / totalReq : 0);
      }
      
      setLoading(false);
    };

    fetchPedidos();
  }, []);

  const formatarMoeda = (valor: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
  };

  const formatarData = (dataIso: string) => {
    const data = new Date(dataIso);
    return new Intl.DateTimeFormat('pt-BR', { 
      day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' 
    }).format(data);
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-blue-600 border-solid"></div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-8 animate-fade-in">
      
      {/* CABEÇALHO */}
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">Dashboard de Vendas</h1>
        <p className="text-sm text-gray-500 mt-1">
          Acompanhe o volume de orçamentos e intenções de compra geradas pelo seu catálogo.
        </p>
      </div>

      {/* CARDS DE MÉTRICAS (BIG NUMBERS) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Card 1: Valor Total */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
            <svg className="w-16 h-16 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Potencial Gerado</p>
          <h2 className="text-3xl font-black text-gray-900">{formatarMoeda(totalValor)}</h2>
          <p className="text-xs text-blue-600 font-bold mt-2 flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
            Valor total em orçamentos
          </p>
        </div>

        {/* Card 2: Volume de Pedidos */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
            <svg className="w-16 h-16 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
          </div>
          <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Orçamentos (Cliques)</p>
          <h2 className="text-3xl font-black text-gray-900">{totalOrcamentos}</h2>
          <p className="text-xs text-emerald-600 font-bold mt-2 flex items-center gap-1">
            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
            Iniciados no WhatsApp
          </p>
        </div>

        {/* Card 3: Ticket Médio */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:scale-110 transition-transform duration-500">
            <svg className="w-16 h-16 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
          </div>
          <p className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Ticket Médio</p>
          <h2 className="text-3xl font-black text-gray-900">{formatarMoeda(ticketMedio)}</h2>
          <p className="text-xs text-purple-600 font-bold mt-2 flex items-center gap-1">
            Média por solicitação
          </p>
        </div>

      </div>

      {/* TABELA DE ÚLTIMOS ORÇAMENTOS */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-base font-bold text-gray-900">Últimos Orçamentos Enviados</h3>
          <span className="text-xs font-medium bg-blue-50 text-blue-700 px-3 py-1 rounded-full">Histórico Recente</span>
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
              {pedidos.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-gray-400">
                    Nenhum orçamento registrado ainda. Comece a compartilhar seu catálogo!
                  </td>
                </tr>
              ) : (
                pedidos.slice(0, 15).map((pedido) => (
                  <tr key={pedido.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                      {formatarData(pedido.created_at)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {pedido.origem === 'carrinho' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-purple-50 text-purple-700 border border-purple-100">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                          Sacola
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                          Direto
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="max-w-[300px] md:max-w-[500px] truncate">
                        {pedido.quantidade_itens} item(ns): {' '}
                        <span className="text-gray-500">
                          {pedido.itens.map(i => i.title).join(', ')}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right font-black text-gray-900">
                      {formatarMoeda(pedido.valor_total)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}