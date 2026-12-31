import Header from '@/src/components/Header';
import Footer from '@/src/components/Footer';

export default function LojaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-loja-fundo">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
