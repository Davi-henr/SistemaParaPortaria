import { createClient } from '@/lib/supabase/server'
import { 
  Users, 
  Truck, 
  ClipboardCheck, 
  ArrowUpRight, 
  ArrowDownLeft,
  CalendarDays,
  Activity
} from 'lucide-react'
import Link from 'next/link'

export default async function DashboardPage() {
  const supabase = await createClient()

  // Simplified stats for demo - in production these would be dynamic queries
  const { count: activeVisitors } = await supabase
    .from('visitors')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'dentro')

  const { count: activeProviders } = await supabase
    .from('service_providers')
    .select('*', { count: 'exact', head: true })
    .eq('status', 'dentro')

  // Get current date
  const today = new Date().toISOString().split('T')[0]

  return (
    <div className="space-y-8 pb-10">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Visitantes Ativos" 
          value={activeVisitors || 0} 
          icon={Users} 
          color="blue" 
          href="/visitantes"
          trend="+2 nas últimas 2h"
        />
        <StatCard 
          title="Prestadores Ativos" 
          value={activeProviders || 0} 
          icon={Truck} 
          color="amber" 
          href="/prestadores"
          trend="Equipes de manutenção"
        />
        <StatCard 
          title="Turmas em Campo" 
          value={0} // To be connected
          icon={ClipboardCheck} 
          color="green" 
          href="/colheita/turmas-acesso"
          trend="Iniciando colheita"
        />
        <StatCard 
          title="Acessos Hoje" 
          value={0} // To be connected
          icon={Activity} 
          color="green" 
          href="/entradas-saidas"
          trend="Movimentação normal"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Quick Actions & Recent */}
        <div className="lg:col-span-2 space-y-8">
          <section>
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-green-500" />
              Movimentações Recentes
            </h3>
            <div className="bg-[#111827] border border-[#1f2937] rounded-2xl overflow-hidden">
              <div className="p-8 text-center">
                 <div className="w-12 h-12 rounded-full bg-gray-800/50 flex items-center justify-center mx-auto mb-4">
                    <History className="w-6 h-6 text-gray-500" />
                 </div>
                 <p className="text-gray-400 font-medium">Nenhuma movimentação registrada hoje.</p>
                 <p className="text-xs text-gray-600 mt-1">As entradas e saídas aparecerão aqui em tempo real.</p>
              </div>
            </div>
          </section>

          <section>
             <h3 className="text-lg font-bold text-white mb-4">Ações Rápidas</h3>
             <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <QuickActionButton icon={UserPlus} label="Novo Visitante" href="/visitantes" color="blue" />
                <QuickActionButton icon={Truck} label="Novo Prestador" href="/prestadores" color="amber" />
                <QuickActionButton icon={ClipboardCheck} label="Fazer Chamada" href="/colheita/chamada" color="green" />
                <QuickActionButton icon={BarChart3} label="Relatórios" href="/relatorios" color="white" />
             </div>
          </section>
        </div>

        {/* Sidebar info */}
        <div className="space-y-8">
           <section className="bg-gradient-to-br from-green-600/20 to-transparent border border-green-600/20 rounded-2xl p-6">
              <div className="flex items-center gap-3 mb-4">
                 <div className="w-10 h-10 rounded-xl bg-green-600 flex items-center justify-center shadow-lg shadow-green-900/40">
                    <CalendarDays className="w-6 h-6 text-white" />
                 </div>
                 <div>
                    <h4 className="text-white font-bold">Hoje</h4>
                    <p className="text-xs text-green-500 font-medium">{new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }).format(new Date())}</p>
                 </div>
              </div>
              <p className="text-sm text-gray-300 leading-relaxed">
                Domingo não há chamada de colheita. Verifique se há prestadores extras autorizados para manutenção de silos.
              </p>
           </section>

           <section className="bg-[#111827] border border-[#1f2937] rounded-2xl p-6">
              <h4 className="text-white font-bold mb-4">Alertas de Segurança</h4>
              <div className="space-y-4">
                 <AlertItem 
                  title="Visitante excedeu tempo" 
                  desc="João da Silva, há 5h" 
                  type="warning" 
                 />
                 <AlertItem 
                  title="Portão Sul aberto" 
                  desc="Manual, há 12min" 
                  type="info" 
                 />
              </div>
           </section>
        </div>
      </div>
    </div>
  )
}

function StatCard({ title, value, icon: Icon, color, href, trend }: any) {
  const colors: any = {
    blue: "text-blue-500 bg-blue-500/10 border-blue-500/20",
    amber: "text-amber-500 bg-amber-500/10 border-amber-500/20",
    green: "text-green-500 bg-green-500/10 border-green-500/20",
    white: "text-white bg-white/10 border-white/20"
  }

  return (
    <Link 
      href={href}
      className="bg-[#111827] border border-[#1f2937] p-6 rounded-2xl hover:border-white/10 transition-all group relative overflow-hidden"
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110 ${colors[color]}`}>
        <Icon className="w-6 h-6" />
      </div>
      <p className="text-gray-500 text-sm font-medium mb-1">{title}</p>
      <div className="flex items-end gap-2">
        <h4 className="text-3xl font-bold text-white tracking-tight">{value}</h4>
        <div className="flex items-center text-[10px] font-bold text-green-500 mb-1.5 uppercase tracking-wider">
           {trend}
        </div>
      </div>
      <div className="absolute top-4 right-4 text-gray-800 opacity-20 group-hover:text-green-500 transition-colors">
         <ArrowUpRight className="w-8 h-8" />
      </div>
    </Link>
  )
}

function QuickActionButton({ icon: Icon, label, href, color }: any) {
  const colors: any = {
    blue: "bg-blue-600 shadow-blue-900/40 hover:bg-blue-500",
    amber: "bg-amber-600 shadow-amber-900/40 hover:bg-amber-500",
    green: "bg-green-600 shadow-green-900/40 hover:bg-green-500",
    white: "bg-gray-700 shadow-black/40 hover:bg-gray-600"
  }

  return (
    <Link 
      href={href}
      className="flex flex-col items-center gap-3 group"
    >
      <div className={`${colors[color]} w-full aspect-square rounded-2xl flex items-center justify-center shadow-lg transition-all duration-200 active:scale-95 group-hover:-translate-y-1`}>
        <Icon className="w-8 h-8 text-white" />
      </div>
      <span className="text-xs font-bold text-gray-400 group-hover:text-white transition-colors">{label}</span>
    </Link>
  )
}

function AlertItem({ title, desc, type }: any) {
  const icons: any = {
    warning: "bg-amber-500",
    info: "bg-blue-500",
    error: "bg-red-500"
  }

  return (
    <div className="flex gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer group">
      <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${icons[type]}`} />
      <div>
        <h5 className="text-sm font-bold text-gray-200 group-hover:text-white">{title}</h5>
        <p className="text-xs text-gray-500">{desc}</p>
      </div>
    </div>
  )
}

import { 
  BarChart3, 
  UserPlus, 
  History
} from 'lucide-react'
