'use client';

import { useState } from 'react';
import { supabase } from '@/src/lib/supabase';
import { useRouter } from 'next/navigation';

export default function ImportacaoPage() {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [resultado, setResultado] = useState<{ sucessos: number; erros: number } | null>(null);

  // Função para baixar um modelo de CSV de exemplo
  const baixarModelo = () => {
    const csvContent = "title,sku,categoria,price,estoque,description,status\n" +
      "Camiseta Básica,CAM-001,Vestuário,59.90,50,Camiseta 100% algodão confortável,ativo\n" +
      "Tênis Esportivo,TEN-002,Calçados,199.90,15,Tênis leve para corrida,ativo";

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'modelo_importacao_catalogx.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Função para ler o CSV e enviar para o Supabase
  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      alert('Por favor, selecione um arquivo CSV.');
      return;
    }

    setLoading(true);
    setResultado(null);

    const reader = new FileReader();
    reader.onload = async ({ target }) => {
      const text = target?.result as string;
      if (!text) {
        setLoading(false);
        return;
      }

      // Quebra o CSV por linhas
      const linhas = text.split('\n').map(linha => linha.trim()).filter(linha => linha.length > 0);
      
      if (linhas.length < 2) {
        alert('O arquivo parece estar vazio ou sem dados de produtos.');
        setLoading(false);
        return;
      }

      // Pega o cabeçalho (primeira linha)
      const cabecalho = linhas[0].split(',').map(h => h.trim().toLowerCase());
      
      let sucessos = 0;
      let erros = 0;

      // Percorre da segunda linha em diante (os produtos)
      for (let i = 1; i < linhas.length; i++) {
        const valores = linhas[i].split(',').map(v => v.trim());
        
        // Mapeia os dados do CSV baseado no cabeçalho
        const produto: any = {};
        cabecalho.forEach((coluna, index) => {
          produto[coluna] = valores[index] || '';
        });

        if (!produto.title || !produto.sku) {
          erros++;
          continue; // Pula linhas inválidas que não tenham nome ou SKU
        }

        // Formata os dados para o padrão do Supabase
        const payload = {
          title: produto.title,
          sku: produto.sku.toUpperCase(),
          categoria: produto.categoria || null,
          price: produto.price ? parseFloat(produto.price.replace(',', '.')) : null,
          estoque: produto.estoque ? parseInt(produto.estoque, 10) : null,
          description: produto.description || null,
          status: produto.status ? produto.status.toLowerCase() : 'ativo'
        };

        // Insere no Supabase (se o SKU já existir, ele falha e conta como erro)
        const { error } = await supabase.from('products').insert([payload]);

        if (error) {
          console.error(`Erro ao importar SKU ${produto.sku}:`, error);
          erros++;
        } else {
          sucessos++;
        }
      }

      setResultado({ sucessos, erros });
      setLoading(false);
      setFile(null);
    };

    reader.readAsText(file);
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-6 md:px-10 pb-20 pt-8">
      
      {/* CABEÇALHO */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Importação de Produtos via CSV</h1>
        <p className="text-sm text-gray-500 mt-1">Cadastre múltiplos produtos rapidamente enviando uma planilha formatada</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* COLUNA ESQUERDA: Instruções e Modelo */}
        <div className="md:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-gray-900">Como funciona?</h2>
            <ol className="text-xs text-gray-600 space-y-2 list-decimal pl-4">
              <li>Baixe o modelo de planilha CSV de exemplo.</li>
              <li>Preencha os dados dos seus produtos (Nome, SKU, Categoria, Preço, etc.).</li>
              <li>Salve o arquivo no formato <b>.csv</b>.</li>
              <li>Faça o upload ao lado e clique em importar.</li>
            </ol>
            
            <button 
              type="button" 
              onClick={baixarModelo}
              className="w-full mt-2 bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold text-xs py-2.5 rounded-xl border border-gray-200 transition-all flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
              Baixar Modelo CSV
            </button>
          </div>
        </div>

        {/* COLUNA DIREITA: Área de Upload */}
        <div className="md:col-span-2">
          <form onSubmit={handleImport} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6">
            <h2 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-3">Arquivo de Importação</h2>

            <div className="border-2 border-dashed border-gray-200 rounded-2xl p-8 text-center hover:border-emerald-500 transition-colors bg-gray-50/50">
              <div className="w-12 h-12 bg-emerald-50 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
              </div>
              <label className="block text-sm font-bold text-gray-700 cursor-pointer">
                <span>{file ? file.name : 'Clique para selecionar o arquivo CSV'}</span>
                <input 
                  type="file" 
                  accept=".csv" 
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="hidden" 
                />
              </label>
              <p className="text-xs text-gray-400 mt-1">Apenas arquivos com extensão .csv</p>
            </div>

            {/* RELATÓRIO DE RESULTADO */}
            {resultado && (
              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl space-y-1">
                <p className="text-sm font-bold text-emerald-800">Importação Concluída!</p>
                <p className="text-xs text-emerald-700">✅ Produtos cadastrados com sucesso: <b>{resultado.sucessos}</b></p>
                {resultado.erros > 0 && (
                  <p className="text-xs text-red-600">❌ Linhas ignoradas/com erro (SKU duplicado ou dados faltando): <b>{resultado.erros}</b></p>
                )}
              </div>
            )}

            <button 
              type="submit" 
              disabled={loading || !file}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-4 rounded-xl transition-all disabled:opacity-50 shadow-sm uppercase tracking-wide"
            >
              {loading ? 'Processando Planilha...' : 'Iniciar Importação'}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}