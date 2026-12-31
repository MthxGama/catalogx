'use client';

import { useState } from 'react';
import type { ProductVariations, VariationOption } from '@/src/types/database';
import { isVariationOptionObject } from '@/src/lib/format';

interface GrupoVariacao {
  nome: string;
  opcoes: VariationOption[];
}

interface GerenciadorVariacoesProps {
  variacoesIniciais?: ProductVariations | null;
  onChange: (variacoesJson: ProductVariations) => void;
}

export default function GerenciadorVariacoes({
  variacoesIniciais,
  onChange,
}: GerenciadorVariacoesProps) {
  const [grupos, setGrupos] = useState<GrupoVariacao[]>(() => {
    if (variacoesIniciais && typeof variacoesIniciais === 'object') {
      return Object.entries(variacoesIniciais).map(([chave, opcoes]) => ({
        nome: chave,
        opcoes: Array.isArray(opcoes) ? [...opcoes] : [],
      }));
    }
    return [];
  });

  const commit = (novosGrupos: GrupoVariacao[]) => {
    setGrupos(novosGrupos);
    const jsonFinal: ProductVariations = {};
    novosGrupos.forEach((grupo) => {
      const nomeLimpo = grupo.nome.trim();
      if (nomeLimpo !== '' && grupo.opcoes.length > 0) {
        jsonFinal[nomeLimpo] = grupo.opcoes;
      }
    });
    onChange(jsonFinal);
  };

  const adicionarGrupo = () => {
    setGrupos((prev) => [...prev, { nome: '', opcoes: [] }]);
  };

  const removerGrupo = (indexGrupo: number) => {
    commit(grupos.filter((_, idx) => idx !== indexGrupo));
  };

  const atualizarNomeGrupo = (indexGrupo: number, novoNome: string) => {
    commit(
      grupos.map((grupo, idx) =>
        idx === indexGrupo ? { ...grupo, nome: novoNome } : grupo
      )
    );
  };

  const adicionarOpcaoTexto = (indexGrupo: number) => {
    commit(
      grupos.map((grupo, idx) =>
        idx === indexGrupo
          ? { ...grupo, opcoes: [...grupo.opcoes, 'Nova Opção'] }
          : grupo
      )
    );
  };

  const adicionarOpcaoImagem = (indexGrupo: number) => {
    commit(
      grupos.map((grupo, idx) =>
        idx === indexGrupo
          ? {
              ...grupo,
              opcoes: [...grupo.opcoes, { nome: 'Nova Cor', img: '', esgotado: false }],
            }
          : grupo
      )
    );
  };

  const atualizarOpcao = (
    indexGrupo: number,
    indexOpcao: number,
    valor: VariationOption
  ) => {
    commit(
      grupos.map((grupo, gIdx) =>
        gIdx === indexGrupo
          ? {
              ...grupo,
              opcoes: grupo.opcoes.map((op, oIdx) =>
                oIdx === indexOpcao ? valor : op
              ),
            }
          : grupo
      )
    );
  };

  const removerOpcao = (indexGrupo: number, indexOpcao: number) => {
    commit(
      grupos.map((grupo, gIdx) =>
        gIdx === indexGrupo
          ? {
              ...grupo,
              opcoes: grupo.opcoes.filter((_, oIdx) => oIdx !== indexOpcao),
            }
          : grupo
      )
    );
  };

  return (
    <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm mt-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6">
        <div>
          <h2 className="text-sm font-bold text-gray-400 uppercase tracking-wider">
            Variações e Cores
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Crie opções para o cliente escolher antes da compra.
          </p>
        </div>
        <button
          type="button"
          onClick={adicionarGrupo}
          className="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-bold hover:bg-gray-800 transition-colors shadow-sm whitespace-nowrap cursor-pointer"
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

      <div className="space-y-6">
        {grupos.map((grupo, gIndex) => (
          <div key={gIndex} className="p-5 bg-[#F8F9FA] rounded-xl border border-gray-200">
            <div className="flex gap-3 items-center mb-5">
              <input
                type="text"
                value={grupo.nome}
                onChange={(e) => atualizarNomeGrupo(gIndex, e.target.value)}
                placeholder="Nome do grupo (Ex: Cor da Armação)"
                className="flex-1 p-2.5 border border-gray-300 rounded-lg font-bold text-gray-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none bg-white"
              />
              <button
                type="button"
                onClick={() => removerGrupo(gIndex)}
                className="text-gray-400 hover:text-red-500 p-2 transition-colors cursor-pointer"
                title="Excluir Grupo Inteiro"
                aria-label="Excluir grupo"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </button>
            </div>

            <div className="space-y-3 mb-5">
              {grupo.opcoes.map((opcao, oIndex) => {
                const isObjeto = isVariationOptionObject(opcao);

                return (
                  <div
                    key={oIndex}
                    className="flex gap-3 items-start bg-white p-4 border border-gray-200 rounded-lg shadow-sm"
                  >
                    {!isObjeto ? (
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
                          onChange={(e) =>
                            atualizarOpcao(gIndex, oIndex, { ...opcao, nome: e.target.value })
                          }
                          placeholder="Nome da Cor (Ex: Azul Marinho)"
                          className="w-full p-2.5 border border-gray-300 rounded-lg text-sm font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        />
                        <input
                          type="text"
                          value={opcao.img || ''}
                          onChange={(e) =>
                            atualizarOpcao(gIndex, oIndex, { ...opcao, img: e.target.value })
                          }
                          placeholder="URL da Imagem da cor (Opcional)"
                          className="w-full p-2.5 border border-gray-300 rounded-lg text-sm text-gray-600 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        />
                        <label className="flex items-center gap-2 text-sm text-gray-700 font-medium pt-1 cursor-pointer w-max">
                          <input
                            type="checkbox"
                            checked={Boolean(opcao.esgotado)}
                            onChange={(e) =>
                              atualizarOpcao(gIndex, oIndex, {
                                ...opcao,
                                esgotado: e.target.checked,
                              })
                            }
                            className="w-4 h-4 text-emerald-600 rounded border-gray-300 focus:ring-emerald-500"
                          />
                          Marcar variação como Esgotada
                        </label>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => removerOpcao(gIndex, oIndex)}
                      className="text-gray-300 hover:text-red-500 transition-colors p-1 cursor-pointer"
                      title="Remover Opção"
                      aria-label="Remover opção"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-3 border-t border-gray-200 pt-4">
              <button
                type="button"
                onClick={() => adicionarOpcaoTexto(gIndex)}
                className="text-sm bg-white border border-gray-200 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 font-semibold transition-colors shadow-sm cursor-pointer"
              >
                + Adicionar Texto (Botão)
              </button>
              <button
                type="button"
                onClick={() => adicionarOpcaoImagem(gIndex)}
                className="text-sm bg-emerald-50 border border-emerald-100 text-emerald-700 px-4 py-2 rounded-lg hover:bg-emerald-100 font-semibold transition-colors shadow-sm cursor-pointer"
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
