'use client';

import GerenciadorVariacoes from '@/src/components/GerenciadorVariacoes';
import { useState, useEffect, use } from 'react';
import { supabase } from '@/src/lib/supabase';
import { uploadStoreImage } from '@/src/lib/storage';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Props {
  params: Promise<{
    id: string;
  }>;
}

export default function EditarProduto({ params }: Props) {
  const resolvedParams = use(params);
  const productId = decodeURIComponent(resolvedParams.id);

  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  // 1. Informações Básicas
  const [title, setTitle] = useState('');
  const [sku, setSku] = useState('');
  const [categoria, setCategoria] = useState('');
  const [status, setStatus] = useState('ativo');

  // 2. Preço e Estoque
  const [price, setPrice] = useState('');
  const [precoPromocional, setPrecoPromocional] = useState('');
  const [estoque, setEstoque] = useState('');

  // 3. Mídia e Descrição
  const [imgUrl, setImgUrl] = useState('');
  const [description, setDescription] = useState('');
  
  // 4. Ficha Técnica Dinâmica
  const [atributos, setAtributos] = useState<{ nome: string; valor: string }[]>([]);

  // 5. Variações
  const [variacoes, setVariacoes] = useState<any>({});

  // Funções para gerenciar Atributos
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

  // Handler para Upload Direto da Imagem
  const handleProductImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setUploadingImage(true);
    const url = await uploadStoreImage(e.target.files[0]);
    if (url) setImgUrl(url);
    setUploadingImage(false);
  };

  // BUSCA OS DADOS DO PRODUTO PELO ID
  useEffect(() => {
    const fetchProduto = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', productId)
        .single();

      if (error) {
        console.error(error);
        alert('Erro ao carregar o produto. Ele pode ter sido excluído.');
        router.push('/admin/meus-produtos');
      } else if (data) {
        setTitle(data.title || '');
        setSku(data.sku || '');
        setCategoria(data.categoria || '');
        setStatus(data.status || 'ativo');
        
        setPrice(data.price ? data.price.toString().replace('.', ',') : '');
        setPrecoPromocional(data.preco_promocional ? data.preco_promocional.toString().replace('.', ',') : '');
        setEstoque(data.estoque ? data.estoque.toString() : '');
        
        setDescription(data.description || '');
        setImgUrl(data.img_url || '');
        
        setAtributos(data.atributos || []);
        setVariacoes(data.variacoes || {});
      }
      setLoading(false);
    };

    fetchProduto();
  }, [productId, router]);

  // SALVA AS ALTERAÇÕES
  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title || !sku) {
      alert('Por favor, preencha pelo menos o Nome e o Código (SKU) do produto.');
      return;
    }

    setSaving(true);

    const formatarMoeda = (valor: string) => valor ? parseFloat(valor.replace(',', '.')) : null;
    const atributosLimpos = atributos.filter(attr => attr.nome.trim() !== '' && attr.valor.trim() !== '');

    const { error } = await supabase
      .from('products')
      .update({
        title,
        sku, 
        categoria: categoria || null,
        status,
        price: formatarMoeda(price),
        preco_promocional: formatarMoeda(precoPromocional),
        estoque: estoque ? parseInt(estoque, 10) : null,
        description,
        img_url: imgUrl || null,
        atributos: atributosLimpos,
        variacoes
      })
      .eq('id', productId);

    setSaving(false);

    if (error) {
      console.error(error);
      alert('Erro ao atualizar o produto. Verifique se o SKU já está sendo usado em outro item.');
    } else {
      alert('Produto atualizado com sucesso!');
      router.push('/admin/meus-produtos');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F8F9FA]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-emerald-500 border-solid"></div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-6 md:px-10 pb-20 pt-8">
      
      {/* CABEÇALHO */}
      <div className="mb-6 flex items-center gap-4">
        <Link href="/admin/meus-produtos" className="w-10 h-10 bg-white border border-gray-200 rounded-full flex items-center justify-center text-gray-500 hover:text-emerald-600 hover:border-emerald-200 transition-all shadow-sm">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Editar Produto</h1>
          <p className="text-sm text-gray-500">Atualize os dados do item no catálogo</p>
        </div>
      </div>

      <form onSubmit={handleUpdate} className="space-y-6 max-w-4xl mx-auto">
        
        {/* BLOCO 1: INFORMAÇÕES BÁSICAS */}
        <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-sm space-y-5">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 pb-3 mb-5">
            1. Informações Básicas
          </h2>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Nome do Produto *</label>
            <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Código (SKU) *</label>
              <input type="text" required value={sku} onChange={(e) => setSku(e.target.value)} className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none uppercase text-sm" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Categoria</label>
              <input type="text" value={categoria} onChange={(e) => setCategoria(e.target.value)} className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm" />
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
              <input type="text" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Preço Promocional (R$)</label>
              <input type="text" value={precoPromocional} onChange={(e) => setPrecoPromocional(e.target.value)} className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Qtd. em Estoque</label>
              <input type="number" value={estoque} onChange={(e) => setEstoque(e.target.value)} className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm" />
            </div>
          </div>
        </div>

        {/* BLOCO 3: MÍDIA E DESCRIÇÃO (COM UPLOAD DIRETO) */}
        <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-sm space-y-5">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 pb-3 mb-5">
            3. Mídia e Descrição
          </h2>
          
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Imagem Principal do Produto</label>
            <div className="space-y-3">
              <label className="cursor-pointer bg-gray-50 hover:bg-gray-100 border border-dashed border-gray-300 rounded-xl p-4 text-center transition-all flex flex-col items-center justify-center">
                <span className="text-xs font-bold text-gray-700">
                  {uploadingImage ? 'Enviando nova imagem...' : 'Clique para alterar a imagem do computador ou celular'}
                </span>
                <span className="text-[10px] text-gray-400 mt-0.5">PNG, JPG ou WebP</span>
                <input type="file" accept="image/*" onChange={handleProductImageUpload} disabled={uploadingImage} className="hidden" />
              </label>

              {imgUrl && (
                <div className="relative w-28 h-28 rounded-xl border border-gray-200 overflow-hidden bg-gray-50 flex items-center justify-center p-1">
                  <img src={imgUrl} alt="Preview" className="max-h-full max-w-full object-contain" />
                  <button 
                    type="button" 
                    onClick={() => setImgUrl('')} 
                    className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center shadow hover:bg-red-700 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">Descrição Completa</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm resize-none"></textarea>
          </div>
        </div>

        {/* BLOCO 4: FICHA TÉCNICA */}
        <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-sm space-y-5">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3 mb-5">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Ficha Técnica Dinâmica
            </h2>
            <button type="button" onClick={adicionarAtributo} className="text-xs font-bold text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg transition-colors cursor-pointer">
              + Adicionar Linha
            </button>
          </div>
          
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
                <button type="button" onClick={() => removerAtributo(index)} className="text-gray-400 hover:text-red-500 p-2 cursor-pointer">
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
          <button type="submit" disabled={saving} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-4 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center shadow-sm uppercase tracking-wide cursor-pointer">
            {saving ? 'Salvando Alterações...' : 'Salvar Alterações'}
          </button>
        </div>

      </form>
    </div>
  );
}