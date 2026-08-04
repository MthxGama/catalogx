import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { supabase } from "@/src/lib/supabase"; 

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Catálogo Online",
  description: "Nosso catálogo de produtos",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  
  // Busca as configurações da loja no Supabase (pega a primeira linha)
  // Certifique-se de que a tabela `store_settings` tem RLS desligado ou permite leitura pública!
  const { data: settings } = await supabase
    .from('store_settings')
    .select('cor_principal, cor_fundo')
    .limit(1)
    .single();

  // Define cores padrão caso haja erro no banco ou a tabela esteja vazia
  const corPrincipal = settings?.cor_principal || '#FFD700'; 
  const corFundo = settings?.cor_fundo || '#F9FAFB';

  return (
    <html lang="pt-BR">
      <head>
        {/* MÁGICA DO TAILWIND V4: 
            Isso sobrescreve o :root do globals.css na hora que a página carrega 
        */}
        <style>{`
          :root {
            --cor-principal-dinamica: ${corPrincipal};
            --cor-fundo-dinamica: ${corFundo};
          }
        `}</style>
      </head>
      
      {/* 
        A partir de agora, o Tailwind entende a classe bg-loja-fundo
        E qualquer lugar que você colocar bg-loja-primaria vai puxar a cor do banco!
      */}
      <body className={`${inter.className} bg-loja-fundo`}>
        {children}
      </body>
    </html>
  );
}