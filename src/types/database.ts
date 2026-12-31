export interface ProductAttribute {
  nome: string;
  valor: string;
}

export interface VariationImageOption {
  nome: string;
  img?: string;
  esgotado?: boolean;
}

export type VariationOption = string | VariationImageOption;

export type ProductVariations = Record<string, VariationOption[]>;

export interface Product {
  id: string;
  created_at?: string;
  title: string;
  sku?: string | null;
  procod?: string | null;
  categoria?: string | null;
  status?: 'ativo' | 'inativo' | string | null;
  is_active?: boolean | null;
  price?: number | null;
  preco_promocional?: number | null;
  estoque?: number | null;
  description?: string | null;
  img_url?: string | string[] | null;
  atributos?: ProductAttribute[] | null;
  variacoes?: ProductVariations | null;
  applications?: string | null;
  codvar?: string | null;
}

export interface Category {
  id: string;
  nome: string;
  created_at?: string;
}

export interface StoreSettings {
  id?: number | string;
  nome_loja?: string | null;
  logo_url?: string | null;
  cor_principal?: string | null;
  cor_fundo?: string | null;
  banners?: string[] | string | null;
  sobre_titulo?: string | null;
  sobre_texto?: string | null;
  sobre_imagem?: string | null;
}

export interface StoreContact {
  id?: number | string;
  whatsapp?: string | null;
  mensagem_padrao?: string | null;
  horario_atendimento?: string | null;
}

export interface StorePixels {
  id?: number | string;
  facebook_pixel?: string | null;
  google_analytics?: string | null;
  google_tag_manager?: string | null;
}

export interface StoreDomain {
  id?: number | string;
  dominio?: string | null;
  status?: string | null;
}

export interface StoreIntegration {
  id?: number | string;
  bling_token?: string | null;
  tiny_token?: string | null;
  webhook_url?: string | null;
}

export interface StoreTeamMember {
  id: string;
  nome: string;
  email: string;
  funcao: 'atendente' | 'gerente' | 'administrador' | string;
  status: string;
  created_at?: string;
}

export interface B2BRule {
  id: string;
  titulo: string;
  tipo_regra: 'desconto_percentual' | 'pedido_minimo' | string;
  valor: number;
  status: string;
  created_at?: string;
}

export interface PaymentSettings {
  id?: number | string;
  pix_tipo_chave?: string | null;
  pix_chave?: string | null;
  beneficiario_nome?: string | null;
  instrucoes?: string | null;
}

export interface PedidoItem {
  id?: string;
  procod?: string;
  title: string;
  price?: number | null;
  quantity?: number;
  quantidade?: number;
  img_url?: string | null;
  variacoes?: Record<string, string>;
}

export interface Pedido {
  id: string;
  created_at: string;
  valor_total: number;
  quantidade_itens: number;
  origem: string;
  status?: string | null;
  itens: PedidoItem[] | null;
}

export interface ProductReview {
  id: string;
  product_id: string;
  nome: string;
  nota: number;
  comentario: string;
  created_at: string;
}

export interface ProductQuestion {
  id: string;
  product_id: string;
  pergunta: string;
  resposta: string | null;
  created_at: string;
}

export interface StoreBundle {
  nomeLoja: string;
  logoUrl: string | null;
  corPrincipal: string;
  corFundo: string;
  banners: string[];
  sobreTitulo: string;
  sobreTexto: string;
  sobreImagem: string | null;
  whatsapp: string;
  mensagemPadrao: string;
  horarioAtendimento: string;
  categories: Category[];
  b2bRules: B2BRule[];
  paymentSettings: PaymentSettings | null;
  pixels: StorePixels | null;
}
