import Link from 'next/link';

const guias = [
  {
    titulo: '1. Configure a Aparência da Loja',
    descricao:
      'Defina o nome da loja, logotipo, cor principal, cor de fundo e até 3 banners de destaque para a página inicial.',
    href: '/admin/aparencia',
    cta: 'Ir para Aparência',
  },
  {
    titulo: '2. Configure o WhatsApp de Atendimento',
    descricao:
      'Cadastre o número do WhatsApp com DDD, mensagem padrão e horário de atendimento para receber orçamentos.',
    href: '/admin/atendimento',
    cta: 'Ir para Atendimento',
  },
  {
    titulo: '3. Cadastre ou Importe seus Produtos',
    descricao:
      'Adicione itens individualmente com fotos, ficha técnica e variações, ou importe em lote via planilha CSV.',
    href: '/admin/novo',
    cta: 'Cadastrar Produto',
  },
  {
    titulo: '4. Defina Regras B2B e Pagamentos',
    descricao:
      'Configure descontos percentuais, pedido mínimo e dados de Pix exibidos automaticamente na sacola de orçamento.',
    href: '/admin/regras-b2b',
    cta: 'Configurar Regras B2B',
  },
];

export default function UniXPage() {
  return (
    <div className="w-full max-w-5xl mx-auto px-6 md:px-10 pb-20 pt-8 space-y-8">
      <div>
        <div className="flex items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
            Uni X — Primeiros Passos
          </h1>
          <span className="bg-purple-50 border border-purple-200 text-purple-700 text-xs font-bold px-2.5 py-0.5 rounded-md">
            Guia
          </span>
        </div>
        <p className="text-sm text-gray-500 mt-1">
          Siga o passo a passo abaixo para deixar seu catálogo pronto para vender.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {guias.map((guia) => (
          <div
            key={guia.titulo}
            className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col justify-between gap-4"
          >
            <div className="space-y-2">
              <h2 className="text-base font-bold text-gray-900">
                {guia.titulo}
              </h2>
              <p className="text-sm text-gray-500 leading-relaxed">
                {guia.descricao}
              </p>
            </div>
            <div>
              <Link
                href={guia.href}
                className="inline-block bg-gray-900 hover:bg-gray-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-colors"
              >
                {guia.cta} →
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
