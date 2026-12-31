import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { getStoreBundle } from '@/src/lib/store-data';
import { sanitizeHexColor } from '@/src/lib/format';
import { StoreProvider } from '@/src/components/StoreProvider';
import { ToastProvider } from '@/src/components/ToastProvider';
import { StorePixelsScripts } from '@/src/components/StorePixels';

const inter = Inter({ subsets: ['latin'] });

export async function generateMetadata(): Promise<Metadata> {
  const bundle = await getStoreBundle();
  return {
    title: {
      default: bundle.nomeLoja,
      template: `%s | ${bundle.nomeLoja}`,
    },
    description: `Confira os produtos e solicite seu orçamento em ${bundle.nomeLoja}.`,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const bundle = await getStoreBundle();
  const corPrincipal = sanitizeHexColor(bundle.corPrincipal, '#10B981');
  const corFundo = sanitizeHexColor(bundle.corFundo, '#F8F9FA');

  return (
    <html lang="pt-BR">
      <head>
        <style>{`:root {
  --cor-principal-dinamica: ${corPrincipal};
  --cor-fundo-dinamica: ${corFundo};
}`}</style>
      </head>
      <body className={`${inter.className} bg-loja-fundo antialiased`}>
        <StoreProvider initialData={bundle}>
          <ToastProvider>
            {children}
          </ToastProvider>
        </StoreProvider>
        <StorePixelsScripts pixels={bundle.pixels} />
      </body>
    </html>
  );
}
