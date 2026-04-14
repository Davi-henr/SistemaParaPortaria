import Link from "next/link";

export default function DashboardInicial() {
  return (
    <div className="p-8 max-w-5xl mx-auto mt-10">
      <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200">
        <h1 className="text-3xl font-bold text-slate-800 mb-2">Bem-vindo à AgroPortaria 🍊</h1>
        <p className="text-slate-500 mb-8">Selecione uma opção no menu lateral ou clique nos atalhos abaixo para começar.</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link href="/colheita/chamada" className="bg-slate-50 p-6 rounded-xl border border-slate-200 hover:border-green-400 hover:bg-green-50 transition group">
            <div className="text-4xl mb-4 group-hover:scale-110 transition-transform origin-left">📝</div>
            <h2 className="text-xl font-bold text-slate-800">Fazer Chamada Diária</h2>
            <p className="text-slate-500 mt-2 text-sm">Acesse a lista de liberados e controle a entrada/saída da colheita.</p>
          </Link>

          <Link href="/escritorio/funcionarios" className="bg-slate-50 p-6 rounded-xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50 transition group">
            <div className="text-4xl mb-4 group-hover:scale-110 transition-transform origin-left">🏢</div>
            <h2 className="text-xl font-bold text-slate-800">Gestão de Colhedores</h2>
            <p className="text-slate-500 mt-2 text-sm">Área do escritório para cadastro e atualização da lista de funcionários ativos.</p>
          </Link>
        </div>
      </div>
    </div>
  );
}
