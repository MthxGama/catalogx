'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';

export default function AdminQuemSomos() {
  // 1. Estados de carregamento e ID da configuração
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settingsId, setSettingsId] = useState<number | null>(null);

  // 2. Nossos Estados dos Inputs (que estavam dando erro)
  const [sobreTitulo, setSobreTitulo] = useState('');
  const [sobreTexto, setSobreTexto] = useState('');
  const [sobreImagem, setSobreImagem] = useState('');

  // 3. Busca os dados atuais do banco assim que a página carrega
  useEffect(() => {
    const fetchSettings = async () => {
      const { data, error } = await supabase
        .from('store_settings')
        .select('id, sobre_titulo, sobre_texto, sobre_imagem')
        .limit(1)
        .maybeSingle();

      if (data) {
        setSettingsId(data.id); // Guarda o ID para podermos atualizar depois
        if (data.sobre_titulo) setSobreTitulo(data.sobre_titulo);
        if (data.sobre_texto) setSobreTexto(data.sobre_texto);
        if (data.sobre_imagem) setSobreImagem(data.sobre_imagem);
      }
      setLoading(false);
    };

    fetchSettings();
  }, []);

  // 4. Função para Salvar no Banco de Dados
  const handleSave = async () => {
    if (!settingsId) {
      alert('Erro: Não foi possível encontrar as configurações da loja.');
      return;
    }

    setSaving(true);
    
    // Atualiza a tabela store_settings
    const { error } = await supabase
      .from('store_settings')
      .update({
        sobre_titulo: sobreTitulo,
        sobre_texto: sobreTexto,
        sobre_imagem: sobreImagem,
      })
      .eq('id', settingsId);

    setSaving(false);

    if (error) {
      console.error('Erro ao salvar:', error);
      alert('Ocorreu um erro ao salvar as informações. Tente novamente.');
    } else {
      alert('Página Institucional atualizada com sucesso!');
    }
  };

  // Tela de Loading enquanto busca os dados
  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-blue-600 border-solid"></div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-8 animate-fade-in">
      
      {/* CABEÇALHO */}
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">Página Quem Somos</h1>
        <p className="text-sm text-gray-500 mt-1">
          Apresente sua empresa, sua missão e passe credibilidade para seus clientes no catálogo.
        </p>
      </div>

      {/* FORMULÁRIO */}
      <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-200 shadow-sm space-y-6">
        
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1.5">
            Título da Página
          </label>
          <input 
            type="text" 
            placeholder="Ex: Nossa História, Quem Somos, Sobre a Empresa..." 
            value={sobreTitulo}
            onChange={(e) => setSobreTitulo(e.target.value)}
            className="w-full border border-gray-300 p-3 rounded-xl text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
          />
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1.5">
            Texto Institucional
          </label>
          <p className="text-[11px] text-gray-400 mb-2">Dica: Use a tecla Enter para separar os parágrafos do texto.</p>
          <textarea 
            rows={8}
            placeholder="Conte a história da sua loja, missão, visão e valores..." 
            value={sobreTexto}
            onChange={(e) => setSobreTexto(e.target.value)}
            className="w-full border border-gray-300 p-3 rounded-xl text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all leading-relaxed"
          ></textarea>
        </div>

        <div>
          <label className="block text-sm font-bold text-gray-700 mb-1.5">
            Link da Imagem (Opcional)
          </label>
          <input 
            type="text" 
            placeholder="URL da foto da sua equipe, vitrine ou fachada..." 
            value={sobreImagem}
            onChange={(e) => setSobreImagem(e.target.value)}
            className="w-full border border-gray-300 p-3 rounded-xl text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
          />
          
          {/* Preview da Imagem para ajudar o Lojista */}
          {sobreImagem && (
            <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
              <p className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">Pré-visualização</p>
              <img 
                src={sobreImagem} 
                alt="Preview" 
                className="h-32 rounded-lg object-cover shadow-sm"
                onError={(e) => e.currentTarget.src = 'https://via.placeholder.com/400x200?text=Imagem+Inv%C3%A1lida'}
              />
            </div>
          )}
        </div>
      </div>

      {/* BOTÃO SALVAR */}
      <div className="flex justify-end pt-4">
        <button 
          onClick={handleSave}
          disabled={saving}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-8 py-3.5 rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
        >
          {saving ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-white border-solid"></div>
              Salvando...
            </>
          ) : (
            'Salvar Alterações'
          )}
        </button>
      </div>

    </div>
  );
}