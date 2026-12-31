import type { Metadata } from 'next';
import { getStoreBundle } from '@/src/lib/store-data';
import { buildWhatsappUrl } from '@/src/lib/format';

export const metadata: Metadata = {
  title: 'Trocas e Devoluções',
};

export default async function TrocasEDevolucoes() {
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
            Política de Trocas, Devoluções e Garantia
          </h1>

          <div className="space-y-6 text-gray-700 leading-relaxed text-base">
            <p>
              A <strong>{bundle.nomeLoja}</strong> preza pela qualidade de seus produtos e pela transparência no atendimento aos seus clientes e parceiros comerciais.
            </p>

            <h2 className="text-xl font-bold text-gray-900 pt-4">
              Condições de Garantia
            </h2>
            <p>
              Os produtos contam com garantia contra defeitos de fabricação conforme o Código de Defesa do Consumidor e as especificações do fabricante. A garantia não cobre danos causados por mau uso, instalação inadequada, modificações não autorizadas ou desgaste natural.
            </p>

            <h2 className="text-xl font-bold text-gray-900 pt-4">
              Como Solicitar Troca ou Devolução
            </h2>
            <p>
              Entre em contato com nossa equipe através dos canais oficiais informando o número do pedido ou nota fiscal, código do produto e descrição do ocorrido para que possamos orientar os próximos passos.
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
                  Solicitar Atendimento
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
