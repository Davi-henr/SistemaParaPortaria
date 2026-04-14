'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { 
  BarChart3, 
  Users, 
  Truck, 
  ClipboardCheck, 
  FileText, 
  Download, 
  Filter,
  Calendar,
  PieChart as PieIcon,
  Search,
  ArrowUpRight,
  TrendingUp,
  Clock,
  Car
} from 'lucide-react'
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import { cn } from '@/lib/utils'

export default function RelatoriosPage() {
  const [loading, setLoading] = useState(true)
  const [activeSegment, setActiveSegment] = useState<'colheita' | 'acesso' | 'geral'>('colheita')
  
  // Data states
  const [workersToday, setWorkersToday] = useState<any[]>([])
  const [visitorsActive, setVisitorsActive] = useState<any[]>([])
  const [providersActive, setProvidersActive] = useState<any[]>([])
  const [stats, setStats] = useState({ totalPresente: 0, totalFaltas: 0, totalJustificado: 0 })

  const supabase = createClient()

  const fetchData = async () => {
    setLoading(true)
    const today = new Date().toISOString().split('T')[0]

    const [
      workersRes,
      visitorsRes,
      providersRes,
      attendanceRes
    ] = await Promise.all([
      supabase.from('harvest_workers').select('*, harvest_teams(nome_turma)'),
      supabase.from('visitors').select('*').eq('status', 'dentro'),
      supabase.from('service_providers').select('*').eq('status', 'dentro'),
      supabase.from('roll_call_entries').select('*, daily_roll_calls(data_chamada)').filter('daily_roll_calls.data_chamada', 'eq', today)
    ])

    setWorkersToday(workersRes.data || [])
    setVisitorsActive(visitorsRes.data || [])
    setProvidersActive(providersRes.data || [])
    
    // Process attendance stats
    const counts = { presente: 0, falta: 0, falta_justificada: 0 }
    attendanceRes.data?.forEach(entry => {
      counts[entry.status as keyof typeof counts]++
    })
    setStats({ totalPresente: counts.presente, totalFaltas: counts.falta, totalJustificado: counts.falta_justificada })
    
    setLoading(false)
  }

  useEffect(() => {
    fetchData()
  }, [])

  const generatePDF = () => {
    const doc = new jsPDF()
    const now = new Date().toLocaleString('pt-BR')

    doc.setFontSize(20)
    doc.text('Relatório Geral de Portaria', 14, 22)
    doc.setFontSize(10)
    doc.text(`Gerado em: ${now}`, 14, 30)

    // Colheita Table
    doc.setFontSize(14)
    doc.text('Resumo de Presença - Colheita', 14, 45)
    autoTable(doc, {
      startY: 50,
      head: [['Colhedor', 'Turma', 'Cargo', 'Status']],
      body: workersToday.map(w => [w.nome_completo, w.harvest_teams?.nome_turma, w.cargo, w.ativo ? 'ATIVO' : 'INATIVO']),
      theme: 'grid',
      headStyles: { fillStyle: '#16a34a' }
    })

    // Visitors Table
    doc.setFontSize(14)
    doc.text('Visitantes Atuais', 14, (doc as any).lastAutoTable.finalY + 15)
    autoTable(doc, {
      startY: (doc as any).lastAutoTable.finalY + 20,
      head: [['Nome', 'Motivo', 'Destino', 'Placa', 'Entrada']],
      body: visitorsActive.map(v => [v.nome, v.motivo, v.destino, v.veiculo_placa || 'N/A', new Date(v.entrada_em).toLocaleTimeString()]),
      theme: 'grid',
      headStyles: { fillStyle: '#1d4ed8' }
    })

    doc.save(`relatorio-portaria-${new Date().toISOString().split('T')[0]}.pdf`)
  }

  const chartData = [
    { name: 'Presentes', value: stats.totalPresente, color: '#16a34a' },
    { name: 'Faltas', value: stats.totalFaltas, color: '#ef4444' },
    { name: 'Justificado', value: stats.totalJustificado, color: '#f59e0b' },
  ]

  return (
    <div className="space-y-8 animate-fade-in pb-20 lg:pb-0 uppercase">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-3xl font-black text-white tracking-tighter flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-green-500/20 flex items-center justify-center">
               <TrendingUp className="w-7 h-7 text-green-500" />
            </div>
            Central de Relatórios
          </h2>
          <p className="text-gray-500 text-sm normal-case font-medium mt-1">Dados analíticos e consolidados da portaria e colheita.</p>
        </div>

        <div className="flex gap-3">
           <button onClick={fetchData} className="p-4 bg-[#111827] border border-[#1f2937] rounded-2xl text-gray-400 hover:text-white transition-all">
              <Calendar className="w-5 h-5" />
           </button>
           <button 
             onClick={generatePDF}
             className="flex items-center gap-3 bg-white text-black font-black px-6 py-4 rounded-2xl hover:bg-gray-200 transition-all shadow-xl active:scale-95"
           >
              <Download className="w-5 h-5" />
              <span>Exportar PDF</span>
           </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1.5 bg-[#111827] rounded-2xl w-fit border border-[#1f2937]">
         <TabButton active={activeSegment === 'colheita'} onClick={() => setActiveSegment('colheita')} label="Colheita" icon={ClipboardCheck} />
         <TabButton active={activeSegment === 'acesso'} onClick={() => setActiveSegment('acesso')} label="Acessos" icon={Truck} />
         <TabButton active={activeSegment === 'geral'} onClick={() => setActiveSegment('geral')} label="Geral" icon={BarChart3} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         {/* Main Column */}
         <div className="lg:col-span-2 space-y-8">
            
            {activeSegment === 'colheita' && (
              <section className="space-y-6 animate-slide-in">
                 {/* Stats Cards */}
                 <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <SummaryCard title="Total Colhedores" value={workersToday.length} trend="+5 esse mês" color="white" />
                    <SummaryCard title="Presença Hoje" value={stats.totalPresente} trend="85% participação" color="green" />
                    <SummaryCard title="Faltas Hoje" value={stats.totalFaltas} trend="Crítico" color="red" />
                 </div>

                 {/* Charts Row */}
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-[#111827] border border-[#1f2937] rounded-3xl p-8 flex flex-col items-center">
                       <h4 className="text-xs font-black text-gray-500 tracking-widest uppercase mb-8 w-full text-center">Distribuição de Presença</h4>
                       <div className="h-64 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                             <PieChart>
                                <Pie 
                                  data={chartData} 
                                  innerRadius={60} 
                                  outerRadius={80} 
                                  paddingAngle={8} 
                                  dataKey="value"
                                  animationDuration={1500}
                                >
                                   {chartData.map((entry, index) => (
                                      <Cell key={`cell-${index}`} fill={entry.color} stroke="none" />
                                   ))}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: '#0a0f1e', border: 'none', borderRadius: '12px', fontSize: '10px', color: '#fff' }} />
                             </PieChart>
                          </ResponsiveContainer>
                       </div>
                       <div className="flex gap-6 mt-4">
                          {chartData.map(item => (
                             <div key={item.name} className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
                                <span className="text-[10px] font-bold text-gray-500">{item.name}</span>
                             </div>
                          ))}
                       </div>
                    </div>

                    <div className="bg-[#111827] border border-[#1f2937] rounded-3xl p-8">
                       <h4 className="text-xs font-black text-gray-500 tracking-widest uppercase mb-8">Movimentação por Turma</h4>
                       <div className="h-64 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                             <BarChart data={[{name: 'Norte', p: 12, f: 2}, {name: 'Sul', p: 15, f: 0}, {name: 'Leste', p: 10, f: 5}]}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1f2937" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#6b7280', fontWeight: 'bold' }} />
                                <Tooltip cursor={{ fill: 'rgba(255,255,255,0.03)' }} contentStyle={{ backgroundColor: '#0a0f1e', border: 'none', borderRadius: '12px' }} />
                                <Bar dataKey="p" fill="#16a34a" radius={[6,6,0,0]} barSize={20} />
                                <Bar dataKey="f" fill="#ef4444" radius={[6,6,0,0]} barSize={20} />
                             </BarChart>
                          </ResponsiveContainer>
                       </div>
                    </div>
                 </div>

                 {/* Detailed Table */}
                 <div className="bg-[#111827] border border-[#1f2937] rounded-3xl overflow-hidden">
                    <div className="p-6 border-b border-[#1f2937] flex items-center justify-between">
                       <h4 className="text-sm font-black text-white">Listagem Detalhada por Turmeiro</h4>
                       <button className="text-green-500 hover:text-green-400 transition-colors uppercase text-[10px] font-bold tracking-widest flex items-center gap-2">
                          Ver tudo <ArrowUpRight className="w-3 h-3" />
                       </button>
                    </div>
                    <div className="overflow-x-auto">
                       <table className="w-full text-left">
                          <thead>
                             <tr className="bg-white/[0.02]">
                                <th className="px-6 py-4 text-[10px] font-bold text-gray-500 tracking-widest">Colhedor</th>
                                <th className="px-6 py-4 text-[10px] font-bold text-gray-500 tracking-widest">Turma</th>
                                <th className="px-6 py-4 text-[10px] font-bold text-gray-500 tracking-widest">Cargo</th>
                                <th className="px-6 py-4 text-[10px] font-bold text-gray-500 tracking-widest text-right">Status CTL</th>
                             </tr>
                          </thead>
                          <tbody className="divide-y divide-[#1f2937]">
                             {workersToday.slice(0, 10).map((w, i) => (
                               <tr key={i} className="hover:bg-white/[0.01] transition-colors">
                                  <td className="px-6 py-4 font-bold text-white text-sm">{w.nome_completo}</td>
                                  <td className="px-6 py-4 text-xs text-gray-400 font-medium">{w.harvest_teams?.nome_turma}</td>
                                  <td className="px-6 py-4"><span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/10 text-blue-500 border border-blue-500/20">{w.cargo}</span></td>
                                  <td className="px-6 py-4 text-right">
                                     <div className={cn("ml-auto w-2 h-2 rounded-full", w.ativo ? "bg-green-500" : "bg-red-500")} />
                                  </td>
                               </tr>
                             ))}
                          </tbody>
                       </table>
                    </div>
                 </div>
              </section>
            )}

            {activeSegment === 'acesso' && (
              <section className="space-y-6 animate-slide-in">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-[#111827] border border-[#1f2937] rounded-3xl p-8">
                       <div className="flex items-center gap-3 mb-6">
                          <Users className="w-6 h-6 text-blue-500" />
                          <h4 className="text-sm font-black text-white">Visitantes na Fazenda Agora</h4>
                       </div>
                       <div className="space-y-4">
                          {visitorsActive.length > 0 ? visitorsActive.map(v => (
                            <div key={v.id} className="flex items-center justify-between p-4 bg-white/[0.03] border border-white/5 rounded-2xl">
                               <div>
                                  <p className="font-bold text-white text-sm truncate max-w-[150px]">{v.nome}</p>
                                  <div className="flex items-center gap-2 mt-1">
                                     <Car className="w-3 h-3 text-gray-600" />
                                     <span className="text-[10px] text-gray-500 font-bold tracking-widest">{v.veiculo_placa || 'SEM VEÍCULO'}</span>
                                  </div>
                               </div>
                               <div className="text-right">
                                  <p className="text-[10px] text-blue-500 font-bold mb-1 flex items-center justify-end gap-1">
                                     <Clock className="w-3 h-3" /> {new Date(v.entrada_em).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </p>
                                  <p className="text-[10px] font-bold text-gray-600 uppercase">ENTRADA</p>
                               </div>
                            </div>
                          )) : (
                            <p className="text-center text-xs text-gray-600 py-10 normal-case">Nenhum visitante ativo.</p>
                          )}
                       </div>
                    </div>

                    <div className="bg-[#111827] border border-[#1f2937] rounded-3xl p-8">
                       <div className="flex items-center gap-3 mb-6">
                          <Truck className="w-6 h-6 text-amber-500" />
                          <h4 className="text-sm font-black text-white">Prestadores Autorizados</h4>
                       </div>
                       <div className="space-y-4">
                          {providersActive.length > 0 ? providersActive.map(p => (
                            <div key={p.id} className="flex items-center justify-between p-4 bg-white/[0.03] border border-white/5 rounded-2xl">
                               <div>
                                  <p className="font-bold text-white text-sm truncate max-w-[150px]">{p.empresa}</p>
                                  <p className="text-[10px] text-gray-600 font-bold mt-1">{p.servico}</p>
                               </div>
                               <div className="text-right">
                                  <p className="text-[10px] text-amber-500 font-bold mb-1 flex items-center justify-end gap-1">
                                     <Clock className="w-3 h-3" /> {new Date(p.entrada_em).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </p>
                                  <p className="text-[10px] font-bold text-gray-600 uppercase">EM SERVIÇO</p>
                               </div>
                            </div>
                          )) : (
                            <p className="text-center text-xs text-gray-600 py-10 normal-case">Nenhuma equipe de serviço.</p>
                          )}
                       </div>
                    </div>
                 </div>
              </section>
            )}
         </div>

         {/* Right Sidebar Info */}
         <div className="space-y-8">
            <div className="bg-gradient-to-br from-[#111827] to-[#0a0f1e] border border-[#1f2937] rounded-3xl p-8 sticky top-10 shadow-2xl">
               <div className="flex items-center gap-3 mb-8">
                  <PieIcon className="w-6 h-6 text-green-500" />
                  <h4 className="text-sm font-black text-white">Metas de Colheita</h4>
               </div>
               
               <div className="space-y-6">
                  <ProgressSection label="Turma Norte" percent={75} color="bg-green-500" />
                  <ProgressSection label="Turma Sul" percent={40} color="bg-amber-500" />
                  <ProgressSection label="Equipe Apoio" percent={92} color="bg-blue-500" />
               </div>

               <div className="mt-12 pt-8 border-t border-[#1f2937]">
                  <h4 className="text-[10px] font-black text-gray-600 tracking-widest uppercase mb-4">Exportação Avançada</h4>
                  <div className="space-y-3">
                     <button className="w-full text-left p-4 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 transition-all text-xs font-bold text-gray-400 hover:text-white flex items-center justify-between group">
                        RELATÓRIO SEMANAL CTL <FileText className="w-4 h-4 text-gray-700 group-hover:text-green-500" />
                     </button>
                     <button className="w-full text-left p-4 rounded-xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 transition-all text-xs font-bold text-gray-400 hover:text-white flex items-center justify-between group">
                        MAPA DE ACESSOS MÊS <FileText className="w-4 h-4 text-gray-700 group-hover:text-blue-500" />
                     </button>
                  </div>
               </div>
            </div>
         </div>
      </div>
    </div>
  )
}

function TabButton({ active, onClick, label, icon: Icon }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "flex items-center gap-3 px-6 py-3 rounded-xl text-xs font-black tracking-widest transition-all",
        active 
          ? "bg-white text-black shadow-lg" 
          : "text-gray-500 hover:text-gray-300 hover:bg-white/5"
      )}
    >
      <Icon className="w-4 h-4" />
      {label}
    </button>
  )
}

