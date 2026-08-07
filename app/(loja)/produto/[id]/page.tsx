'use client';

import { useState, useEffect, use } from 'react';
import { supabase } from '@/src/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useCartStore } from '@/src/store/CartStore';

interface Props {
  params: Promise<{ id: string }>;
}

export default function ProdutoDetalhePage({ params }: Props) {
  const resolvedParams = use(params);
  const productId = decodeURIComponent(resolvedParams.id);
  const router = useRouter();
  
  // Zustand Store
  const { addItem, openCart } = useCartStore();
  
  const [loading, setLoading] = useState(true);
  const [produto, setProduto] = useState<any>(null);
  const [produtosRelacionados, setProdutosRelacionados] = useState<any[]>([]);
  const [corPrincipal, setCorPrincipal] = useState('#7C3AED');
  const [whatsapp, setWhatsapp] = useState('');
  
  // Estados interativos
  const [imagemAtiva, setImagemAtiva] = useState('');
  
  // Estado dinâmico que guarda todas as variações selecionadas pelo cliente
  const [variacoesSelecionadas, setVariacoesSelecionadas] = useState<Record<string, string>>({});
  
  // Avaliações
  const [avaliacoes, setAvaliacoes] = useState<any[]>([]);
  const [novaNota, setNovaNota] = useState(5);
  const [novoComentario, setNovoComentario] = useState('');
  const [nomeCliente, setNomeCliente] = useState('');

  // Perguntas e Respostas
  const [perguntas, setPerguntas] = useState<any[]>([]);
  const [novaPergunta, setNovaPergunta] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      // 1. Busca Configurações da Loja
      const { data: settings } = await supabase
        .from('store_settings')
        .select('cor_principal')
        .limit(1)
        .maybeSingle();

      if (settings && settings.cor_principal) {
        setCorPrincipal(settings.cor_principal);
      }

      // 2. Busca WhatsApp da Loja
      const { data: contact } = await supabase
        .from('store_contact')
        .select('whatsapp')
        .limit(1)
        .maybeSingle();

      if (contact && contact.whatsapp) {
        setWhatsapp(contact.whatsapp.replace(/\D/g, '')); // Limpa formatação
      }

      // 3. Busca o produto principal
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', productId)
        .single();

      if (error || !data) {
        const { data: dataSku } = await supabase
          .from('products')
          .select('*')
          .eq('sku', productId)
          .single();
          
        if (dataSku) {
          setProduto(dataSku);
          setImagemAtiva(dataSku.img_url);
        } else {
          alert('Produto não encontrado.');
          router.push('/');
        }
      } else {
        setProduto(data);
        setImagemAtiva(data.img_url);
      }

      // 4. Busca produtos relacionados
      const { data: rel } = await supabase
        .from('products')
        .select('*')
        .eq('status', 'ativo')
        .limit(8);

      if (rel) setProdutosRelacionados(rel);

      setLoading(false);
    };

    fetchData();
  }, [productId, router]);

  const formatarMoeda = (valor: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
  };

  const validaVariacoes = () => {
    if (produto?.variacoes && Object.keys(produto.variacoes).length > 0) {
      const variacoesFaltantes = Object.keys(produto.variacoes).filter(nomeVar => !variacoesSelecionadas[nomeVar]);
      if (variacoesFaltantes.length > 0) {
        alert(`Por favor, selecione uma opção para: ${variacoesFaltantes.join(', ')}`);
        return false;
      }
    }
    return true;
  };

  // ✨ NOVA FUNÇÃO: Pedido Direto via WhatsApp (Com registro no Banco) ✨
  const pedirDiretoWhatsApp = async () => {
    if (!validaVariacoes()) return;

    if (!whatsapp) {
      alert('O WhatsApp de atendimento não está configurado.');
      return;
    }

    const precoBase = parseFloat(produto.preco_promocional || produto.price || 0);

    // 1. Monta o texto do WhatsApp (igualzinho já estava)
    let text = `Olá! Tenho interesse no produto *${produto.title}* (Cód: ${produto.sku || produto.id}).\n\n`;
    if (precoBase > 0) {
      text += `💰 Valor ref: R$ ${precoBase.toFixed(2).replace('.', ',')}\n`;
    }
    if (Object.keys(variacoesSelecionadas).length > 0) {
      text += `\n*Opções escolhidas:*\n`;
      Object.entries(variacoesSelecionadas).forEach(([chave, valor]) => {
        text += `- ${chave}: ${valor}\n`;
      });
    }
    text += `\nGostaria de saber mais informações sobre como fazer o pedido.`;

    // 2. 🚀 SALVA NO BANCO DE DADOS ANTES DE ABRIR O WHATSAPP
    try {
      await supabase.from('pedidos').insert({
        valor_total: precoBase,
        quantidade_itens: 1,
        origem: 'botao_direto',
        itens: [{
          id: produto.id,
          title: produto.title,
          price: precoBase,
          variacoes: variacoesSelecionadas,
          quantidade: 1
        }]
      });
    } catch (error) {
      console.error("Erro ao registrar estatística de clique:", error);
      // Não damos alert de erro aqui para não travar a jornada do cliente caso a internet dele pisque
    }

    // 3. Abre o WhatsApp
    const encodedText = encodeURIComponent(text);
    window.open(`https://wa.me/55${whatsapp}?text=${encodedText}`, '_blank');
  };

  const adicionarAoCarrinho = () => {
    if (!validaVariacoes()) return;

    const itemParaAdicionar = {
      id: produto.id,
      procod: produto.sku || produto.id,
      title: produto.title,
      price: parseFloat(produto.preco_promocional || produto.price),
      img_url: produto.img_url,
      variacoes: variacoesSelecionadas,
      quantity: 1
    };

    if (addItem) addItem(itemParaAdicionar);
    if (openCart) openCart();
  };

  const enviarAvaliacao = (e: React.FormEvent) => {
    e.preventDefault();
    if (!novoComentario || !nomeCliente) {
      alert('Preencha seu nome e comentário.');
      return;
    }
    const nova = {
      nome: nomeCliente,
      nota: novaNota,
      comentario: novoComentario,
      data: new Date().toLocaleDateString('pt-BR')
    };
    setAvaliacoes([nova, ...avaliacoes]);
    setNovoComentario('');
    setNomeCliente('');
    alert('Avaliação enviada com sucesso!');
  };

  const enviarPergunta = (e: React.FormEvent) => {
    e.preventDefault();
    if (!novaPergunta) return;
    const p = {
      id: Date.now(),
      pergunta: novaPergunta,
      resposta: null,
      data: new Date().toLocaleDateString('pt-BR')
    };
    setPerguntas([p, ...perguntas]);
    setNovaPergunta('');
    alert('Pergunta enviada com sucesso!');
  };

  const responderPergunta = (id: number, respostaTexto: string) => {
    setPerguntas(perguntas.map(p => p.id === id ? { ...p, resposta: respostaTexto } : p));
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-solid" style={{ borderColor: corPrincipal }}></div>
      </div>
    );
  }

  if (!produto) return null;

  const mediaNotas = avaliacoes.length > 0 
    ? (avaliacoes.reduce((acc, curr) => acc + curr.nota, 0) / avaliacoes.length).toFixed(1) 
    : '0.0';

  return (
    <div className="w-full max-w-[1500px] mx-auto px-4 lg:px-[5%] pb-20 pt-4 space-y-12 font-sans text-gray-800">
      
      {/* BREADCRUMB */}
      <div className="text-xs text-gray-500 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap">
        <Link href="/" className="hover:underline">Home</Link> / 
        <span>{produto.categoria || 'Geral'}</span> / 
        <span className="text-gray-900 font-semibold">{produto.title}</span>
      </div>

      <main className="space-y-12">
        
        {/* SEÇÃO PRINCIPAL (BUY BOX E GALERIA) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          <div className="lg:col-span-7 flex flex-col md:flex-row gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
            <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-y-auto max-h-[500px] no-scrollbar">
              {[produto.img_url, produto.img_url, produto.img_url].map((img, idx) => (
                <button 
                  key={idx}
                  onClick={() => setImagemAtiva(img)}
                  style={{ borderColor: imagemAtiva === img ? corPrincipal : '#E5E7EB' }}
                  className={`w-16 h-16 rounded-xl border-2 overflow-hidden bg-gray-50 shrink-0 transition-all cursor-pointer ${
                    imagemAtiva === img ? 'shadow-sm' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img || 'https://via.placeholder.com/150'} alt="Thumb" className="w-full h-full object-contain" />
                </button>
              ))}
            </div>

            <div className="flex-1 bg-gray-50 rounded-2xl overflow-hidden relative aspect-square w-full">
              {/*<button className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-500 hover:text-red-500 shadow-xs cursor-pointer transition-transform hover:scale-110">
                ❤️
              </button>*/}
              <img 
                src={imagemAtiva || produto.img_url || 'https://via.placeholder.com/400'} 
                alt={produto.title} 
                className="absolute inset-0 w-full h-full object-cover mix-blend-multiply" 
              />
            </div>
          </div>

          {/* COLUNA DIREITA (Ações de Compra) */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-5">
              
              <div className="space-y-2">
                <span className="text-xs text-gray-400">Ref: {produto.sku || 'N/A'}</span>
                <h1 className="text-xl md:text-2xl font-black text-gray-900 tracking-tight leading-snug">
                  {produto.title}
                </h1>
                <p className="text-xs text-gray-500">
                  Categoria: <span className="font-bold text-gray-800">{produto.categoria || 'Geral'}</span>
                </p>
              </div>

              {/* ✨ RENDERIZAÇÃO DINÂMICA DAS VARIAÇÕES DO BANCO DE DADOS ✨ */}
              {produto.variacoes && Object.keys(produto.variacoes).length > 0 && (
                <div className="pt-2 border-t border-gray-100 space-y-4">
                  {Object.entries(produto.variacoes).map(([nomeVariavel, opcoes]: [string, any]) => (
                    <div key={nomeVariavel} className="space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-gray-700 capitalize">{nomeVariavel}:</span>
                        
                        {/* Mostra o link da tabela de medidas apenas se a variação chamar "Tamanho" */}
                        {nomeVariavel.toLowerCase().includes('tamanho') && (
                          <button onClick={() => alert('Tabela de medidas padrão.')} style={{ color: corPrincipal }} className="font-bold hover:underline cursor-pointer">
                            Tabela de medidas
                          </button>
                        )}
                      </div>
                      
                      <div className="flex flex-wrap gap-2">
                        {Array.isArray(opcoes) && opcoes.map((opcao) => {
                          const isSelected = variacoesSelecionadas[nomeVariavel] === opcao;
                          return (
                            <button
                              key={opcao}
                              onClick={() => setVariacoesSelecionadas(prev => ({ ...prev, [nomeVariavel]: opcao }))}
                              style={{
                                backgroundColor: isSelected ? `${corPrincipal}15` : 'transparent',
                                borderColor: isSelected ? corPrincipal : '#E5E7EB',
                                color: isSelected ? corPrincipal : '#374151'
                              }}
                              className="px-4 py-2 min-w-[44px] rounded-xl border text-xs font-black transition-all cursor-pointer shadow-2xs"
                            >
                              {opcao}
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
                {produto.preco_promocional && produto.price && produto.price > produto.preco_promocional ? (
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs text-gray-400 line-through">
                        {formatarMoeda(produto.price)}
                      </span>
                      <span className="bg-[#ccff00] text-black font-black text-xs px-2 py-0.5 rounded shadow-2xs">
                        {Math.round(((produto.price - produto.preco_promocional) / produto.price) * 100)}% OFF
                      </span>
                    </div>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl md:text-3xl font-black text-gray-900">
                        {formatarMoeda(produto.preco_promocional)}
                      </span>
                      <span className="text-xs font-bold text-emerald-600">à vista</span>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl md:text-3xl font-black text-gray-900">
                      {formatarMoeda(produto.price || 0)}
                    </span>
                    <span className="text-xs font-bold text-emerald-600">à vista</span>
                  </div>
                )}
              </div>
              {/* CTAs - BOTOES DE AÇÃO */}
              <div className="space-y-3 pt-2">
                <button 
                  onClick={pedirDiretoWhatsApp}
                  style={{ backgroundColor: corPrincipal }}
                  className="w-full text-white font-black text-sm py-4 rounded-xl transition-all hover:brightness-110 shadow-md uppercase tracking-wider cursor-pointer flex items-center justify-center gap-2 border-none"
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/>
                  </svg>
                  Pedir Agora
                </button>
                
                {/* Mantive o botão de adicionar à sacola como secundário, caso o cliente queira pedir várias coisas juntas */}
                <button 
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

        {/* DESCRIÇÃO E FICHA TÉCNICA */}
        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-xs space-y-8">
          <div>
            <h2 className="text-xl font-black text-gray-900 tracking-tight mb-4">Descrição do produto</h2>
            <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
              {produto.description || 'Produto de alta qualidade desenvolvido para atender às suas necessidades com durabilidade e conforto.'}
            </p>
          </div>

          <div className="pt-6 border-t border-gray-100">
            <h3 className="text-base font-bold text-gray-900 mb-4">Ficha Técnica</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-gray-700 bg-gray-50 p-6 rounded-xl border border-gray-100">
              <div className="space-y-3">
                <p><b>Nome:</b> {produto.title}</p>
                <p><b>Código SKU:</b> {produto.sku}</p>
              </div>
              <div className="space-y-3">
                <p><b>Categoria:</b> {produto.categoria || 'Geral'}</p>
                <p><b>Estoque:</b> {produto.estoque ?? 'Disponível'}</p>
              </div>
              <div className="space-y-3">
                <p><b>Garantia:</b> 3 meses contra defeitos de fabricação</p>
                <p><b>Origem:</b> Nacional</p>
              </div>
            </div>

            {/* Atributos Dinâmicos da Ficha Técnica */}
            {produto.atributos && produto.atributos.length > 0 && (
              <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                {produto.atributos.map((attr: any, idx: number) => (
                  <div key={idx} className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                    <span className="text-[10px] uppercase font-bold text-gray-400 block">{attr.nome}</span>
                    <span className="text-xs font-bold text-gray-900">{attr.valor}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* AVALIAÇÕES */}
        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-xs space-y-8">
          <h2 className="text-xl font-black text-gray-900 tracking-tight">Avaliações do produto</h2>
          
          <div className="flex flex-col md:flex-row gap-8 items-center bg-gray-50 p-6 rounded-2xl border border-gray-100">
            <div className="text-center">
              <span className="text-4xl font-black text-gray-900 block">{mediaNotas}</span>
              <div className="text-yellow-500 my-1">★★★★★</div>
              <span className="text-xs text-gray-500">Média entre {avaliacoes.length} opiniões</span>
            </div>
          </div>

          <form onSubmit={enviarAvaliacao} className="bg-gray-50 p-6 rounded-xl border border-gray-200 space-y-4">
            <h3 className="text-sm font-bold text-gray-900">Deixe sua avaliação sobre o produto:</h3>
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
                <option value={5}>⭐⭐⭐⭐⭐ (5 - Excelente)</option>
                <option value={4}>⭐⭐⭐⭐ (4 - Bom)</option>
                <option value={3}>⭐⭐⭐ (3 - Regular)</option>
                <option value={2}>⭐⭐ (2 - Ruim)</option>
                <option value={1}>⭐ (1 - Péssimo)</option>
              </select>
            </div>
            <textarea 
              placeholder="Escreva seu comentário..." 
              value={novoComentario} 
              onChange={(e) => setNovoComentario(e.target.value)} 
              rows={3} 
              className="w-full border border-gray-300 p-2.5 rounded-lg text-xs bg-white focus:outline-none"
              required
            ></textarea>
            <button 
              type="submit" 
              style={{ backgroundColor: corPrincipal }}
              className="text-white text-xs font-bold px-5 py-2.5 rounded-lg hover:brightness-110 cursor-pointer transition-all"
            >
              Enviar Avaliação
            </button>
          </form>

          <div className="space-y-4">
            {avaliacoes.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-4">Ainda não há avaliações para este produto. Seja o primeiro a avaliar!</p>
            ) : (
              avaliacoes.map((av, idx) => (
                <div key={idx} className="p-4 bg-white rounded-xl border border-gray-100 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="font-bold text-gray-900">{av.nome}</span>
                    <span className="text-gray-400">{av.data}</span>
                  </div>
                  <div className="text-yellow-500">{'★'.repeat(av.nota)}{'☆'.repeat(5 - av.nota)}</div>
                  <p className="text-gray-600 pt-1">{av.comentario}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* PERGUNTAS E RESPOSTAS */}
        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-xs space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-black text-gray-900 tracking-tight">Perguntas e respostas</h2>
            <button 
              onClick={() => setIsAdmin(!isAdmin)} 
              className="text-[10px] bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer"
            >
              {isAdmin ? 'Modo Admin Ativo (Clique para sair)' : 'Entrar como Admin (Simulação)'}
            </button>
          </div>

          <form onSubmit={enviarPergunta} className="flex gap-2 max-w-xl">
            <input 
              type="text" 
              placeholder="Faça uma pergunta sobre o produto..." 
              value={novaPergunta}
              onChange={(e) => setNovaPergunta(e.target.value)}
              className="flex-1 border border-gray-200 p-3 rounded-xl text-xs focus:outline-none"
            />
            <button 
              type="submit" 
              style={{ backgroundColor: corPrincipal }}
              className="text-white font-bold text-xs px-6 rounded-xl hover:brightness-110 cursor-pointer transition-all"
            >
              Perguntar
            </button>
          </form>

          <div className="space-y-4 pt-2">
            {perguntas.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-6">Nenhuma pergunta realizada ainda.</p>
            ) : (
              perguntas.map((p) => (
                <div key={p.id} className="p-4 bg-gray-50 rounded-xl border border-gray-100 text-xs space-y-2">
                  <p className="font-bold text-gray-800">👤 Pergunta: {p.pergunta}</p>
                  
                  {p.resposta ? (
                    <p className="p-3 rounded-lg border" style={{ color: corPrincipal, backgroundColor: `${corPrincipal}10`, borderColor: `${corPrincipal}30` }}>
                      <b>Resposta da Loja (ADM):</b> {p.resposta}
                    </p>
                  ) : (
                    <p className="text-gray-400 italic">Aguardando resposta do lojista...</p>
                  )}

                  {isAdmin && !p.resposta && (
                    <div className="pt-2 flex gap-2">
                      <input 
                        type="text" 
                        placeholder="Digite a resposta oficial do lojista..." 
                        id={`resp-${p.id}`}
                        className="flex-1 border border-emerald-300 p-2 rounded-lg text-xs bg-white focus:outline-none"
                      />
                      <button 
                        type="button"
                        onClick={() => {
                          const input = document.getElementById(`resp-${p.id}`) as HTMLInputElement;
                          if (input && input.value) responderPergunta(p.id, input.value);
                        }}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-lg cursor-pointer"
                      >
                        Responder como ADM
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* PRODUTOS RELACIONADOS */}
<div className="space-y-6">
  <h2 className="text-xl font-black text-gray-900 tracking-tight">Produtos relacionados</h2>
  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
    {produtosRelacionados.slice(0, 4).map((p) => (
      <Link 
        key={p.id} 
        href={`/produto/${p.id}`} 
        className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
      >
        <div>
          {/* ✨ IMAGEM QUADRADA E PREENCHIDA (Igual à Home) */}
          <div className="relative aspect-square w-full bg-gray-50 rounded-xl mb-4 overflow-hidden">
            {p.img_url ? (
              <img 
                src={p.img_url} 
                alt={p.title} 
                className="absolute inset-0 w-full h-full object-cover mix-blend-multiply group-hover:scale-105 transition-transform duration-500" 
              />
            ) : (
              <div className="flex items-center justify-center h-full">
                <span className="text-xs text-gray-400">Sem foto</span>
              </div>
            )}
          </div>
          <h3 className="text-xs font-bold text-gray-800 line-clamp-2">{p.title}</h3>
        </div>
        
        {/* ✨ PREÇO COM SUPORTE A DESCONTO E ETAGEM % OFF ✨ */}
        <div className="mt-4 pt-3 border-t border-gray-50">
          {p.preco_promocional && p.price && p.price > p.preco_promocional ? (
            <div className="space-y-0.5">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[11px] text-gray-400 line-through">
                  {formatarMoeda(p.price)}
                </span>
                <span className="bg-[#ccff00] text-black font-black text-[10px] px-1.5 py-0.5 rounded shadow-2xs">
                  {Math.round(((p.price - p.preco_promocional) / p.price) * 100)}% OFF
                </span>
              </div>
              <span className="text-sm font-black text-gray-900 block">
                {formatarMoeda(p.preco_promocional)}
              </span>
            </div>
          ) : (
            <span className="text-sm font-black text-gray-900 block">
              {p.price ? formatarMoeda(p.price) : 'Sob Consulta'}
            </span>
          )}
        </div>
      </Link>
    ))}
  </div>
</div>

      </main>
    </div>
  );
}