import "./globals.css";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AgroPortaria",
  description: "Controle de acesso logístico e agrícola",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className="antialiased bg-gray-100 text-gray-900 flex h-screen overflow-hidden">
        
        {/* Menu Lateral Escuro (Sidebar) */}
        <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-2xl z-10">
          <div className="p-6 text-xl font-bold border-b border-slate-800 flex items-center gap-3">
            <span className="text-3xl">🍊</span> 
            <span>Agro<span className="text-green-400">Portaria</span></span>
          </div>
          
          <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
            <Link href="/" className="block px-4 py-3 rounded-lg hover:bg-slate-800 transition text-slate-300 hover:text-white font-medium">
              🏠 Painel Inicial
            </Link>

            <div className="pt-6 pb-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
              Controle de Safra
            </div>
            <Link href="/colheita/chamada" className="block px-4 py-3 rounded-lg hover:bg-slate-800 transition text-slate-300 hover:text-white">
              📝 Fazer Chamada
            </Link>
            <Link href="#" className="block px-4 py-3 rounded-lg hover:bg-slate-800 transition text-slate-300 hover:text-white opacity-50 cursor-not-allowed" title="Em breve">
              📊 Histórico (Em breve)
            </Link>

            <div className="pt-6 pb-2 text-xs font-bold text-slate-500 uppercase tracking-wider">
              Administração
            </div>
            <Link href="/escritorio/funcionarios" className="block px-4 py-3 rounded-lg bg-slate-800 border-l-4 border-blue-500 text-white font-medium">
              🏢 Gestão de Colhedores
            </Link>
          </nav>
        </aside>

        {/* Área onde as telas abrem (Conteúdo Principal) */}
        <main className="flex-1 overflow-y-auto bg-slate-50">
          {children}
        </main>

      </body>
    </html>
  );
}