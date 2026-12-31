'use client';

import { useState } from 'react';
import { useCartStore } from '@/src/store/CartStore';
import { useStore } from '@/src/components/StoreProvider';
import { useToast } from '@/src/components/ToastProvider';
import { buildWhatsappUrl, formatCurrency } from '@/src/lib/format';

export default function CartDrawer() {
  const {
    isOpen,
    closeCart,
    items,
    removeItem,
    updateQuantity,
    clearCart,
    getTotalItems,
    getTotalPrice,
    isPriceHidden,
  } = useCartStore();

  const { nomeLoja, whatsapp, corPrincipal, b2bRules, paymentSettings } = useStore();
  const toast = useToast();
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const subtotal = getTotalPrice();
  const totalItems = getTotalItems();

  // Aplica regras B2B ativas (maior desconto percentual e maior pedido mínimo)
  const descontoRule = b2bRules
    .filter((r) => r.tipo_regra === 'desconto_percentual' && r.valor > 0)
    .sort((a, b) => b.valor - a.valor)[0];

  const pedidoMinimoRule = b2bRules
    .filter((r) => r.tipo_regra === 'pedido_minimo' && r.valor > 0)
    .sort((a, b) => b.valor - a.valor)[0];

  const descontoPercentual = descontoRule ? Math.min(descontoRule.valor, 100) : 0;
  const valorDesconto = subtotal * (descontoPercentual / 100);
  const totalFinal = Math.max(0, subtotal - valorDesconto);
  const abaixoDoMinimo =
    Boolean(pedidoMinimoRule) && !isPriceHidden && subtotal > 0 && totalFinal < (pedidoMinimoRule?.valor ?? 0);

  const finalizarPedidoWpp = async () => {
    if (items.length === 0 || submitting) return;

    if (!whatsapp) {
      toast.error('O WhatsApp de atendimento ainda não foi configurado pela loja.');
      return;
    }

    if (abaixoDoMinimo && pedidoMinimoRule) {
      toast.error(
        `O pedido mínimo para orçamento é de ${formatCurrency(pedidoMinimoRule.valor)}.`
      );
      return;
    }

    setSubmitting(true);

    let text = `Olá, equipe *${nomeLoja}*! Gostaria de solicitar um *ORÇAMENTO* para os seguintes itens:\n\n`;

    items.forEach((item) => {
      text += `• *${item.quantity}x* ${item.title} (Cód: ${item.procod || item.id})\n`;
      if (!isPriceHidden && item.price) {
        text += `   ↳ Valor un: ${formatCurrency(item.price)}\n`;
      }
      if (item.variacoes && Object.keys(item.variacoes).length > 0) {
        Object.entries(item.variacoes).forEach(([chave, valor]) => {
          text += `     - ${chave}: ${valor}\n`;
        });
      }
    });

    if (!isPriceHidden && subtotal > 0) {
      if (descontoPercentual > 0 && descontoRule) {
        text += `\nSubtotal: ${formatCurrency(subtotal)}`;
        text += `\nDesconto (${descontoRule.titulo} - ${descontoPercentual}%): -${formatCurrency(valorDesconto)}`;
      }
      text += `\n\n*Total Estimado: ${formatCurrency(totalFinal)}*\n`;
    }
    text += `\nAguardo o retorno para confirmar disponibilidade e faturamento.`;

    try {
      await fetch('/api/pedidos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          valor_total: totalFinal,
          quantidade_itens: totalItems,
          origem: 'carrinho',
          itens: items.map((item) => ({
            id: item.id,
            procod: item.procod,
            title: item.title,
            price: item.price,
            quantity: item.quantity,
            img_url: item.img_url,
            variacoes: item.variacoes,
          })),
        }),
      });
    } catch (error) {
      console.error('Erro ao registrar carrinho:', error);
    }

    const wppUrl = buildWhatsappUrl(whatsapp, text);
    if (wppUrl) {
      window.open(wppUrl, '_blank', 'noopener,noreferrer');
      clearCart();
      closeCart();
      toast.success('Orçamento preparado no WhatsApp!');
    } else {
      toast.error('Número de WhatsApp inválido configurado na loja.');
    }

    setSubmitting(false);
  };

  return (
    <div className="fixed inset-0 z-[100] flex justify-end" role="dialog" aria-modal="true" aria-label="Seu Orçamento">
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity cursor-pointer"
        onClick={closeCart}
      />

      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-slide-in-right">
        <div className="flex items-center justify-between p-5 border-b border-gray-200">
          <h2 className="text-xl font-black uppercase text-gray-900">Seu Orçamento</h2>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Fechar sacola"
            className="p-2 text-gray-400 hover:text-gray-800 font-bold text-xl transition-colors cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="text-center text-gray-400 mt-10 space-y-2">
              <p className="font-medium">Sua lista de orçamento está vazia.</p>
              <p className="text-xs">Adicione produtos do catálogo para solicitar uma cotação.</p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.cartKey}
                className="flex gap-4 border border-gray-200 rounded-lg p-3 relative bg-white shadow-xs"
              >
                <div className="w-20 h-20 bg-gray-50 rounded-lg flex items-center justify-center p-2 border border-gray-100 shrink-0">
                  {item.img_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.img_url}
                      alt={item.title}
                      className="max-w-full max-h-full object-contain mix-blend-multiply"
                    />
                  ) : (
                    <svg className="w-8 h-8 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.5}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  )}
                </div>

                <div className="flex-1 flex flex-col min-w-0">
                  <h3 className="text-sm font-bold text-gray-900 leading-tight pr-6 line-clamp-2">
                    {item.title}
                  </h3>
                  <span className="text-[10px] uppercase tracking-wider text-gray-400 mt-1">
                    Cód: {item.procod || item.id || 'N/A'}
                  </span>

                  {item.variacoes && Object.keys(item.variacoes).length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {Object.entries(item.variacoes).map(([chave, valor]) => (
                        <span
                          key={chave}
                          className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded font-semibold"
                        >
                          {chave}: {valor}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-auto pt-2">
                    <div className="flex items-center border border-gray-200 rounded-lg bg-gray-50 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cartKey, item.quantity - 1)}
                        aria-label="Diminuir quantidade"
                        className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-200 font-bold cursor-pointer transition-colors"
                      >
                        -
                      </button>
                      <span className="w-8 h-8 flex items-center justify-center text-sm font-bold bg-white border-l border-r border-gray-200">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.cartKey, item.quantity + 1)}
                        aria-label="Aumentar quantidade"
                        className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-200 font-bold cursor-pointer transition-colors"
                      >
                        +
                      </button>
                    </div>

                    {!isPriceHidden && item.price !== null && (
                      <span className="font-black text-gray-900 text-sm">
                        {formatCurrency(item.price * item.quantity)}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => removeItem(item.cartKey)}
                  className="absolute top-3 right-3 text-gray-300 hover:text-red-500 transition-colors cursor-pointer"
                  title="Remover item"
                  aria-label={`Remover ${item.title}`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                </button>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-gray-200 p-5 bg-gray-50 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] space-y-3">
            {!isPriceHidden && subtotal > 0 && (
              <div className="space-y-1.5">
                {descontoPercentual > 0 && descontoRule && (
                  <>
                    <div className="flex justify-between items-center text-xs text-gray-500">
                      <span>Subtotal</span>
                      <span>{formatCurrency(subtotal)}</span>
                    </div>
                    <div className="flex justify-between items-center text-xs font-bold text-emerald-600">
                      <span>
                        {descontoRule.titulo} (-{descontoPercentual}%)
                      </span>
                      <span>-{formatCurrency(valorDesconto)}</span>
                    </div>
                  </>
                )}

                <div className="flex justify-between items-center pt-1">
                  <span className="font-bold text-gray-500 text-sm uppercase tracking-wider">
                    Total Estimado:
                  </span>
                  <span className="font-black text-gray-900 text-2xl">
                    {formatCurrency(totalFinal)}
                  </span>
                </div>
              </div>
            )}

            {abaixoDoMinimo && pedidoMinimoRule && (
              <p className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                {pedidoMinimoRule.titulo}: mínimo de {formatCurrency(pedidoMinimoRule.valor)} para finalizar.
              </p>
            )}

            {paymentSettings?.pix_chave && (
              <div className="text-xs text-gray-600 bg-white border border-gray-200 rounded-lg p-3 space-y-0.5">
                <p className="font-bold text-gray-800">Pagamento via Pix disponível</p>
                {paymentSettings.beneficiario_nome && (
                  <p className="text-[11px] text-gray-500">Titular: {paymentSettings.beneficiario_nome}</p>
                )}
                {paymentSettings.instrucoes && (
                  <p className="text-[11px] text-gray-500">{paymentSettings.instrucoes}</p>
                )}
              </div>
            )}

            <button
              type="button"
              onClick={finalizarPedidoWpp}
              disabled={submitting || abaixoDoMinimo}
              style={{ backgroundColor: corPrincipal }}
              className="w-full text-white py-4 rounded-xl font-black uppercase text-sm cursor-pointer tracking-wider transition-all duration-200 hover:brightness-110 flex items-center justify-center gap-3 shadow-md border-none disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z" />
              </svg>
              {submitting ? 'PREPARANDO...' : `SOLICITAR COTAÇÃO (${totalItems} ${totalItems === 1 ? 'item' : 'itens'})`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
