'use client';

import GerenciadorVariacoes from '@/src/components/GerenciadorVariacoes';
import { useState } from 'react';
import { supabase } from '@/src/lib/supabase';
import { useRouter } from 'next/navigation';

export default function NovoProduto() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  
  // 1. Informações Básicas
  const [title, setTitle] = useState('');
  const [sku, setSku] = useState(''); // Antigo procod
  const [categoria, setCategoria] = useState('');
  const [status, setStatus] = useState('ativo');

  // 2. Preço e Estoque
  const [price, setPrice] = useState('');
  const [precoPromocional, setPrecoPromocional] = useState('');
  const [estoque, setEstoque] = useState('');

  // 3. Mídia e Descrição
  const [imgUrl, setImgUrl] = useState('');
  const [description, setDescription] = useState('');
  
  // 4. Ficha Técnica / Atributos Dinâmicos (Padrão SaaS)
  const [atributos, setAtributos] = useState<{ nome: string; valor: string }[]>([]);

  // 5. Campos Específicos Profilter (Legado)
  const [wega, setWega] = useState('');
  const [tecfil, setTecfil] = useState('');
  const [codvar, setCodvar] = useState('');
  const [applications, setApplications] = useState('');

  // 6. Variações
  const [variacoes, setVariacoes] = useState<any>({});

  // Funções para gerenciar a Ficha Técnica Dinâmica
  const adicionarAtributo = () => setAtributos([...atributos, { nome: '', valor: '' }]);
  const removerAtributo = (index: number) => {
    const novos = [...atributos];
    novos.splice(index, 1);
    setAtributos(novos);
  };
  const atualizarAtributo = (index: number, campo: 'nome' | 'valor', valor: string) => {
    const novos = [...atributos];
    novos[index][campo] = valor;
    setAtributos(novos);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title || !sku) {
      alert('Por favor, preencha pelo menos o Nome e o Código (SKU) do produto.');
      return;
    }

    setLoading(true);

    const formatarMoeda = (valor: string) => valor ? parseFloat(valor.replace(',', '.')) : null;
    const atributosLimpos = atributos.filter(attr => attr.nome.trim() !== '' && attr.valor.trim() !== '');

    const { error } = await supabase.from('products').insert([
      {
        title,
        sku, 
        categoria: categoria || null,
        status,
        price: formatarMoeda(price),
        preco_promocional: formatarMoeda(precoPromocional),
        estoque: estoque ? parseInt(estoque, 10) : null,
        description,
        img_url: imgUrl || null,
        atributos: atributosLimpos, // O novo padrão SaaS
        variacoes,
        // Mantendo a compatibilidade com a Profilter
        wega: wega || null,
        tecfil: tecfil || null,
        codvar: codvar || null,
        applications: applications || null,
      }
    ]);

    setLoading(false);

    if (error) {
      console.error(error);
      alert('Erro ao salvar o produto. Verifique se o SKU já existe.');
    } else {
      alert('Produto cadastrado com sucesso!');
      router.push('/admin');
    }
  };

  return (
    <div className="pb-20">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Novo Produto</h1>
        <p className="text-sm text-gray-500">Cadastrar item no catálogo</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl">
        
        {/* BLOCO 1: INFORMAÇÕES BÁSICAS */}
        <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-sm space-y-5">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 pb-3 mb-5">
            1. Informações Básicas
          </h2>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Nome do Produto *</label>
            <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Ex: Filtro de Óleo / Camiseta Básica" className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Código (SKU) *</label>
              <input type="text" required value={sku} onChange={(e) => setSku(e.target.value)} placeholder="Ex: PSL123" className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none uppercase text-sm" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Categoria</label>
              <input type="text" value={categoria} onChange={(e) => setCategoria(e.target.value)} placeholder="Ex: Filtros de Óleo" className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm bg-white">
                <option value="ativo">Ativo (Visível na loja)</option>
                <option value="inativo">Inativo (Oculto)</option>
              </select>
            </div>
          </div>
        </div>

        {/* BLOCO 2: PREÇO E ESTOQUE */}
        <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-sm space-y-5">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 pb-3 mb-5">
            2. Preço e Estoque
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Preço de Venda (R$)</label>
              <input type="text" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Ex: 89,90" className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Preço Promocional (R$)</label>
              <input type="text" value={precoPromocional} onChange={(e) => setPrecoPromocional(e.target.value)} placeholder="Ex: 69,90 (Opcional)" className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Qtd. em Estoque</label>
              <input type="number" value={estoque} onChange={(e) => setEstoque(e.target.value)} placeholder="Ex: 50" className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm" />
            </div>
          </div>
        </div>

        {/* BLOCO 3: MÍDIA E DESCRIÇÃO */}
        <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-sm space-y-5">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 pb-3 mb-5">
            3. Mídia e Descrição
          </h2>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">URL da Imagem Principal</label>
            <input type="text" value={imgUrl} onChange={(e) => setImgUrl(e.target.value)} placeholder="Ex: https://site.com/imagem.jpg" className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Descrição Completa</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} placeholder="Descreva os detalhes, benefícios e diferenciais do produto..." className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm resize-none"></textarea>
          </div>
        </div>

        {/* BLOCO 4: FICHA TÉCNICA (ATRIBUTOS DINÂMICOS SAAS) */}
        <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-sm space-y-5">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3 mb-5">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Ficha Técnica Dinâmica
            </h2>
            <button type="button" onClick={adicionarAtributo} className="text-xs font-bold text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg transition-colors">
              + Adicionar Linha
            </button>
          </div>
          <p className="text-sm text-gray-500 mb-4">Adicione características gerais (Ex: Material, Voltagem, Safra).</p>
          
          {atributos.length === 0 && (
            <div className="text-center py-6 bg-gray-50 border border-dashed border-gray-200 rounded-xl">
              <p className="text-gray-400 text-sm">Nenhuma especificação adicionada.</p>
            </div>
          )}
          <div className="space-y-3">
            {atributos.map((attr, index) => (
              <div key={index} className="flex gap-3 items-center">
                <input type="text" value={attr.nome} onChange={(e) => atualizarAtributo(index, 'nome', e.target.value)} placeholder="Nome (Ex: Material)" className="w-1/3 border border-gray-200 p-2.5 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm bg-gray-50" />
                <input type="text" value={attr.valor} onChange={(e) => atualizarAtributo(index, 'valor', e.target.value)} placeholder="Valor (Ex: 100% Algodão)" className="flex-1 border border-gray-200 p-2.5 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm" />
                <button type="button" onClick={() => removerAtributo(index)} className="text-gray-400 hover:text-red-500 p-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* BLOCO 5: VARIAÇÕES */}
        <GerenciadorVariacoes variacoesIniciais={variacoes} onChange={(novoJson) => setVariacoes(novoJson)} />

        {/* BOTÃO DE SALVAR */}
        <div className="pt-6 border-t border-gray-200">
          <button type="submit" disabled={loading} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-4 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center shadow-sm uppercase tracking-wide">
            {loading ? 'Salvando Produto...' : 'Cadastrar Produto'}
          </button>
        </div>

      </form>
    </div>
  );
}