'use client';

import { useState, useEffect, use } from 'react';
import { supabase } from '@/src/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Props {
  params: Promise<{ id: string }>;
}

export default function ProdutoDetalhePage({ params }: Props) {
  const resolvedParams = use(params);
  const productId = decodeURIComponent(resolvedParams.id);
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [produto, setProduto] = useState<any>(null);
  const [produtosRelacionados, setProdutosRelacionados] = useState<any[]>([]);
  const [corPrincipal, setCorPrincipal] = useState('#7C3AED'); // Cor padrão fallback (Roxo)
  
  // Estados interativos da PDP
  const [imagemAtiva, setImagemAtiva] = useState('');
  const [tamanhoSelecionado, setTamanhoSelecionado] = useState('');
  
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

      // 1. Busca Configurações da Loja (Cor Principal)
      const { data: settings } = await supabase
        .from('store_settings')
        .select('cor_principal')
        .limit(1)
        .single();

      if (settings && settings.cor_principal) {
        setCorPrincipal(settings.cor_principal);
      }

      // 2. Busca o produto principal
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

      // 3. Busca produtos relacionados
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

  const adicionarAoCarrinho = () => {
    alert(`Produto "${produto.title}" adicionado à sacola com sucesso!`);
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
    alert('Pergunta enviada com sucesso! Aguarde a resposta do lojista.');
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
        
        {/* SEÇÃO PRINCIPAL DO PRODUTO (BUY BOX E GALERIA) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Coluna Esquerda: Galeria */}
          <div className="lg:col-span-7 flex flex-col md:flex-row gap-4 bg-white p-6 rounded-2xl border border-gray-100 shadow-xs">
            <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-y-auto max-h-[500px] no-scrollbar">
              {[produto.img_url, produto.img_url, produto.img_url].map((img, idx) => (
                <button 
                  key={idx}
                  onClick={() => setImagemAtiva(img)}
                  style={{
                    borderColor: imagemAtiva === img ? corPrincipal : '#E5E7EB'
                  }}
                  className={`w-16 h-16 rounded-xl border-2 overflow-hidden bg-gray-50 shrink-0 transition-all cursor-pointer ${
                    imagemAtiva === img ? 'shadow-sm' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img || 'https://via.placeholder.com/150'} alt="Thumb" className="w-full h-full object-contain" />
                </button>
              ))}
            </div>

            <div className="flex-1 bg-gray-50 rounded-2xl p-6 flex items-center justify-center relative min-h-[450px] md:min-h-[520px]">
              <button className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-500 hover:text-red-500 shadow-xs cursor-pointer">
                ❤️
              </button>
              <img 
                src={imagemAtiva || produto.img_url || 'https://via.placeholder.com/400'} 
                alt={produto.title} 
                className="max-h-[450px] w-auto object-contain mix-blend-multiply" 
              />
            </div>
          </div>

          {/* Coluna Direita: Buy Box */}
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

              {/* Seletor de Tamanhos */}
              <div className="space-y-2 pt-2 border-t border-gray-100">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-gray-700">Tamanho:</span>
                  <button onClick={() => alert('Tabela de medidas padrão.')} style={{ color: corPrincipal }} className="font-bold hover:underline cursor-pointer">Tabela de medidas</button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {['P', 'M', 'G', 'GG'].map((tamanho) => (
                    <button
                      key={tamanho}
                      onClick={() => setTamanhoSelecionado(tamanho)}
                      style={{
                        backgroundColor: tamanhoSelecionado === tamanho ? `${corPrincipal}15` : 'transparent',
                        borderColor: tamanhoSelecionado === tamanho ? corPrincipal : '#E5E7EB',
                        color: tamanhoSelecionado === tamanho ? corPrincipal : '#374151'
                      }}
                      className="w-11 h-11 rounded-xl border text-xs font-black transition-all cursor-pointer shadow-2xs"
                    >
                      {tamanho}
                    </button>
                  ))}
                </div>
              </div>

              {/* Precificação */}
              <div className="space-y-1 pt-2 border-t border-gray-100">
                {produto.preco_promocional && (
                  <span className="text-xs text-gray-400 line-through block">
                    {formatarMoeda(produto.price)}
                  </span>
                )}
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl md:text-3xl font-black text-gray-900">
                    {formatarMoeda(produto.preco_promocional || produto.price)}
                  </span>
                  <span className="text-xs font-bold text-emerald-600">à vista</span>
                </div>
              </div>

              {/* CTAs (Botões dinâmicos com a cor principal) */}
              <div className="space-y-3 pt-2">
                <button 
                  onClick={adicionarAoCarrinho}
                  style={{ backgroundColor: corPrincipal }}
                  className="w-full text-white font-black text-sm py-4 rounded-xl transition-all hover:brightness-110 shadow-md uppercase tracking-wider cursor-pointer"
                >
                  Comprar Agora
                </button>
                <button 
                  onClick={adicionarAoCarrinho}
                  style={{ color: corPrincipal, borderColor: corPrincipal }}
                  className="w-full bg-white hover:bg-gray-50 border-2 font-black text-sm py-3.5 rounded-xl transition-all cursor-pointer shadow-2xs"
                >
                  Adicionar ao Carrinho
                </button>
              </div>

            </div>
          </div>

        </div>

        {/* DESCRIÇÃO E FICHA TÉCNICA */}
        <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-xs space-y-8">
          <div>
            <h2 className="text-xl font-black text-gray-900 tracking-tight mb-4">Descrição do produto</h2>
            <p className="text-sm text-gray-600 leading-relaxed">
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

          {/* Formulário de Avaliação */}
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

          {/* Lista de Avaliações */}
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
                  <div className="h-48 bg-gray-50 rounded-xl mb-4 flex items-center justify-center overflow-hidden p-4">
                    <img src={p.img_url || 'https://via.placeholder.com/150'} alt={p.title} className="max-h-full max-w-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform" />
                  </div>
                  <h3 className="text-xs font-bold text-gray-800 line-clamp-2">{p.title}</h3>
                </div>
                <div className="mt-4 pt-3 border-t border-gray-50">
                  <span className="text-sm font-black text-gray-900 block">{formatarMoeda(p.price || 0)}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

      </main>
    </div>
  );
}