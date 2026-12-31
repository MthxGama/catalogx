import type { Metadata } from 'next';
import { getStoreBundle } from '@/src/lib/store-data';

export const metadata: Metadata = {
  title: 'Política de Privacidade',
};

export default async function PoliticaDePrivacidade() {
  const bundle = await getStoreBundle();

  return (
    <div className="py-12 lg:py-16">
      <div className="w-full max-w-[1000px] mx-auto px-4 lg:px-[5%]">
        <div className="bg-white p-8 md:p-14 rounded-2xl shadow-xs border border-gray-200">
          <h1
            className="text-2xl md:text-4xl font-black uppercase text-gray-900 mb-8 border-b-4 pb-4"
            style={{ borderColor: bundle.corPrincipal }}
          >
            Política de Privacidade
          </h1>

          <div className="space-y-6 text-gray-700 leading-relaxed text-base">
            <p>
              A <strong>{bundle.nomeLoja}</strong> respeita a privacidade dos visitantes de seu catálogo e está comprometida com a proteção dos dados pessoais, em conformidade com a Lei Geral de Proteção de Dados (Lei nº 13.709/2018 – LGPD).
            </p>

            <h2 className="text-xl font-bold text-gray-900 pt-4">
              Coleta de Informações
            </h2>
            <p>
              Quando você solicita um orçamento ou entra em contato pelos nossos canais oficiais, podemos coletar informações fornecidas voluntariamente como nome, empresa, telefone, e-mail e itens de interesse.
            </p>

            <h2 className="text-xl font-bold text-gray-900 pt-4">
              Finalidade do Uso
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>Responder solicitações, dúvidas e cotações comerciais;</li>
              <li>Processar pedidos e acompanhar entregas;</li>
              <li>Melhorar a experiência de navegação em nosso catálogo.</li>
            </ul>

            <h2 className="text-xl font-bold text-gray-900 pt-4">
              Compartilhamento e Segurança
            </h2>
            <p>
              Não comercializamos dados pessoais com terceiros. Adotamos medidas técnicas e administrativas adequadas para proteger as informações contra acesso não autorizado ou tratamento indevido.
            </p>

            <h2 className="text-xl font-bold text-gray-900 pt-4">
              Direitos do Titular
            </h2>
            <p>
              Nos termos da LGPD, você pode solicitar a confirmação, acesso, correção ou exclusão de seus dados pessoais a qualquer momento através de nossos canais de atendimento.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
