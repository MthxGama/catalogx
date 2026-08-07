'use client';

import { useState } from 'react';

interface GerenciadorVariacoesProps {
  variacoesIniciais?: any;
  onChange: (variacoesJson: any) => void;
}

export default function GerenciadorVariacoes({ variacoesIniciais, onChange }: GerenciadorVariacoesProps) {
  
  // 1. A CORREÇÃO ESTÁ AQUI: Inicializamos o estado apenas 1 VEZ, lendo as props iniciais.
  // Isso quebra o "loop infinito" de recarregar as caixas de texto a cada letra digitada.
  const [grupos, setGrupos] = useState<{ nome: string; opcoes: any[] }[]>(() => {
    if (variacoesIniciais && typeof variacoesIniciais === 'object') {
      return Object.keys(variacoesIniciais).map(chave => ({
        nome: chave,
        opcoes: variacoesIniciais[chave]
      }));
    }
    return [];
  });

  // O useEffect foi completamente removido!

  const notificarMudanca = (novosGrupos: any[]) => {
    const jsonFinal: any = {};
    novosGrupos.forEach(grupo => {
      if (grupo.nome.trim() !== '' && grupo.opcoes.length > 0) {
        jsonFinal[grupo.nome] = grupo.opcoes;
      }
    });
    onChange(jsonFinal);
  };

  const adicionarGrupo = () => {
    const novosGrupos = [...grupos, { nome: '', opcoes: [] }];
    setGrupos(novosGrupos);
  };

  const removerGrupo = (indexGrupo: number) => {
    const novosGrupos = [...grupos];
    novosGrupos.splice(indexGrupo, 1);
    setGrupos(novosGrupos);
    notificarMudanca(novosGrupos);
  };

  const atualizarNomeGrupo = (indexGrupo: number, novoNome: string) => {
    const novosGrupos = [...grupos];
    novosGrupos[indexGrupo].nome = novoNome;
    setGrupos(novosGrupos);
    notificarMudanca(novosGrupos);
  };

  const adicionarOpcaoTexto = (indexGrupo: number) => {
    const novosGrupos = [...grupos];
    novosGrupos[indexGrupo].opcoes.push("Nova Opção");
    setGrupos(novosGrupos);
    notificarMudanca(novosGrupos);
  };

  const adicionarOpcaoImagem = (indexGrupo: number) => {
    const novosGrupos = [...grupos];
    novosGrupos[indexGrupo].opcoes.push({ nome: "Nova Cor", img: "", esgotado: false });
    setGrupos(novosGrupos);
    notificarMudanca(novosGrupos);
  };

  const atualizarOpcao = (indexGrupo: number, indexOpcao: number, valor: any) => {
    const novosGrupos = [...grupos];
    novosGrupos[indexGrupo].opcoes[indexOpcao] = valor;
    setGrupos(novosGrupos);
    notificarMudanca(novosGrupos);
  };

  const removerOpcao = (indexGrupo: number, indexOpcao: number) => {
    const novosGrupos = [...grupos];
    novosGrupos[indexGrupo].opcoes.splice(indexOpcao, 1);
    setGrupos(novosGrupos);
    notificarMudanca(novosGrupos);
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm mt-6">
      
      {/* CABEÇALHO DO COMPONENTE */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6">
        <div>
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider">Variações e Cores</h2>
          <p className="text-sm text-gray-500 mt-1">Crie opções para o cliente escolher antes da compra.</p>
        </div>
        <button 
          type="button" 
          onClick={adicionarGrupo}
          className="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-800 transition-colors shadow-sm whitespace-nowrap"
        >
          + Criar Grupo (Ex: Tamanho)
        </button>
      </div>

      {grupos.length === 0 && (
        <div className="text-center py-10 bg-gray-50 border border-dashed border-gray-200 rounded-xl">
          <p className="text-gray-400 text-sm font-medium">
            Este produto não possui variações (Item único).
          </p>
        </div>
      )}

      {/* LISTA DE GRUPOS */}
      <div className="space-y-6">
        {grupos.map((grupo, gIndex) => (
          <div key={gIndex} className="p-5 bg-[#F8F9FA] rounded-xl border border-gray-200">
            
            {/* NOME DO GRUPO */}
            <div className="flex gap-3 items-center mb-5">
              <input
                type="text"
                value={grupo.nome}
                onChange={(e) => atualizarNomeGrupo(gIndex, e.target.value)}
                placeholder="Nome do grupo (Ex: Cor da Armação)"
                className="flex-1 p-2.5 border border-gray-300 rounded-lg font-bold text-gray-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
              <button 
                type="button" 
                onClick={() => removerGrupo(gIndex)} 
                className="text-gray-400 hover:text-red-500 p-2 transition-colors"
                title="Excluir Grupo Inteiro"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
            </div>

            {/* OPÇÕES DO GRUPO */}
            <div className="space-y-3 mb-5">
              {grupo.opcoes.map((opcao, oIndex) => {
                const isTexto = typeof opcao === 'string';

                return (
                  <div key={oIndex} className="flex gap-3 items-start bg-white p-4 border border-gray-200 rounded-lg shadow-sm">
                    
                    {isTexto ? (
                      <input
                        type="text"
                        value={opcao}
                        onChange={(e) => atualizarOpcao(gIndex, oIndex, e.target.value)}
                        placeholder="Ex: M, GG, 220V..."
                        className="flex-1 p-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                      />
                    ) : (
                      <div className="flex-1 space-y-3">
                        <input
                          type="text"
                          value={opcao.nome}
                          onChange={(e) => atualizarOpcao(gIndex, oIndex, { ...opcao, nome: e.target.value })}
                          placeholder="Nome da Cor (Ex: Azul Marinho)"
                          className="w-full p-2.5 border border-gray-300 rounded-lg text-sm font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        />
                        <input
                          type="text"
                          value={opcao.img}
                          onChange={(e) => atualizarOpcao(gIndex, oIndex, { ...opcao, img: e.target.value })}
                          placeholder="URL da Imagem da cor (Opcional)"
                          className="w-full p-2.5 border border-gray-300 rounded-lg text-sm text-gray-600 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        />
                        <label className="flex items-center gap-2 text-sm text-gray-700 font-medium pt-1 cursor-pointer w-max">
                          <input 
                            type="checkbox" 
                            checked={opcao.esgotado || false}
                            onChange={(e) => atualizarOpcao(gIndex, oIndex, { ...opcao, esgotado: e.target.checked })}
                            className="w-4 h-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500"
                          />
                          Marcar variação como Esgotada
                        </label>
                      </div>
                    )}
                    
                    <button 
                      type="button" 
                      onClick={() => removerOpcao(gIndex, oIndex)} 
                      className="text-gray-300 hover:text-red-500 transition-colors p-1"
                      title="Remover Opção"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* BOTÕES DE ADICIONAR NOVA OPÇÃO */}
            <div className="flex flex-wrap gap-3 border-t border-gray-200 pt-4">
              <button 
                type="button" 
                onClick={() => adicionarOpcaoTexto(gIndex)} 
                className="text-sm bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 font-semibold transition-colors shadow-sm"
              >
                + Adicionar Texto (Botão)
              </button>
              <button 
                type="button" 
                onClick={() => adicionarOpcaoImagem(gIndex)} 
                className="text-sm bg-emerald-50 border border-emerald-100 text-emerald-700 px-4 py-2 rounded-lg hover:bg-emerald-100 font-semibold transition-colors shadow-sm"
              >
                + Adicionar Cor/Imagem
              </button>
            </div>

          </div>
        ))}
      </div>
    </div>
  );
}