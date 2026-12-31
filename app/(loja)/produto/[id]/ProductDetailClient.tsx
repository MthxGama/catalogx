'use client';

import { useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/src/lib/supabase';
import { useCartStore } from '@/src/store/CartStore';
import { useStore } from '@/src/components/StoreProvider';
import { useToast } from '@/src/components/ToastProvider';
import ProductCard from '@/src/components/ProductCard';
import GaleriaImagens from './GaleriaImagens';
import {
  buildWhatsappUrl,
  formatCurrency,
  getProductImages,
  getVariationOptionLabel,
  isVariationOptionObject,
} from '@/src/lib/format';
import type {
  Product,
  ProductQuestion,
  ProductReview,
  VariationOption,
} from '@/src/types/database';

interface ProductDetailClientProps {
  produto: Product;
  produtosRelacionados: Product[];
  initialReviews: ProductReview[];
  initialQuestions: ProductQuestion[];
  reviewsEnabled: boolean;
  questionsEnabled: boolean;
}

export default function ProductDetailClient({
  produto,
  produtosRelacionados,
  initialReviews,
  initialQuestions,
  reviewsEnabled,
  questionsEnabled,
}: ProductDetailClientProps) {
  const { addItem, openCart } = useCartStore();
  const { corPrincipal, whatsapp } = useStore();
  const toast = useToast();

  const imagens = getProductImages(produto.img_url);
  const [imagemVariacao, setImagemVariacao] = useState<string | null>(null);
  const [variacoesSelecionadas, setVariacoesSelecionadas] = useState<
    Record<string, string>
  >({});
  const [submittingWpp, setSubmittingWpp] = useState(false);

  // Avaliações persistidas no Supabase (quando a tabela existir)
  const [avaliacoes, setAvaliacoes] = useState<ProductReview[]>(initialReviews);
  const [novaNota, setNovaNota] = useState(5);
  const [novoComentario, setNovoComentario] = useState('');
  const [nomeCliente, setNomeCliente] = useState('');
  const [savingReview, setSavingReview] = useState(false);

  // Perguntas persistidas no Supabase (quando a tabela existir)
  const [perguntas, setPerguntas] = useState<ProductQuestion[]>(initialQuestions);
  const [novaPergunta, setNovaPergunta] = useState('');
  const [savingQuestion, setSavingQuestion] = useState(false);

  const precoPromocional =
    typeof produto.preco_promocional === 'number' && produto.preco_promocional > 0
      ? produto.preco_promocional
      : null;
  const precoNormal =
    typeof produto.price === 'number' && produto.price > 0 ? produto.price : null;
  const hasPromo =
    precoPromocional !== null && precoNormal !== null && precoNormal > precoPromocional;
  const precoEfetivo = hasPromo ? precoPromocional : precoNormal;

  const validaVariacoes = (): boolean => {
    if (produto.variacoes && Object.keys(produto.variacoes).length > 0) {
      const variacoesFaltantes = Object.keys(produto.variacoes).filter(
        (nomeVar) => !variacoesSelecionadas[nomeVar]
      );
      if (variacoesFaltantes.length > 0) {
        toast.error(
          `Por favor, selecione uma opção para: ${variacoesFaltantes.join(', ')}`
        );
        return false;
      }
    }
    return true;
  };

  const handleSelectVariation = (nomeVariavel: string, opcao: VariationOption) => {
    const label = getVariationOptionLabel(opcao);
    setVariacoesSelecionadas((prev) => ({ ...prev, [nomeVariavel]: label }));
    if (isVariationOptionObject(opcao) && opcao.img) {
      setImagemVariacao(opcao.img);
    } else {
      setImagemVariacao(null);
    }
  };

  const pedirDiretoWhatsApp = async () => {
    if (!validaVariacoes() || submittingWpp) return;

    if (!whatsapp) {
      toast.error('O WhatsApp de atendimento não está configurado.');
      return;
    }

    setSubmittingWpp(true);

    const codigo = produto.sku || produto.procod || produto.id;
    let text = `Olá! Tenho interesse no produto *${produto.title}* (Cód: ${codigo}).\n\n`;
    if (precoEfetivo !== null) {
      text += `Valor ref: ${formatCurrency(precoEfetivo)}\n`;
    }
    if (Object.keys(variacoesSelecionadas).length > 0) {
      text += `\n*Opções escolhidas:*\n`;
      Object.entries(variacoesSelecionadas).forEach(([chave, valor]) => {
        text += `- ${chave}: ${valor}\n`;
      });
    }
    text += `\nGostaria de saber mais informações sobre como fazer o pedido.`;

    try {
      await fetch('/api/pedidos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          valor_total: precoEfetivo ?? 0,
          quantidade_itens: 1,
          origem: 'botao_direto',
          itens: [
            {
              id: produto.id,
              procod: codigo,
              title: produto.title,
              price: precoEfetivo,
              variacoes: variacoesSelecionadas,
              quantity: 1,
            },
          ],
        }),
      });
    } catch (error) {
      console.error('Erro ao registrar estatística de clique:', error);
    }

    const wppUrl = buildWhatsappUrl(whatsapp, text);
    if (wppUrl) {
      window.open(wppUrl, '_blank', 'noopener,noreferrer');
    } else {
      toast.error('Número de WhatsApp inválido configurado na loja.');
    }

    setSubmittingWpp(false);
  };

  const adicionarAoCarrinho = () => {
    if (!validaVariacoes()) return;

    addItem({
      id: produto.id,
      procod: produto.sku || produto.procod || produto.id,
      title: produto.title,
      price: precoEfetivo,
      img_url: imagemVariacao || imagens[0] || null,
      variacoes: variacoesSelecionadas,
    });
    openCart();
    toast.success('Produto adicionado à lista de orçamento!');
  };

  const enviarAvaliacao = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!novoComentario.trim() || !nomeCliente.trim() || savingReview) {
      toast.error('Preencha seu nome e comentário.');
      return;
    }

    setSavingReview(true);
    const { data, error } = await supabase
      .from('product_reviews')
      .insert([
        {
          product_id: produto.id,
          nome: nomeCliente.trim(),
          nota: novaNota,
          comentario: novoComentario.trim(),
        },
      ])
      .select('*')
      .maybeSingle();

    setSavingReview(false);

    if (error || !data) {
      console.error('Erro ao salvar avaliação:', error);
      toast.error('Não foi possível enviar sua avaliação no momento.');
      return;
    }

    setAvaliacoes((prev) => [data as ProductReview, ...prev]);
    setNovoComentario('');
    setNomeCliente('');
    setNovaNota(5);
    toast.success('Avaliação enviada com sucesso!');
  };

  const enviarPergunta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!novaPergunta.trim() || savingQuestion) return;

    setSavingQuestion(true);
    const { data, error } = await supabase
      .from('product_questions')
      .insert([
        {
          product_id: produto.id,
          pergunta: novaPergunta.trim(),
        },
      ])
      .select('*')
      .maybeSingle();

    setSavingQuestion(false);

    if (error || !data) {
      console.error('Erro ao salvar pergunta:', error);
      toast.error('Não foi possível enviar sua pergunta no momento.');
      return;
    }

    setPerguntas((prev) => [data as ProductQuestion, ...prev]);
    setNovaPergunta('');
    toast.success('Pergunta enviada com sucesso!');
  };

  const mediaNotas =
    avaliacoes.length > 0
      ? (
          avaliacoes.reduce((acc, curr) => acc + curr.nota, 0) /
          avaliacoes.length
        ).toFixed(1)
      : '0.0';

  return (
    <div className="w-full max-w-[1500px] mx-auto px-4 lg:px-[5%] pb-20 pt-4 space-y-12 font-sans text-gray-800">
      {/* Breadcrumb */}
      <nav
        aria-label="Navegação estrutural"
        className="text-xs text-gray-500 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap"
      >
        <Link href="/" className="hover:underline">
          Home
        </Link>
        <span>/</span>
        {produto.categoria ? (
          <Link
            href={`/categoria/${encodeURIComponent(produto.categoria)}`}
            className="hover:underline"
          >
            {produto.categoria}
          </Link>
        ) : (
          <span>Geral</span>
        )}
        <span>/</span>
        <span className="text-gray-900 font-semibold">{produto.title}</span>
      </nav>

      <div className="space-y-12">
        {/* Seção Principal (Galeria + Buy Box) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
            <GaleriaImagens
              imagens={imagens}
              titulo={produto.title}
              corPrincipal={corPrincipal}
              imagemExterna={imagemVariacao}
            />
          </div>

          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-5">
              <div className="space-y-2">
                <span className="text-xs text-gray-400">
                  Ref: {produto.sku || produto.procod || 'N/A'}
                </span>
                <h1 className="text-xl md:text-2xl font-black text-gray-900 tracking-tight leading-snug">
                  {produto.title}
                </h1>
                <p className="text-xs text-gray-500">
                  Categoria:{' '}
                  <span className="font-bold text-gray-800">
                    {produto.categoria || 'Geral'}
                  </span>
                </p>
              </div>

              {/* Renderização segura de variações (texto e objeto com imagem/esgotado) */}
              {produto.variacoes && Object.keys(produto.variacoes).length > 0 && (
                <div className="pt-2 border-t border-gray-100 space-y-4">
                  {Object.entries(produto.variacoes).map(([nomeVariavel, opcoes]) => (
                    <div key={nomeVariavel} className="space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-gray-700 capitalize">
                          {nomeVariavel}:{' '}
                          <span className="font-medium text-gray-500">
                            {variacoesSelecionadas[nomeVariavel] || ''}
                          </span>
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {Array.isArray(opcoes) &&
                          opcoes.map((opcao, idx) => {
                            const label = getVariationOptionLabel(opcao);
                            const isObjeto = isVariationOptionObject(opcao);
                            const isEsgotado = isObjeto && Boolean(opcao.esgotado);
                            const isSelected =
                              variacoesSelecionadas[nomeVariavel] === label;

                            if (isObjeto && opcao.img) {
                              return (
                                <button
                                  key={`${label}-${idx}`}
                                  type="button"
                                  disabled={isEsgotado}
                                  onClick={() =>
                                    handleSelectVariation(nomeVariavel, opcao)
                                  }
                                  style={{
                                    borderColor: isSelected
                                      ? corPrincipal
                                      : '#E5E7EB',
                                  }}
                                  title={
                                    isEsgotado ? `${label} (Esgotado)` : label
                                  }
                                  className={`relative w-16 h-20 rounded-xl border-2 overflow-hidden bg-white p-1 flex flex-col items-center justify-center transition-all ${
                                    isEsgotado
                                      ? 'opacity-45 cursor-not-allowed'
                                      : 'cursor-pointer hover:opacity-90'
                                  }`}
                                >
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={opcao.img}
                                    alt={label}
                                    className="w-full h-full object-cover rounded-lg"
                                  />
                                  {isEsgotado && (
                                    <span className="absolute top-1 right-1 bg-white border border-gray-300 text-gray-600 rounded-full w-4 h-4 flex items-center justify-center text-[10px] font-black">
                                      ✕
                                    </span>
                                  )}
                                </button>
                              );
                            }

                            return (
                              <button
                                key={`${label}-${idx}`}
                                type="button"
                                disabled={isEsgotado}
                                onClick={() =>
                                  handleSelectVariation(nomeVariavel, opcao)
                                }
                                style={{
                                  backgroundColor: isSelected
                                    ? `${corPrincipal}15`
                                    : 'transparent',
                                  borderColor: isSelected
                                    ? corPrincipal
                                    : '#E5E7EB',
                                  color: isSelected ? corPrincipal : '#374151',
                                }}
                                className={`px-4 py-2 min-w-[44px] rounded-xl border text-xs font-black transition-all shadow-2xs ${
                                  isEsgotado
                                    ? 'opacity-45 line-through cursor-not-allowed'
                                    : 'cursor-pointer'
                                }`}
                              >
                                {label}
                              </button>
                            );
                          })}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Precificação */}
              <div className="space-y-1 pt-4 border-t border-gray-100">
                {hasPromo && precoNormal !== null && precoPromocional !== null ? (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs text-gray-400 line-through">
                        {formatCurrency(precoNormal)}
                      </span>
                      <span className="bg-[#ccff00] text-black font-black text-xs px-2 py-0.5 rounded shadow-2xs">
                        {Math.round(
                          ((precoNormal - precoPromocional) / precoNormal) * 100
                        )}
                        % OFF
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl md:text-3xl font-black text-gray-900">
                        {formatCurrency(precoPromocional)}
                      </span>
                      <span className="text-xs font-bold text-emerald-600">
                        à vista
                      </span>
                    </div>
                  </div>
                ) : precoNormal !== null ? (
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl md:text-3xl font-black text-gray-900">
                      {formatCurrency(precoNormal)}
                    </span>
                    <span className="text-xs font-bold text-emerald-600">
                      à vista
                    </span>
                  </div>
                ) : (
                  <span className="text-xl font-black text-gray-900 block">
                    Preço sob consulta
                  </span>
                )}
              </div>

              {/* Botões de Ação */}
              <div className="space-y-3 pt-2">
                <button
                  type="button"
                  onClick={pedirDiretoWhatsApp}
                  disabled={submittingWpp}
                  style={{ backgroundColor: corPrincipal }}
                  className="w-full text-white font-black text-sm py-4 rounded-xl transition-all hover:brightness-110 shadow-md uppercase tracking-wider cursor-pointer flex items-center justify-center gap-2 border-none disabled:opacity-60"
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
                  </svg>
                  {submittingWpp ? 'Abrindo WhatsApp...' : 'Pedir Agora'}
                </button>

                <button
                  type="button"
                  onClick={adicionarAoCarrinho}
                  style={{ color: corPrincipal, borderColor: corPrincipal }}
                  className="w-full bg-white hover:bg-gray-50 border-2 font-black text-sm py-3.5 rounded-xl transition-all cursor-pointer shadow-2xs"
                >
                  Adicionar à Lista
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Descrição e Ficha Técnica */}
        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-xs space-y-8">
          <div>
            <h2 className="text-xl font-black text-gray-900 tracking-tight mb-4">
              Descrição do produto
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
              {produto.description ||
                'Entre em contato com nossa equipe para mais detalhes técnicos sobre este produto.'}
            </p>
          </div>

          <div className="pt-6 border-t border-gray-100">
            <h3 className="text-base font-bold text-gray-900 mb-4">
              Ficha Técnica
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-gray-700 bg-gray-50 p-6 rounded-xl border border-gray-100">
              <div className="space-y-3">
                <p>
                  <b>Nome:</b> {produto.title}
                </p>
                <p>
                  <b>Código SKU:</b> {produto.sku || produto.procod || 'N/A'}
                </p>
              </div>
              <div className="space-y-3">
                <p>
                  <b>Categoria:</b> {produto.categoria || 'Geral'}
                </p>
                <p>
                  <b>Estoque:</b>{' '}
                  {produto.estoque !== null && produto.estoque !== undefined
                    ? produto.estoque > 0
                      ? `${produto.estoque} un.`
                      : 'Sob consulta'
                    : 'Disponível'}
                </p>
              </div>
              <div className="space-y-3">
                <p>
                  <b>Garantia:</b> Conforme fabricante
                </p>
                <p>
                  <b>Atendimento:</b> Orçamento online via WhatsApp
                </p>
              </div>
            </div>

            {produto.atributos && produto.atributos.length > 0 && (
              <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                {produto.atributos.map((attr, idx) => (
                  <div
                    key={`${attr.nome}-${idx}`}
                    className="bg-gray-50 p-3 rounded-lg border border-gray-100"
                  >
                    <span className="text-[10px] uppercase font-bold text-gray-400 block">
                      {attr.nome}
                    </span>
                    <span className="text-xs font-bold text-gray-900">
                      {attr.valor}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Avaliações (exibido apenas quando a tabela product_reviews estiver habilitada no banco) */}
        {reviewsEnabled && (
          <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-xs space-y-8">
            <h2 className="text-xl font-black text-gray-900 tracking-tight">
              Avaliações do produto
            </h2>

            <div className="flex flex-col md:flex-row gap-8 items-center bg-gray-50 p-6 rounded-2xl border border-gray-100">
              <div className="text-center">
                <span className="text-4xl font-black text-gray-900 block">
                  {mediaNotas}
                </span>
                <div className="text-yellow-500 my-1">★★★★★</div>
                <span className="text-xs text-gray-500">
                  Média entre {avaliacoes.length}{' '}
                  {avaliacoes.length === 1 ? 'opinião' : 'opiniões'}
                </span>
              </div>
            </div>

            <form
              onSubmit={enviarAvaliacao}
              className="bg-gray-50 p-6 rounded-xl border border-gray-200 space-y-4"
            >
              <h3 className="text-sm font-bold text-gray-900">
                Deixe sua avaliação sobre o produto:
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Seu Nome"
                  value={nomeCliente}
                  onChange={(e) => setNomeCliente(e.target.value)}
                  className="border border-gray-300 p-2.5 rounded-lg text-xs bg-white focus:outline-none"
                  required
                />
                <select
                  value={novaNota}
                  onChange={(e) => setNovaNota(Number(e.target.value))}
                  className="border border-gray-300 p-2.5 rounded-lg text-xs bg-white focus:outline-none"
                >
                  <option value={5}>★★★★★ (5 - Excelente)</option>
                  <option value={4}>★★★★☆ (4 - Bom)</option>
                  <option value={3}>★★★☆☆ (3 - Regular)</option>
                  <option value={2}>★★☆☆☆ (2 - Ruim)</option>
                  <option value={1}>★☆☆☆☆ (1 - Péssimo)</option>
                </select>
              </div>
              <textarea
                placeholder="Escreva seu comentário..."
                value={novoComentario}
                onChange={(e) => setNovoComentario(e.target.value)}
                rows={3}
                className="w-full border border-gray-300 p-2.5 rounded-lg text-xs bg-white focus:outline-none"
                required
              />
              <button
                type="submit"
                disabled={savingReview}
                style={{ backgroundColor: corPrincipal }}
                className="text-white text-xs font-bold px-5 py-2.5 rounded-lg hover:brightness-110 cursor-pointer transition-all disabled:opacity-50"
              >
                {savingReview ? 'Enviando...' : 'Enviar Avaliação'}
              </button>
            </form>

            <div className="space-y-4">
              {avaliacoes.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-4">
                  Ainda não há avaliações para este produto. Seja o primeiro a
                  avaliar!
                </p>
              ) : (
                avaliacoes.map((av) => (
                  <div
                    key={av.id}
                    className="p-4 bg-white rounded-xl border border-gray-100 text-xs space-y-1"
                  >
                    <div className="flex justify-between">
                      <span className="font-bold text-gray-900">{av.nome}</span>
                      <span className="text-gray-400">
                        {new Date(av.created_at).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                    <div className="text-yellow-500">
                      {'★'.repeat(Math.min(5, Math.max(1, av.nota)))}
                      {'☆'.repeat(5 - Math.min(5, Math.max(1, av.nota)))}
                    </div>
                    <p className="text-gray-600 pt-1">{av.comentario}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Perguntas e Respostas (exibido apenas quando a tabela product_questions estiver habilitada no banco) */}
        {questionsEnabled && (
          <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-xs space-y-6">
            <h2 className="text-xl font-black text-gray-900 tracking-tight">
              Perguntas e respostas
            </h2>

            <form onSubmit={enviarPergunta} className="flex gap-2 max-w-xl">
              <input
                type="text"
                placeholder="Faça uma pergunta sobre o produto..."
                value={novaPergunta}
                onChange={(e) => setNovaPergunta(e.target.value)}
                className="flex-1 border border-gray-200 p-3 rounded-xl text-xs focus:outline-none"
                required
              />
              <button
                type="submit"
                disabled={savingQuestion}
                style={{ backgroundColor: corPrincipal }}
                className="text-white font-bold text-xs px-6 rounded-xl hover:brightness-110 cursor-pointer transition-all disabled:opacity-50"
              >
                {savingQuestion ? 'Enviando...' : 'Perguntar'}
              </button>
            </form>

            <div className="space-y-4 pt-2">
              {perguntas.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-6">
                  Nenhuma pergunta realizada ainda.
                </p>
              ) : (
                perguntas.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 bg-gray-50 rounded-xl border border-gray-100 text-xs space-y-2"
                  >
                    <p className="font-bold text-gray-800">
                      Pergunta: {p.pergunta}
                    </p>
                    {p.resposta ? (
                      <p
                        className="p-3 rounded-lg border"
                        style={{
                          color: corPrincipal,
                          backgroundColor: `${corPrincipal}10`,
                          borderColor: `${corPrincipal}30`,
                        }}
                      >
                        <b>Resposta da Loja:</b> {p.resposta}
                      </p>
                    ) : (
                      <p className="text-gray-400 italic">
                        Aguardando resposta do lojista...
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Produtos Relacionados */}
        {produtosRelacionados.length > 0 && (
          <section className="space-y-6">
            <h2 className="text-xl font-black text-gray-900 tracking-tight">
              Produtos relacionados
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {produtosRelacionados.map((p) => (
                <ProductCard key={p.id} produto={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
