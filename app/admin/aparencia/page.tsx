'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/src/lib/supabase';
import { uploadStoreImage } from '@/src/lib/storage';

export default function ConfiguracoesLoja() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState<number | null>(null);

  // Estados dos campos de configuração
  const [nomeLoja, setNomeLoja] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [corPrincipal, setCorPrincipal] = useState('#FFD700');
  const [corFundo, setCorFundo] = useState('#F9FAFB');
  
  // Estado para os até 3 banners do carrossel
  const [banner1, setBanner1] = useState('');
  const [banner2, setBanner2] = useState('');
  const [banner3, setBanner3] = useState('');

  // Busca as configurações atuais ao carregar a página
  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      const { data, error } = await supabase
        .from('store_settings')
        .select('*')
        .limit(1)
        .single();

      if (!error && data) {
        setNomeLoja(data.nome_loja || '');
        setLogoUrl(data.logo_url || '');
        setCorPrincipal(data.cor_principal || '#FFD700');
        setCorFundo(data.cor_fundo || '#F9FAFB');
        
        if (data.banners && Array.isArray(data.banners)) {
          setBanner1(data.banners[0] || '');
          setBanner2(data.banners[1] || '');
          setBanner3(data.banners[2] || '');
        }
      }
      setLoading(false);
    };

    fetchSettings();
  }, []);

  // Handler para Upload de Logo
  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setUploadingLogo(true);
    const url = await uploadStoreImage(e.target.files[0]);
    if (url) setLogoUrl(url);
    setUploadingLogo(false);
  };

  // Handler para Upload de Banners (1, 2 ou 3)
  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>, bannerIndex: number) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setUploadingBanner(bannerIndex);
    const url = await uploadStoreImage(e.target.files[0]);
    if (url) {
      if (bannerIndex === 1) setBanner1(url);
      if (bannerIndex === 2) setBanner2(url);
      if (bannerIndex === 3) setBanner3(url);
    }
    setUploadingBanner(null);
  };

  // Salva as configurações atualizadas no Supabase
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    const listaBanners = [banner1, banner2, banner3].filter((b) => b.trim() !== '');

    const { error } = await supabase
      .from('store_settings')
      .update({
        nome_loja: nomeLoja,
        logo_url: logoUrl,
        cor_principal: corPrincipal,
        cor_fundo: corFundo,
        banners: listaBanners,
      })
      .eq('id', 1);

    setSaving(false);

    if (error) {
      console.error(error);
      alert('Erro ao salvar as configurações.');
    } else {
      alert('Configurações salvas com sucesso! Recarregue a página da loja para ver as mudanças.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-emerald-500 border-solid"></div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-5xl mx-auto px-6 md:px-10 pb-20 pt-8">
      
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Aparência da Loja</h1>
        <p className="text-sm text-gray-500">Personalize a identidade visual, cores e banners do seu catálogo</p>
      </div>

      <form onSubmit={handleSave} className="bg-white p-6 md:p-8 rounded-2xl border border-gray-100 shadow-sm space-y-6 max-w-3xl mx-auto">
        
        {/* SEÇÃO 1: IDENTIDADE VISUAL */}
        <div>
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 border-b border-gray-100 pb-3">
            Identidade Visual
          </h2>
          
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Nome da Loja</label>
              <input 
                type="text" 
                value={nomeLoja} 
                onChange={(e) => setNomeLoja(e.target.value)}
                placeholder="Ex: Minha Super Loja"
                className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none transition-all text-sm"
              />
            </div>

            {/* UPLOAD DO LOGOTIPO */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Logotipo da Loja</label>
              
              <div className="flex items-center gap-4">
                <label className="flex-1 cursor-pointer bg-gray-50 hover:bg-gray-100 border border-dashed border-gray-300 rounded-xl p-4 text-center transition-all flex flex-col items-center justify-center">
                  <span className="text-xs font-bold text-gray-700">
                    {uploadingLogo ? 'Enviando logo...' : 'Clique para enviar imagem do logotipo'}
                  </span>
                  <span className="text-[10px] text-gray-400 mt-0.5">PNG, JPG ou WebP</span>
                  <input type="file" accept="image/*" onChange={handleLogoUpload} disabled={uploadingLogo} className="hidden" />
                </label>

                {logoUrl && (
                  <div className="relative w-20 h-20 rounded-xl border border-gray-200 overflow-hidden bg-gray-50 flex items-center justify-center p-2 shrink-0">
                    <img src={logoUrl} alt="Preview Logo" className="max-h-full max-w-full object-contain" />
                    <button 
                      type="button" 
                      onClick={() => setLogoUrl('')} 
                      className="absolute top-1 right-1 bg-red-600 text-white rounded-full w-4 h-4 text-[10px] flex items-center justify-center hover:bg-red-700 shadow"
                    >
                      ✕
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Cor Principal (Destaques)</label>
                <div className="flex items-center gap-3">
                  <input 
                    type="color" 
                    value={corPrincipal} 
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
                <label className="block text-sm font-semibold text-gray-700 mb-1">Cor de Fundo da Loja</label>
                <div className="flex items-center gap-3">
                  <input 
                    type="color" 
                    value={corFundo} 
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

        {/* SEÇÃO 2: UPLOAD DOS BANNERS DO CARROSSEL */}
        <div className="pt-4">
          <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-3">
            <h2 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
              Banners do Carrossel (Até 3 Banners)
            </h2>
            
            {/* ÍCONE (I) COM DICA DE TAMANHO */}
            <div className="relative group flex items-center cursor-pointer">
              <span className="w-5 h-5 rounded-full bg-gray-100 border border-gray-200 text-gray-500 flex items-center justify-center text-xs font-bold hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200 transition-colors">
                i
              </span>
              <div className="absolute right-0 bottom-full mb-2 hidden group-hover:block w-72 p-3 bg-gray-900 text-white text-xs rounded-xl shadow-xl z-30 leading-relaxed">
                <p className="font-bold mb-1 text-emerald-400">Recomendações:</p>
                <ul className="space-y-1 text-gray-300 list-disc pl-4">
                  <li><b>Tamanho ideal:</b> 1400 x 450 px (Proporção 16:5).</li>
                  <li><b>Formatos:</b> JPG, PNG ou WebP enviados direto do seu dispositivo.</li>
                </ul>
                <div className="absolute right-2 top-full w-2 h-2 bg-gray-900 rotate-45"></div>
              </div>
            </div>
          </div>
          
          <div className="space-y-4">
            
            {/* Banner 1 */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Banner 1 (Principal)</label>
              <div className="flex items-center gap-4">
                <label className="flex-1 cursor-pointer bg-gray-50 hover:bg-gray-100 border border-dashed border-gray-300 rounded-xl p-3 text-center transition-all flex flex-col items-center justify-center">
                  <span className="text-xs font-bold text-gray-700">
                    {uploadingBanner === 1 ? 'Enviando...' : 'Selecionar Banner 1'}
                  </span>
                  <input type="file" accept="image/*" onChange={(e) => handleBannerUpload(e, 1)} disabled={uploadingBanner === 1} className="hidden" />
                </label>
                {banner1 && (
                  <div className="relative w-28 h-14 rounded-xl border border-gray-200 overflow-hidden bg-gray-50 flex items-center justify-center shrink-0">
                    <img src={banner1} alt="Banner 1" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => setBanner1('')} className="absolute top-0.5 right-0.5 bg-red-600 text-white rounded-full w-4 h-4 text-[10px] flex items-center justify-center">✕</button>
                  </div>
                )}
              </div>
            </div>

            {/* Banner 2 */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Banner 2 (Opcional)</label>
              <div className="flex items-center gap-4">
                <label className="flex-1 cursor-pointer bg-gray-50 hover:bg-gray-100 border border-dashed border-gray-300 rounded-xl p-3 text-center transition-all flex flex-col items-center justify-center">
                  <span className="text-xs font-bold text-gray-700">
                    {uploadingBanner === 2 ? 'Enviando...' : 'Selecionar Banner 2'}
                  </span>
                  <input type="file" accept="image/*" onChange={(e) => handleBannerUpload(e, 2)} disabled={uploadingBanner === 2} className="hidden" />
                </label>
                {banner2 && (
                  <div className="relative w-28 h-14 rounded-xl border border-gray-200 overflow-hidden bg-gray-50 flex items-center justify-center shrink-0">
                    <img src={banner2} alt="Banner 2" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => setBanner2('')} className="absolute top-0.5 right-0.5 bg-red-600 text-white rounded-full w-4 h-4 text-[10px] flex items-center justify-center">✕</button>
                  </div>
                )}
              </div>
            </div>

            {/* Banner 3 */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Banner 3 (Opcional)</label>
              <div className="flex items-center gap-4">
                <label className="flex-1 cursor-pointer bg-gray-50 hover:bg-gray-100 border border-dashed border-gray-300 rounded-xl p-3 text-center transition-all flex flex-col items-center justify-center">
                  <span className="text-xs font-bold text-gray-700">
                    {uploadingBanner === 3 ? 'Enviando...' : 'Selecionar Banner 3'}
                  </span>
                  <input type="file" accept="image/*" onChange={(e) => handleBannerUpload(e, 3)} disabled={uploadingBanner === 3} className="hidden" />
                </label>
                {banner3 && (
                  <div className="relative w-28 h-14 rounded-xl border border-gray-200 overflow-hidden bg-gray-50 flex items-center justify-center shrink-0">
                    <img src={banner3} alt="Banner 3" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => setBanner3('')} className="absolute top-0.5 right-0.5 bg-red-600 text-white rounded-full w-4 h-4 text-[10px] flex items-center justify-center">✕</button>
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>

        <div className="pt-4 border-t border-gray-100">
          <button 
            type="submit" 
            disabled={saving}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm py-3.5 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center shadow-sm uppercase tracking-wide cursor-pointer"
          >
            {saving ? 'Salvando...' : 'Salvar Alterações'}
          </button>
        </div>

      </form>
    </div>
  );
}