'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';
import { uploadStoreImage } from '@/src/lib/storage';
import { isValidHexColor, parseBanners } from '@/src/lib/format';
import { useToast } from '@/src/components/ToastProvider';

export default function AparenciaLojaPage() {
  const toast = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settingsId, setSettingsId] = useState<number | string | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState<number | null>(null);

  const [nomeLoja, setNomeLoja] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [corPrincipal, setCorPrincipal] = useState('#10B981');
  const [corFundo, setCorFundo] = useState('#F8F9FA');

  const [banner1, setBanner1] = useState('');
  const [banner2, setBanner2] = useState('');
  const [banner3, setBanner3] = useState('');

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('store_settings')
        .select('*')
        .limit(1)
        .maybeSingle();

      if (!error && data) {
        setSettingsId(data.id ?? null);
        setNomeLoja(data.nome_loja || '');
        setLogoUrl(data.logo_url || '');
        setCorPrincipal(data.cor_principal || '#10B981');
        setCorFundo(data.cor_fundo || '#F8F9FA');

        const parsedBanners = parseBanners(data.banners);
        setBanner1(parsedBanners[0] || '');
        setBanner2(parsedBanners[1] || '');
        setBanner3(parsedBanners[2] || '');
      }
      setLoading(false);
    };

    fetchSettings();
  }, []);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    const result = await uploadStoreImage(file);
    if (result.url) {
      setLogoUrl(result.url);
      toast.success('Logotipo enviado!');
    } else if (result.error) {
      toast.error(result.error);
    }
    setUploadingLogo(false);
  };

  const handleBannerUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    bannerIndex: number
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBanner(bannerIndex);
    const result = await uploadStoreImage(file);
    if (result.url) {
      if (bannerIndex === 1) setBanner1(result.url);
      if (bannerIndex === 2) setBanner2(result.url);
      if (bannerIndex === 3) setBanner3(result.url);
      toast.success(`Banner ${bannerIndex} enviado!`);
    } else if (result.error) {
      toast.error(result.error);
    }
    setUploadingBanner(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isValidHexColor(corPrincipal) || !isValidHexColor(corFundo)) {
      toast.error('Informe cores em formato hexadecimal válido (ex: #10B981).');
      return;
    }

    setSaving(true);

    const listaBanners = [banner1, banner2, banner3].filter(
      (b) => b.trim() !== ''
    );
    const payload = {
      nome_loja: nomeLoja.trim(),
      logo_url: logoUrl.trim() || null,
      cor_principal: corPrincipal.trim(),
      cor_fundo: corFundo.trim(),
      banners: listaBanners,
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
      console.error(error);
      toast.error('Erro ao salvar as configurações de aparência.');
    } else {
      toast.success('Configurações de aparência salvas com sucesso!');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-emerald-500 border-solid" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-6 md:px-10 pb-20 pt-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
          Aparência da Loja
        </h1>
        <p className="text-sm text-gray-500">
          Personalize a identidade visual, cores e banners do seu catálogo
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6 max-w-3xl mx-auto"
      >
        <div>
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-100 pb-3">
            Identidade Visual
          </h2>

          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Nome da Loja
              </label>
              <input
                type="text"
                value={nomeLoja}
                onChange={(e) => setNomeLoja(e.target.value)}
                placeholder="Ex: Minha Super Loja"
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all text-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Logotipo da Loja
              </label>

              <div className="flex items-center gap-4">
                <label className="flex-1 cursor-pointer bg-gray-50 hover:bg-gray-100 border border-dashed border-gray-300 rounded-xl p-4 text-center transition-all flex flex-col items-center justify-center">
                  <span className="text-xs font-bold text-gray-700">
                    {uploadingLogo
                      ? 'Enviando logo...'
                      : 'Clique para enviar imagem do logotipo'}
                  </span>
                  <span className="text-[10px] text-gray-400 mt-0.5">
                    PNG, JPG ou WebP (máx. 5 MB)
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                    onChange={handleLogoUpload}
                    disabled={uploadingLogo}
                    className="hidden"
                  />
                </label>

                {logoUrl && (
                  <div className="relative w-20 h-20 rounded-xl border border-gray-200 overflow-hidden bg-gray-50 flex items-center justify-center p-2 shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={logoUrl}
                      alt="Preview Logo"
                      className="max-h-full max-w-full object-contain"
                    />
                    <button
                      type="button"
                      onClick={() => setLogoUrl('')}
                      aria-label="Remover logotipo"
                      className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-4 h-4 text-[10px] flex items-center justify-center hover:bg-red-700 shadow cursor-pointer"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Cor Principal (Destaques)
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={isValidHexColor(corPrincipal) ? corPrincipal : '#10B981'}
                    onChange={(e) => setCorPrincipal(e.target.value)}
                    className="h-10 w-14 p-1 border border-gray-200 rounded-lg cursor-pointer"
                  />
                  <input
                    type="text"
                    value={corPrincipal}
                    onChange={(e) => setCorPrincipal(e.target.value)}
                    className="flex-1 border border-gray-200 p-2.5 rounded-xl font-mono text-sm uppercase focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  Cor de Fundo da Loja
                </label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={isValidHexColor(corFundo) ? corFundo : '#F8F9FA'}
                    onChange={(e) => setCorFundo(e.target.value)}
                    className="h-10 w-14 p-1 border border-gray-200 rounded-lg cursor-pointer"
                  />
                  <input
                    type="text"
                    value={corFundo}
                    onChange={(e) => setCorFundo(e.target.value)}
                    className="flex-1 border border-gray-200 p-2.5 rounded-xl font-mono text-sm uppercase focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-4">
          <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-3">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Banners do Carrossel (Até 3 Banners)
            </h2>

            <div className="relative group flex items-center cursor-pointer">
              <span className="w-5 h-5 rounded-full bg-gray-100 border border-gray-200 text-gray-500 flex items-center justify-center text-xs font-bold hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200 transition-colors">
                i
              </span>
              <div className="absolute right-0 bottom-full mb-2 hidden group-hover:block w-72 p-3 bg-gray-900 text-white text-xs rounded-xl shadow-xl z-30 leading-relaxed">
                <p className="font-bold mb-1 text-emerald-400">Recomendações:</p>
                <ul className="space-y-1 text-gray-300 list-disc pl-4">
                  <li>
                    <b>Tamanho ideal:</b> 1400 x 450 px (Proporção 16:5).
                  </li>
                  <li>
                    <b>Formatos:</b> JPG, PNG ou WebP (máx. 5 MB).
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {[
              { idx: 1, label: 'Banner 1 (Principal)', value: banner1, set: setBanner1 },
              { idx: 2, label: 'Banner 2 (Opcional)', value: banner2, set: setBanner2 },
              { idx: 3, label: 'Banner 3 (Opcional)', value: banner3, set: setBanner3 },
            ].map((b) => (
              <div key={b.idx}>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  {b.label}
                </label>
                <div className="flex items-center gap-4">
                  <label className="flex-1 cursor-pointer bg-gray-50 hover:bg-gray-100 border border-dashed border-gray-300 rounded-xl p-3 text-center transition-all flex flex-col items-center justify-center">
                    <span className="text-xs font-bold text-gray-700">
                      {uploadingBanner === b.idx
                        ? 'Enviando...'
                        : `Selecionar Banner ${b.idx}`}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                      onChange={(e) => handleBannerUpload(e, b.idx)}
                      disabled={uploadingBanner === b.idx}
                      className="hidden"
                    />
                  </label>
                  {b.value && (
                    <div className="relative w-28 h-14 rounded-xl border border-gray-200 overflow-hidden bg-gray-50 flex items-center justify-center shrink-0">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={b.value}
                        alt={b.label}
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => b.set('')}
                        aria-label={`Remover Banner ${b.idx}`}
                        className="absolute top-0.5 right-0.5 bg-red-600 text-white rounded-full w-4 h-4 text-[10px] flex items-center justify-center cursor-pointer"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100">
          <button
            type="submit"
            disabled={saving || uploadingLogo || uploadingBanner !== null}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3.5 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center shadow-sm uppercase tracking-wide cursor-pointer"
          >
            {saving ? 'Salvando...' : 'Salvar Alterações'}
          </button>
        </div>
      </form>
    </div>
  );
}
