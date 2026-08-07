'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/src/lib/supabase';
import { useCartStore } from '@/src/store/CartStore';

export default function CartDrawer() {
  const { 
    isOpen, 
    closeCart, 
    items, 
    removeItem, 
    updateQuantity, 
    getTotalItems, 
    getTotalPrice, 
    isPriceHidden 
  } = useCartStore();

  // Estados para armazenar as configurações White Label
  const [nomeLoja, setNomeLoja] = useState('Nossa Loja');
  const [whatsapp, setWhatsapp] = useState('');
  const [corPrincipal, setCorPrincipal] = useState('#25D366'); // Cor padrão do WhatsApp como fallback

  // Busca as configurações da loja assim que o componente é montado
  useEffect(() => {
    const fetchStoreData = async () => {
      // 1. Busca Nome da Loja e Cor
      const { data: settings } = await supabase
        .from('store_settings')
        .select('nome_loja, cor_principal')
        .limit(1)
        .maybeSingle();

      if (settings) {
        if (settings.nome_loja) setNomeLoja(settings.nome_loja);
        if (settings.cor_principal) setCorPrincipal(settings.cor_principal);
      }

      // 2. Busca o WhatsApp
      const { data: contact } = await supabase
        .from('store_contact')
        .select('whatsapp')
        .limit(1)
        .maybeSingle();

      if (contact && contact.whatsapp) {
        // Remove qualquer caractere que não seja número para garantir o link correto
        const apenasNumeros = contact.whatsapp.replace(/\D/g, '');
        setWhatsapp(apenasNumeros);
      }
    };

    fetchStoreData();
  }, []);

  // Função para montar a mensagem e salvar no banco
  const finalizarPedidoWpp = async () => {
    if (items.length === 0) return;

    if (!whatsapp) {
      alert('O WhatsApp de atendimento ainda não foi configurado pela loja.');
      return;
    }

    const valorTotalCarrinho = getTotalPrice();
    const quantidadeTotal = getTotalItems();

    // 1. Monta o texto do WhatsApp
    let text = `Olá, equipe *${nomeLoja}*! Gostaria de solicitar um *ORÇAMENTO* para os seguintes itens:\n\n`;
    
    // AQUI ESTÁ A CORREÇÃO (item: any)
    items.forEach((item: any) => {
      text += `📦 *${item.quantity}x* ${item.title} (Cód: ${item.procod || item.id})\n`;
      if (!isPriceHidden && item.price) {
        text += `   ↳ Valor un: R$ ${item.price.toFixed(2).replace('.', ',')}\n`;
      }
      if (item.variacoes && Object.keys(item.variacoes).length > 0) {
        Object.entries(item.variacoes).forEach(([chave, valor]) => {
          text += `     - ${chave}: ${valor}\n`;
        });
      }
    });

    if (!isPriceHidden) {
      text += `\n💰 *Total Estimado: R$ ${valorTotalCarrinho.toFixed(2).replace('.', ',')}*\n`;
    }
    text += `\nAguardo o retorno para confirmar disponibilidade e faturamento.`;

    // 2. 🚀 SALVA NO BANCO DE DADOS
    try {
      await supabase.from('pedidos').insert({
        valor_total: valorTotalCarrinho,
        quantidade_itens: quantidadeTotal,
        origem: 'carrinho',
        itens: items // Salva o array inteiro do Zustand direto no banco!
      });
    } catch (error) {
      console.error("Erro ao registrar carrinho:", error);
    }

    // 3. Abre o WhatsApp e limpa o carrinho
    const encodedText = encodeURIComponent(text);
    window.open(`https://wa.me/55${whatsapp}?text=${encodedText}`, '_blank');
  };

  // Se a sacola estiver fechada, não renderiza o visual
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex justify-end">
      {/* Fundo escuro transparente (Clica nele para fechar) */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity cursor-pointer" 
        onClick={closeCart}
      ></div>

      {/* Gaveta Branca */}
      <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-slide-in-right">
        
        {/* Cabeçalho da Gaveta */}
        <div className="flex items-center justify-between p-5 border-b border-gray-200">
          <h2 className="text-xl font-black uppercase text-gray-900">Seu Orçamento</h2>
          <button onClick={closeCart} className="p-2 text-gray-400 hover:text-gray-800 font-bold text-xl transition-colors cursor-pointer">
            ✕
          </button>
        </div>

        {/* Lista de Itens */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="text-center text-gray-400 mt-10">
              <p>Sua lista de orçamento está vazia.</p>
            </div>
          ) : (
            items.map((item: any) => ( // Adicionado o : any aqui também só por garantia
              <div key={item.procod || item.id} className="flex gap-4 border border-gray-200 rounded-lg p-3 relative bg-white shadow-xs">
                
                {/* Imagem */}
                <div className="w-20 h-20 bg-gray-50 rounded-lg flex items-center justify-center p-2 border border-gray-100">
                  <img src={item.img_url || 'https://via.placeholder.com/150'} alt={item.title} className="max-w-full max-h-full object-contain mix-blend-multiply" />
                </div>
                
                {/* Dados do Item */}
                <div className="flex-1 flex flex-col">
                  <h3 className="text-sm font-bold text-gray-900 leading-tight pr-6 line-clamp-2">{item.title}</h3>
                  <span className="text-[10px] uppercase tracking-wider text-gray-400 mb-2 mt-1">Cód: {item.procod || item.id || 'N/A'}</span>
                  
                  {/* Controles de Quantidade e Preço */}
                  <div className="flex items-center justify-between mt-auto pt-2">
                    <div className="flex items-center border border-gray-200 rounded-lg bg-gray-50 overflow-hidden">
                      <button 
                        onClick={() => updateQuantity(item.procod || item.id, item.quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-200 font-bold cursor-pointer transition-colors"
                      >-</button>
                      <span className="w-8 h-8 flex items-center justify-center text-sm font-bold bg-white border-l border-r border-gray-200">
                        {item.quantity}
                      </span>
                      <button 
                        onClick={() => updateQuantity(item.procod || item.id, item.quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center text-gray-600 hover:bg-gray-200 font-bold cursor-pointer transition-colors"
                      >+</button>
                    </div>

                    {!isPriceHidden && item.price && (
                      <span className="font-black text-gray-900">
                        R$ {(item.price * item.quantity).toFixed(2).replace('.', ',')}
                      </span>
                    )}
                  </div>
                </div>

                {/* Botão Remover */}
                <button 
                  onClick={() => removeItem(item.procod || item.id)}
                  className="absolute top-3 right-3 text-gray-300 hover:text-red-500 transition-colors cursor-pointer"
                  title="Remover item"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                </button>
              </div>
            ))
          )}
        </div>

        {/* Rodapé: Total e Finalizar */}
        {items.length > 0 && (
          <div className="border-t border-gray-200 p-5 bg-gray-50 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
            {!isPriceHidden && (
              <div className="flex justify-between items-center mb-4">
                <span className="font-bold text-gray-500 text-sm uppercase tracking-wider">Total Estimado:</span>
                <span className="font-black text-gray-900 text-2xl">
                  R$ {getTotalPrice().toFixed(2).replace('.', ',')}
                </span>
              </div>
            )}
            
            <button 
              onClick={finalizarPedidoWpp}
              style={{ backgroundColor: corPrincipal }}
              className="w-full text-white py-4 rounded-xl font-black uppercase text-sm cursor-pointer tracking-wider transition-all duration-200 hover:brightness-110 flex items-center justify-center gap-3 shadow-md border-none"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
              </svg>
              SOLICITAR COTAÇÃO ({getTotalItems()} itens)
            </button>
          </div>
        )}

      </div>
    </div>
  );
}