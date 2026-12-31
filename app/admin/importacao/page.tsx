'use client';

import { useState } from 'react';
import { supabase } from '@/src/lib/supabase';
import { parseCsv, parsePriceInput } from '@/src/lib/format';
import { useToast } from '@/src/components/ToastProvider';

export default function ImportacaoPage() {
  const toast = useToast();
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [resultado, setResultado] = useState<{
    sucessos: number;
    erros: number;
  } | null>(null);

  const baixarModelo = () => {
    const csvContent =
      'title,sku,categoria,price,estoque,description,status\n' +
      '"Camiseta Básica",CAM-001,Vestuário,59.90,50,"Camiseta 100% algodão, corte reto",ativo\n' +
      '"Tênis Esportivo",TEN-002,Calçados,199.90,15,"Tênis leve para corrida",ativo';

    const blob = new Blob([`\uFEFF${csvContent}`], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'modelo_importacao_catalogx.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast.error('Por favor, selecione um arquivo CSV.');
      return;
    }

    setLoading(true);
    setResultado(null);

    try {
      const text = await file.text();
      const rows = parseCsv(text);

      if (rows.length === 0) {
        toast.error('O arquivo parece estar vazio ou sem dados de produtos.');
        setLoading(false);
        return;
      }

      // Sincroniza categorias únicas encontradas na planilha
      const uniqueCategories = Array.from(
        new Set(rows.map((r) => r.categoria?.trim()).filter(Boolean))
      ) as string[];

      if (uniqueCategories.length > 0) {
        const { data: existingCats } = await supabase
          .from('categories')
          .select('nome');
        const existingSet = new Set(
          (existingCats || []).map((c: { nome: string }) => c.nome.toLowerCase())
        );
        const missingCats = uniqueCategories
          .filter((name) => !existingSet.has(name.toLowerCase()))
          .map((nome) => ({ nome }));

        if (missingCats.length > 0) {
          await supabase.from('categories').insert(missingCats);
        }
      }

      let sucessos = 0;
      let erros = 0;

      const validPayloads: {
        title: string;
        sku: string;
        categoria: string | null;
        price: number | null;
        estoque: number | null;
        description: string | null;
        status: string;
      }[] = [];

      for (const produto of rows) {
        if (!produto.title || !produto.sku) {
          erros++;
          continue;
        }

        const rawStatus = (produto.status || 'ativo').toLowerCase();
        const status = rawStatus === 'inativo' ? 'inativo' : 'ativo';

        validPayloads.push({
          title: produto.title,
          sku: produto.sku.toUpperCase(),
          categoria: produto.categoria || null,
          price: produto.price ? parsePriceInput(produto.price) : null,
          estoque: produto.estoque ? Number.parseInt(produto.estoque, 10) || null : null,
          description: produto.description || null,
          status,
        });
      }

      // Tenta inserção em lote de 50 itens; se um lote falhar (ex: SKU duplicado), processa item a item
      const BATCH_SIZE = 50;
      for (let i = 0; i < validPayloads.length; i += BATCH_SIZE) {
        const batch = validPayloads.slice(i, i + BATCH_SIZE);
        const { error: batchError } = await supabase
          .from('products')
          .insert(batch);

        if (!batchError) {
          sucessos += batch.length;
        } else {
          for (const item of batch) {
            const { error: itemError } = await supabase
              .from('products')
              .insert([item]);
            if (itemError) {
              console.error(`Erro ao importar SKU ${item.sku}:`, itemError);
              erros++;
            } else {
              sucessos++;
            }
          }
        }
      }

      setResultado({ sucessos, erros });
      setFile(null);
      if (sucessos > 0) {
        toast.success(`${sucessos} produto(s) importado(s) com sucesso!`);
      } else {
        toast.error('Nenhum produto pôde ser importado. Verifique o CSV.');
      }
    } catch (error) {
      console.error('Erro ao ler CSV:', error);
      toast.error('Não foi possível ler o arquivo CSV.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-6 md:px-10 pb-20 pt-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
          Importação de Produtos via CSV
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Cadastre múltiplos produtos rapidamente enviando uma planilha formatada (separada por vírgula ou ponto-e-vírgula)
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
            <h2 className="text-sm font-bold text-gray-900">Como funciona?</h2>
            <ol className="text-xs text-gray-600 space-y-2 list-decimal pl-4">
              <li>Baixe o modelo de planilha CSV de exemplo.</li>
              <li>Preencha os dados dos produtos (Nome, SKU, Categoria, Preço, etc.).</li>
              <li>Salve o arquivo no formato <b>.csv</b> (UTF-8).</li>
              <li>Faça o upload ao lado e clique em importar.</li>
            </ol>

            <button
              type="button"
              onClick={baixarModelo}
              className="w-full mt-2 bg-gray-50 hover:bg-gray-100 text-gray-700 font-bold text-xs py-2.5 rounded-xl border border-gray-200 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              Baixar Modelo CSV
            </button>
          </div>
        </div>

        <div className="md:col-span-2">
          <form
            onSubmit={handleImport}
            className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6"
          >
            <h2 className="text-sm font-bold text-gray-900 border-b border-gray-100 pb-3">
              Arquivo de Importação
            </h2>

            <div className="border-2 border-dashed border-gray-200 rounded-2xl p-8 text-center hover:border-emerald-500 transition-colors bg-gray-50/50">
              <label className="block text-sm font-bold text-gray-700 cursor-pointer">
                <span>
                  {file ? file.name : 'Clique para selecionar o arquivo CSV'}
                </span>
                <input
                  type="file"
                  accept=".csv,text/csv"
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
              </label>
              <p className="text-xs text-gray-400 mt-1">
                Suporta arquivos .csv com vírgula (,) ou ponto-e-vírgula (;) e campos entre aspas
              </p>
            </div>

            {resultado && (
              <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl space-y-1">
                <p className="text-sm font-bold text-emerald-800">
                  Importação Concluída!
                </p>
                <p className="text-xs text-emerald-700">
                  Produtos cadastrados com sucesso: <b>{resultado.sucessos}</b>
                </p>
                {resultado.erros > 0 && (
                  <p className="text-xs text-red-600">
                    Linhas ignoradas/com erro (SKU duplicado ou dados faltando):{' '}
                    <b>{resultado.erros}</b>
                  </p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !file}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-4 rounded-xl transition-all disabled:opacity-50 shadow-sm uppercase tracking-wide cursor-pointer"
            >
              {loading ? 'Processando Planilha...' : 'Iniciar Importação'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
