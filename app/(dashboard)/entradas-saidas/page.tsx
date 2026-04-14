'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { 
  Truck, 
  Search, 
  Filter, 
  ArrowUpRight, 
  ArrowDownLeft,
  Calendar,
  Clock,
  User,
  Building2,
  ChevronRight
} from 'lucide-react'
import { cn } from '@/lib/utils'

export default function EntradasSaidasPage() {
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'todos' | 'visitante' | 'prestador'>('todos')
  
  const supabase = createClient()

  const fetchLogs = async () => {
    setLoading(true)
    // Fetch visitors and providers logs
    const [visitors, providers] = await Promise.all([
      supabase.from('visitors').select('*').order('entrada_em', { ascending: false }).limit(20),
      supabase.from('service_providers').select('*').order('entrada_em', { ascending: false }).limit(20)
    ])

    const combined = [
      ...(visitors.data || []).map(v => ({ ...v, type: 'visitante', name: v.nome, entity: v.visto_por || 'VISITA' })),
      ...(providers.data || []).map(p => ({ ...p, type: 'prestador', name: p.nome_prestador, entity: p.empresa }))
    ].sort((a, b) => new Date(b.entrada_em).getTime() - new Date(a.entrada_em).getTime())

    setLogs(combined)
    setLoading(false)
  }

  useEffect(() => {
    fetchLogs()
  }, [])

  const filteredLogs = filter === 'todos' ? logs : logs.filter(l => l.type === filter)

  return (
    <div className="space-y-8 animate-fade-in pb-20 lg:pb-0 uppercase">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
            <Truck className="w-6 h-6 text-green-500" />
            Movimentação de Portaria
          </h2>
          <p className="text-gray-400 text-sm normal-case">Registro centralizado de todas as entradas e saídas da fazenda.</p>
        </div>
        
        <div className="flex bg-[#111827] border border-[#1f2937] rounded-xl p-1 gap-1">
           <FilterTab active={filter === 'todos'} onClick={() => setFilter('todos')} label="TODOS" />
           <FilterTab active={filter === 'visitante'} onClick={() => setFilter('visitante')} label="VISITANTES" />
           <FilterTab active={filter === 'prestador'} onClick={() => setFilter('prestador')} label="SERVIÇOS" />
        </div>
      </div>

      <div className="bg-[#111827] border border-[#1f2937] rounded-3xl overflow-hidden shadow-2xl">
         <div className="overflow-x-auto">
            <table className="w-full text-left">
               <thead>
                  <tr className="border-b border-[#1f2937] bg-white/[0.02]">
                     <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Tipo / Nome</th>
                     <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Entidade / Empresa</th>
                     <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Horário</th>
                     <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Status</th>
                     <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest text-right">Ação</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-[#1f2937]">
                  {loading ? (
                    [1,2,3,4,5].map(i => <tr key={i} className="animate-pulse h-20 bg-white/[0.01]" />)
                  ) : filteredLogs.map(log => (
                    <tr key={log.id} className="hover:bg-white/[0.01] transition-colors group">
                       <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                             <div className={cn(
                               "w-8 h-8 rounded-lg flex items-center justify-center",
                               log.type === 'visitante' ? "bg-blue-500/10 text-blue-500" : "bg-amber-500/10 text-amber-500"
                             )}>
                                {log.type === 'visitante' ? <User className="w-4 h-4" /> : <Building2 className="w-4 h-4" />}
                             </div>
                             <div>
                                <p className="font-bold text-white text-sm uppercase">{log.name}</p>
                                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{log.type}</p>
                             </div>
                          </div>
                       </td>
                       <td className="px-6 py-4 text-xs text-gray-400 font-medium uppercase font-mono">
                          {log.entity}
                       </td>
                       <td className="px-6 py-4">
                          <div className="flex items-center gap-4">
                             <div className="flex items-center gap-1.5">
                                <ArrowDownLeft className="w-3 h-3 text-green-500" />
                                <span className="text-xs font-bold text-white">{new Date(log.entrada_em).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                             </div>
                             {log.saida_em && (
                               <div className="flex items-center gap-1.5">
                                  <ArrowUpRight className="w-3 h-3 text-red-500" />
                                  <span className="text-xs font-bold text-white">{new Date(log.saida_em).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                               </div>
                             )}
                          </div>
                       </td>
                       <td className="px-6 py-4">
                          <span className={cn(
                             "px-2 py-0.5 rounded text-[10px] font-bold border uppercase",
                             log.status === 'dentro' ? "badge-dentro" : "badge-fora"
                          )}>
                             {log.status === 'dentro' ? 'NO LOCAL' : 'SAIU'}
                          </span>
                       </td>
                       <td className="px-6 py-4 text-right">
                          <button className="p-2 text-gray-500 hover:text-white transition-colors">
                             <ChevronRight className="w-5 h-5" />
                          </button>
                       </td>
                    </tr>
                  ))}
               </tbody>
            </table>
         </div>
      </div>
    </div>
  )
}

function FilterTab({ active, onClick, label }: any) {
  return (
    <button 
      onClick={onClick}
      className={cn(
        "px-4 py-2 rounded-lg text-[10px] font-black tracking-widest transition-all",
        active ? "bg-green-600 text-white shadow-lg shadow-green-900/40" : "text-gray-500 hover:text-gray-300"
      )}
    >
      {label}
    </button>
  )
}
