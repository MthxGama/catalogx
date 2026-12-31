import type { Metadata } from 'next';
import { getStoreBundle } from '@/src/lib/store-data';
import { buildWhatsappUrl } from '@/src/lib/format';

export const metadata: Metadata = {
  title: 'Política de Entrega',
};

export default async function PoliticaDeEntrega() {
  const bundle = await getStoreBundle();
  const wppHref = buildWhatsappUrl(bundle.whatsapp, bundle.mensagemPadrao);

  return (
    <div className="py-12 lg:py-16">
      <div className="w-full max-w-[1000px] mx-auto px-4 lg:px-[5%]">
        <div className="bg-white p-8 md:p-14 rounded-2xl shadow-xs border border-gray-200">
          <h1
            className="text-2xl md:text-4xl font-black uppercase text-gray-900 mb-8 border-b-4 pb-4"
            style={{ borderColor: bundle.corPrincipal }}
          >
            Política de Entrega
          </h1>

          <div className="space-y-6 text-gray-700 leading-relaxed text-base">
            <p>
              A <strong>{bundle.nomeLoja}</strong> realiza o atendimento e fechamento de pedidos diretamente por meio de nossos canais comerciais oficiais.
            </p>

            <div
              className="bg-gray-50 p-6 rounded-xl border-l-4"
              style={{ borderColor: bundle.corPrincipal }}
            >
              <p className="text-gray-900 font-semibold">
                Os prazos de expedição, frete e modalidades de entrega são informados e confirmados junto à sua cotação antes da finalização do pedido.
              </p>
            </div>

            <h2 className="text-xl font-bold text-gray-900 pt-4">
              Modalidades e Prazos
            </h2>
            <p>
              Trabalhamos com envio por transportadoras parceiras, Correios ou retirada local (quando disponível), variando conforme a região de destino, peso/volume do pedido e disponibilidade em estoque.
            </p>

            <h2 className="text-xl font-bold text-gray-900 pt-4">
              Acompanhamento
            </h2>
            <p>
              Assim que o pedido for faturado e despachado, nossa equipe encaminhará os dados de rastreamento ou previsão de entrega pelo canal de atendimento.
            </p>

            {wppHref && (
              <div className="pt-4">
                <a
                  href={wppHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ backgroundColor: bundle.corPrincipal }}
                  className="inline-block text-white text-xs font-bold uppercase px-6 py-3 rounded-xl hover:brightness-110 transition-all"
                >
                  Consultar Frete pelo WhatsApp
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
