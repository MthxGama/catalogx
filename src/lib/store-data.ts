import { cache } from 'react';
import { createServerSupabaseClient } from './supabase-server';
import { parseBanners, sanitizeHexColor } from './format';
import type {
  B2BRule,
  Category,
  PaymentSettings,
  StoreBundle,
  StoreContact,
  StorePixels,
  StoreSettings,
} from '@/src/types/database';

export const DEFAULT_STORE_BUNDLE: StoreBundle = {
  nomeLoja: 'Catálogo Online',
  logoUrl: null,
  corPrincipal: '#10B981',
  corFundo: '#F8F9FA',
  banners: [],
  sobreTitulo: 'Quem Somos',
  sobreTexto:
    'Estamos trabalhando para trazer a melhor experiência e os melhores produtos para você. Em breve, contaremos mais sobre a nossa história por aqui!',
  sobreImagem: null,
  whatsapp: '',
  mensagemPadrao: 'Olá, vim pelo catálogo e gostaria de atendimento.',
  horarioAtendimento: '',
  categories: [],
  b2bRules: [],
  paymentSettings: null,
  pixels: null,
};

export const getStoreBundle = cache(async (): Promise<StoreBundle> => {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return DEFAULT_STORE_BUNDLE;
  }

  try {
    const [
      settingsRes,
      contactRes,
      categoriesRes,
      b2bRes,
      paymentRes,
      pixelsRes,
    ] = await Promise.all([
      supabase.from('store_settings').select('*').limit(1).maybeSingle(),
      supabase.from('store_contact').select('*').limit(1).maybeSingle(),
      supabase.from('categories').select('id, nome').order('nome', { ascending: true }),
      supabase.from('b2b_rules').select('*').eq('status', 'ativo').order('created_at', { ascending: false }),
      supabase.from('payment_settings').select('*').limit(1).maybeSingle(),
      supabase.from('store_pixels').select('*').limit(1).maybeSingle(),
    ]);

    const settings = (settingsRes.data ?? null) as StoreSettings | null;
    const contact = (contactRes.data ?? null) as StoreContact | null;
    const categories = (categoriesRes.data ?? []) as Category[];
    const b2bRules = (b2bRes.data ?? []) as B2BRule[];
    const paymentSettings = (paymentRes.data ?? null) as PaymentSettings | null;
    const pixels = (pixelsRes.data ?? null) as StorePixels | null;

    return {
      nomeLoja: settings?.nome_loja?.trim() || DEFAULT_STORE_BUNDLE.nomeLoja,
      logoUrl: settings?.logo_url?.trim() || null,
      corPrincipal: sanitizeHexColor(settings?.cor_principal, DEFAULT_STORE_BUNDLE.corPrincipal),
      corFundo: sanitizeHexColor(settings?.cor_fundo, DEFAULT_STORE_BUNDLE.corFundo),
      banners: parseBanners(settings?.banners),
      sobreTitulo: settings?.sobre_titulo?.trim() || DEFAULT_STORE_BUNDLE.sobreTitulo,
      sobreTexto: settings?.sobre_texto?.trim() || DEFAULT_STORE_BUNDLE.sobreTexto,
      sobreImagem: settings?.sobre_imagem?.trim() || null,
      whatsapp: contact?.whatsapp?.trim() || '',
      mensagemPadrao:
        contact?.mensagem_padrao?.trim() || DEFAULT_STORE_BUNDLE.mensagemPadrao,
      horarioAtendimento: contact?.horario_atendimento?.trim() || '',
      categories,
      b2bRules,
      paymentSettings,
      pixels,
    };
  } catch (error) {
    console.error('Erro ao carregar configurações da loja:', error);
    return DEFAULT_STORE_BUNDLE;
  }
});