function SummaryCard({ title, value, trend, color }: any) {
  const colors: any = {
    white: "text-white",
    green: "text-green-500",
    red: "text-red-500"
  }
  return (
    <div className="bg-[#111827] border border-[#1f2937] p-8 rounded-3xl relative overflow-hidden group">
       <p className="text-[10px] font-black text-gray-500 tracking-widest uppercase mb-2">{title}</p>
       <div className="flex items-baseline gap-2">
          <h4 className={cn("text-4xl font-black tracking-tighter", colors[color])}>{value}</h4>
          <span className="text-[10px] font-bold text-gray-600 uppercase tracking-widest">{trend}</span>
       </div>
       <div className="absolute top-4 right-4 text-green-500/10 group-hover:text-green-500/20 transition-all">
          <TrendingUp className="w-12 h-12" />
       </div>
    </div>
  )
}

function ProgressSection({ label, percent, color }: any) {
  return (
    <div className="space-y-2">
       <div className="flex justify-between items-end">
          <span className="text-xs font-black text-gray-400">{label}</span>
          <span className="text-[10px] font-bold text-white">{percent}%</span>
       </div>
       <div className="h-2 w-full bg-[#1f2937] rounded-full overflow-hidden">
          <div className={cn("h-full rounded-full transition-all duration-1000", color)} style={{ width: `${percent}%` }} />
       </div>
    </div>
  )
}
