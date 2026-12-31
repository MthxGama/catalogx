import type { Metadata } from 'next';
import Link from 'next/link';
import { getStoreBundle } from '@/src/lib/store-data';
import { buildWhatsappUrl } from '@/src/lib/format';

export const metadata: Metadata = {
  title: 'Dúvidas Frequentes',
};

export default async function DuvidasFrequentes() {
  const bundle = await getStoreBundle();
  const wppHref = buildWhatsappUrl(bundle.whatsapp, bundle.mensagemPadrao);

  const faqs = [
    {
      pergunta: `Como faço um pedido na ${bundle.nomeLoja}?`,
      resposta:
        'Navegue pelo catálogo, escolha os produtos e variações desejadas e clique em "Pedir Agora" ou adicione vários itens à sua lista de orçamento para enviar diretamente para nosso WhatsApp.',
    },
    {
      pergunta: 'Os produtos possuem garantia?',
      resposta:
        'Sim. Todos os produtos comercializados possuem garantia contra defeitos de fabricação, conforme o Código de Defesa do Consumidor e as condições do fabricante.',
    },
    {
      pergunta: 'Como confirmar disponibilidade em estoque e prazo de entrega?',
      resposta:
        'Após enviar sua lista de orçamento, nossa equipe comercial verifica imediatamente o estoque, confirma valores atualizados e informa o prazo de envio para a sua região.',
    },
    {
      pergunta: 'Quais são as formas de pagamento aceitas?',
      resposta:
        'Trabalhamos com pagamento via Pix, transferência, boleto ou cartão conforme as condições acordadas no atendimento comercial.',
    },
    {
      pergunta: 'Vocês atendem pedidos no atacado ou B2B?',
      resposta:
        'Sim. Entre em contato pelo nosso WhatsApp informando os códigos dos produtos e as quantidades desejadas para receber uma cotação personalizada.',
    },
  ];

  return (
    <div className="py-12 lg:py-16">
      <div className="w-full max-w-[1000px] mx-auto px-4 lg:px-[5%]">
        <div className="bg-white p-8 md:p-14 rounded-2xl shadow-xs border border-gray-200">
          <h1
            className="text-2xl md:text-4xl font-black uppercase text-gray-900 mb-8 border-b-4 pb-4"
            style={{ borderColor: bundle.corPrincipal }}
          >
            Dúvidas Frequentes (FAQ)
          </h1>

          <div className="space-y-8 text-gray-700 leading-relaxed">
            {faqs.map((item) => (
              <div key={item.pergunta}>
                <h2 className="text-lg font-bold text-gray-900 mb-2">
                  {item.pergunta}
                </h2>
                <p className="text-base text-gray-600">{item.resposta}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 pt-6 border-t border-gray-100 flex flex-wrap gap-3">
            {wppHref && (
              <a
                href={wppHref}
                target="_blank"
                rel="noopener noreferrer"
                style={{ backgroundColor: bundle.corPrincipal }}
                className="text-white text-xs font-bold uppercase px-6 py-3 rounded-xl hover:brightness-110 transition-all"
              >
                Falar no WhatsApp
              </a>
            )}
            <Link
              href="/catalogo"
              className="bg-gray-100 text-gray-800 text-xs font-bold uppercase px-6 py-3 rounded-xl hover:bg-gray-200 transition-all"
            >
              Voltar ao Catálogo
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
