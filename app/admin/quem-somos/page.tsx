'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';
import { uploadStoreImage } from '@/src/lib/storage';
import { useToast } from '@/src/components/ToastProvider';

export default function AdminQuemSomosPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [settingsId, setSettingsId] = useState<number | string | null>(null);

  const [sobreTitulo, setSobreTitulo] = useState('');
  const [sobreTexto, setSobreTexto] = useState('');
  const [sobreImagem, setSobreImagem] = useState('');

  useEffect(() => {
    const fetchSettings = async () => {
      const { data } = await supabase
        .from('store_settings')
        .select('id, sobre_titulo, sobre_texto, sobre_imagem')
        .limit(1)
        .maybeSingle();

      if (data) {
        setSettingsId(data.id ?? null);
        if (data.sobre_titulo) setSobreTitulo(data.sobre_titulo);
        if (data.sobre_texto) setSobreTexto(data.sobre_texto);
        if (data.sobre_imagem) setSobreImagem(data.sobre_imagem);
      }
      setLoading(false);
    };

    fetchSettings();
  }, []);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    const result = await uploadStoreImage(file);
    if (result.url) {
      setSobreImagem(result.url);
      toast.success('Imagem enviada!');
    } else if (result.error) {
      toast.error(result.error);
    }
    setUploadingImage(false);
  };

  const handleSave = async () => {
    setSaving(true);

    const payload = {
      sobre_titulo: sobreTitulo.trim(),
      sobre_texto: sobreTexto.trim(),
      sobre_imagem: sobreImagem.trim() || null,
    };

    let error;
    if (settingsId !== null) {
      const res = await supabase
        .from('store_settings')
        .update(payload)
        .eq('id', settingsId);
      error = res.error;
    } else {
      const res = await supabase
        .from('store_settings')
        .insert([payload])
        .select('id')
        .maybeSingle();
      error = res.error;
      if (res.data?.id !== undefined) {
        setSettingsId(res.data.id);
      }
    }

    setSaving(false);

    if (error) {
      console.error('Erro ao salvar:', error);
      toast.error('Ocorreu um erro ao salvar as informações.');
    } else {
      toast.success('Página Institucional atualizada com sucesso!');
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-blue-600 border-solid" />
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 max-w-4xl mx-auto space-y-8 animate-fade-in">
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">
          Página Quem Somos
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Apresente sua empresa, sua missão e passe credibilidade para seus clientes no catálogo.
        </p>
      </div>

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
          <p className="text-[11px] text-gray-400 mb-2">
            Dica: Use a tecla Enter para separar os parágrafos do texto.
          </p>
          <textarea
            rows={8}
            placeholder="Conte a história da sua loja, missão, visão e valores..."
            value={sobreTexto}
            onChange={(e) => setSobreTexto(e.target.value)}
            className="w-full border border-gray-300 p-3 rounded-xl text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all leading-relaxed"
          />
        </div>

        <div className="space-y-3">
          <label className="block text-sm font-bold text-gray-700">
            Imagem Institucional (Opcional)
          </label>
          <label className="cursor-pointer bg-gray-50 hover:bg-gray-100 border border-dashed border-gray-300 rounded-xl p-4 text-center transition-all flex flex-col items-center justify-center">
            <span className="text-xs font-bold text-gray-700">
              {uploadingImage
                ? 'Enviando imagem...'
                : 'Clique para enviar uma foto da equipe, vitrine ou fachada'}
            </span>
            <span className="text-[10px] text-gray-400 mt-0.5">
              PNG, JPG ou WebP (máx. 5 MB)
            </span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
              onChange={handleImageUpload}
              disabled={uploadingImage}
              className="hidden"
            />
          </label>

          <input
            type="url"
            placeholder="Ou cole a URL direta da imagem..."
            value={sobreImagem}
            onChange={(e) => setSobreImagem(e.target.value)}
            className="w-full border border-gray-300 p-3 rounded-xl text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all"
          />

          {sobreImagem && (
            <div className="mt-2 p-4 bg-gray-50 rounded-xl border border-gray-200 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">
                  Pré-visualização
                </p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={sobreImagem}
                  alt="Preview institucional"
                  className="h-32 rounded-lg object-cover shadow-sm"
                />
              </div>
              <button
                type="button"
                onClick={() => setSobreImagem('')}
                className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
              >
                Remover
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <button
          type="button"
          onClick={handleSave}
          disabled={saving || uploadingImage}
          className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-8 py-3.5 rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
        >
          {saving ? (
            <>
              <span className="animate-spin rounded-full h-4 w-4 border-t-2 border-white border-solid" />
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
