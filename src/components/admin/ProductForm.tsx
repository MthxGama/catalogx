'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/src/lib/supabase';
import { uploadStoreImage } from '@/src/lib/storage';
import { parsePriceInput, getFirstImageUrl } from '@/src/lib/format';
import { useToast } from '@/src/components/ToastProvider';
import GerenciadorVariacoes from '@/src/components/GerenciadorVariacoes';
import type {
  Category,
  Product,
  ProductAttribute,
  ProductVariations,
} from '@/src/types/database';

interface ProductFormProps {
  mode: 'create' | 'edit';
  initialProduct?: Product;
}

export default function ProductForm({ mode, initialProduct }: ProductFormProps) {
  const router = useRouter();
  const toast = useToast();

  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [categoriasExistentes, setCategoriasExistentes] = useState<Category[]>([]);

  const [title, setTitle] = useState(initialProduct?.title ?? '');
  const [sku, setSku] = useState(initialProduct?.sku ?? '');
  const [categoria, setCategoria] = useState(initialProduct?.categoria ?? '');
  const [status, setStatus] = useState<string>(initialProduct?.status ?? 'ativo');

  const [price, setPrice] = useState(
    initialProduct?.price != null
      ? initialProduct.price.toString().replace('.', ',')
      : ''
  );
  const [precoPromocional, setPrecoPromocional] = useState(
    initialProduct?.preco_promocional != null
      ? initialProduct.preco_promocional.toString().replace('.', ',')
      : ''
  );
  const [estoque, setEstoque] = useState(
    initialProduct?.estoque != null ? initialProduct.estoque.toString() : ''
  );

  const [imgUrl, setImgUrl] = useState(
    getFirstImageUrl(initialProduct?.img_url) ?? ''
  );
  const [description, setDescription] = useState(initialProduct?.description ?? '');
  const [atributos, setAtributos] = useState<ProductAttribute[]>(
    Array.isArray(initialProduct?.atributos) ? initialProduct.atributos : []
  );
  const [variacoes, setVariacoes] = useState<ProductVariations>(
    initialProduct?.variacoes && typeof initialProduct.variacoes === 'object'
      ? initialProduct.variacoes
      : {}
  );

  useEffect(() => {
    const loadCategories = async () => {
      const { data } = await supabase
        .from('categories')
        .select('id, nome')
        .order('nome', { ascending: true });
      if (data) setCategoriasExistentes(data as Category[]);
    };
    loadCategories();
  }, []);

  const adicionarAtributo = () =>
    setAtributos((prev) => [...prev, { nome: '', valor: '' }]);

  const removerAtributo = (index: number) =>
    setAtributos((prev) => prev.filter((_, i) => i !== index));

  const atualizarAtributo = (
    index: number,
    campo: 'nome' | 'valor',
    valor: string
  ) => {
    setAtributos((prev) =>
      prev.map((attr, i) => (i === index ? { ...attr, [campo]: valor } : attr))
    );
  };

  const handleProductImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    const result = await uploadStoreImage(file);
    if (result.url) {
      setImgUrl(result.url);
      toast.success('Imagem enviada com sucesso!');
    } else if (result.error) {
      toast.error(result.error);
    }
    setUploadingImage(false);
  };

  const ensureCategoryExists = async (categoriaLimpa: string | null) => {
    if (!categoriaLimpa) return;
    const { data: existing } = await supabase
      .from('categories')
      .select('id')
      .ilike('nome', categoriaLimpa)
      .maybeSingle();

    if (!existing) {
      const { error } = await supabase
        .from('categories')
        .insert([{ nome: categoriaLimpa }]);
      if (error) {
        console.error('Erro ao sincronizar categoria:', error);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const cleanTitle = title.trim();
    const cleanSku = sku.trim().toUpperCase();

    if (!cleanTitle || !cleanSku) {
      toast.error('Preencha pelo menos o Nome e o Código (SKU) do produto.');
      return;
    }

    const parsedPrice = parsePriceInput(price);
    const parsedPromo = parsePriceInput(precoPromocional);
    if (price.trim() && parsedPrice === null) {
      toast.error('Preço de venda inválido.');
      return;
    }
    if (precoPromocional.trim() && parsedPromo === null) {
      toast.error('Preço promocional inválido.');
      return;
    }

    setSaving(true);

    const categoriaFinal = categoria.trim() || null;
    await ensureCategoryExists(categoriaFinal);

    const atributosLimpos = atributos
      .map((attr) => ({ nome: attr.nome.trim(), valor: attr.valor.trim() }))
      .filter((attr) => attr.nome !== '' && attr.valor !== '');

    const payload = {
      title: cleanTitle,
      sku: cleanSku,
      categoria: categoriaFinal,
      status,
      price: parsedPrice,
      preco_promocional: parsedPromo,
      estoque: estoque.trim() ? Number.parseInt(estoque, 10) : null,
      description: description.trim() || null,
      img_url: imgUrl.trim() || null,
      atributos: atributosLimpos,
      variacoes,
    };

    const { error } =
      mode === 'create'
        ? await supabase.from('products').insert([payload])
        : await supabase
            .from('products')
            .update(payload)
            .eq('id', initialProduct!.id);

    setSaving(false);

    if (error) {
      console.error(error);
      toast.error(
        mode === 'create'
          ? 'Erro ao salvar o produto. Verifique se o SKU já existe.'
          : 'Erro ao atualizar o produto. Verifique se o SKU já está em uso.'
      );
      return;
    }

    toast.success(
      mode === 'create'
        ? 'Produto cadastrado com sucesso!'
        : 'Produto atualizado com sucesso!'
    );
    router.push('/admin/meus-produtos');
    router.refresh();
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-6 md:px-10 pb-20 pt-8">
      <div className="mb-6 flex items-center gap-4">
        {mode === 'edit' && (
          <Link
            href="/admin/meus-produtos"
            aria-label="Voltar para Meus Produtos"
            className="w-10 h-10 bg-white border border-gray-200 rounded-full flex items-center justify-center text-gray-500 hover:text-emerald-600 hover:border-emerald-200 transition-all shadow-sm"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </Link>
        )}
        <div>
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            {mode === 'create' ? 'Novo Produto' : 'Editar Produto'}
          </h1>
          <p className="text-sm text-gray-500">
            {mode === 'create'
              ? 'Cadastrar item no catálogo'
              : 'Atualize os dados do item no catálogo'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6 max-w-4xl mx-auto">
        {/* Bloco 1: Informações Básicas */}
        <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-sm space-y-5">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 pb-3 mb-5">
            1. Informações Básicas
          </h2>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Nome do Produto *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Camiseta Básica / Filtro de Óleo"
              className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Código (SKU) *
              </label>
              <input
                type="text"
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="Ex: SKU-001"
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none uppercase text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Categoria
              </label>
              <input
                type="text"
                list="catalogx-categories-datalist"
                value={categoria}
                onChange={(e) => setCategoria(e.target.value)}
                placeholder="Ex: Vestuário"
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
              />
              <datalist id="catalogx-categories-datalist">
                {categoriasExistentes.map((c) => (
                  <option key={c.id} value={c.nome} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm bg-white"
              >
                <option value="ativo">Ativo (Visível na loja)</option>
                <option value="inativo">Inativo (Oculto)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Bloco 2: Preço e Estoque */}
        <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-sm space-y-5">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 pb-3 mb-5">
            2. Preço e Estoque
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Preço de Venda (R$)
              </label>
              <input
                type="text"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Ex: 89,90"
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Preço Promocional (R$)
              </label>
              <input
                type="text"
                value={precoPromocional}
                onChange={(e) => setPrecoPromocional(e.target.value)}
                placeholder="Ex: 69,90 (Opcional)"
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Qtd. em Estoque
              </label>
              <input
                type="number"
                min={0}
                value={estoque}
                onChange={(e) => setEstoque(e.target.value)}
                placeholder="Ex: 50"
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
              />
            </div>
          </div>
        </div>

        {/* Bloco 3: Mídia e Descrição */}
        <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-sm space-y-5">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100 pb-3 mb-5">
            3. Mídia e Descrição
          </h2>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Imagem Principal do Produto
            </label>
            <div className="space-y-3">
              <label className="cursor-pointer bg-gray-50 hover:bg-gray-100 border border-dashed border-gray-300 rounded-xl p-4 text-center transition-all flex flex-col items-center justify-center">
                <span className="text-xs font-bold text-gray-700">
                  {uploadingImage
                    ? 'Enviando imagem para a nuvem...'
                    : 'Clique para enviar imagem do computador ou celular'}
                </span>
                <span className="text-[10px] text-gray-400 mt-0.5">
                  PNG, JPG, WebP ou AVIF (máx. 5 MB)
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                  onChange={handleProductImageUpload}
                  disabled={uploadingImage}
                  className="hidden"
                />
              </label>

              {imgUrl && (
                <div className="relative w-28 h-28 rounded-xl border border-gray-200 overflow-hidden bg-gray-50 flex items-center justify-center p-1">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgUrl}
                    alt="Preview"
                    className="max-h-full max-w-full object-contain"
                  />
                  <button
                    type="button"
                    onClick={() => setImgUrl('')}
                    aria-label="Remover imagem"
                    className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center shadow hover:bg-red-700 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              Descrição Completa
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="Descreva os detalhes, benefícios e diferenciais do produto..."
              className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm resize-none"
            />
          </div>
        </div>

        {/* Bloco 4: Ficha Técnica */}
        <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-sm space-y-5">
          <div className="flex justify-between items-center border-b border-gray-100 pb-3 mb-5">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Ficha Técnica Dinâmica
            </h2>
            <button
              type="button"
              onClick={adicionarAtributo}
              className="text-xs font-bold text-emerald-600 hover:text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              + Adicionar Linha
            </button>
          </div>

          {atributos.length === 0 && (
            <div className="text-center py-6 bg-gray-50 border border-dashed border-gray-200 rounded-xl">
              <p className="text-gray-400 text-sm">
                Nenhuma especificação adicionada.
              </p>
            </div>
          )}

          <div className="space-y-3">
            {atributos.map((attr, index) => (
              <div key={index} className="flex gap-3 items-center">
                <input
                  type="text"
                  value={attr.nome}
                  onChange={(e) =>
                    atualizarAtributo(index, 'nome', e.target.value)
                  }
                  placeholder="Nome (Ex: Material)"
                  className="w-1/3 border border-gray-200 p-2.5 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm bg-gray-50"
                />
                <input
                  type="text"
                  value={attr.valor}
                  onChange={(e) =>
                    atualizarAtributo(index, 'valor', e.target.value)
                  }
                  placeholder="Valor (Ex: 100% Algodão)"
                  className="flex-1 border border-gray-200 p-2.5 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
                />
                <button
                  type="button"
                  onClick={() => removerAtributo(index)}
                  aria-label="Remover especificação"
                  className="text-gray-400 hover:text-red-500 p-2 cursor-pointer"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Bloco 5: Variações */}
        <GerenciadorVariacoes
          variacoesIniciais={variacoes}
          onChange={(novoJson) => setVariacoes(novoJson)}
        />

        {/* Salvar */}
        <div className="pt-6 border-t border-gray-200">
          <button
            type="submit"
            disabled={saving || uploadingImage}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-4 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center shadow-sm uppercase tracking-wide cursor-pointer"
          >
            {saving
              ? mode === 'create'
                ? 'Salvando Produto...'
                : 'Salvando Alterações...'
              : mode === 'create'
                ? 'Cadastrar Produto'
                : 'Salvar Alterações'}
          </button>
        </div>
      </form>
    </div>
  );
}
