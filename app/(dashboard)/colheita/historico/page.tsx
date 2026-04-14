'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { 
  History, 
  Calendar, 
  Search, 
  ChevronRight, 
  CheckCircle2, 
  XCircle,
  AlertCircle,
  Users,
  Building2,
  FileText
} from 'lucide-react'
import { cn } from '@/lib/utils'

export default function HistoricoColheitaPage() {
  const [rollCalls, setRollCalls] = useState<any[]>([])
  const [selectedCall, setSelectedCall] = useState<any | null>(null)
  const [entries, setEntries] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingDetails, setLoadingDetails] = useState(false)
  
  const supabase = createClient()

  const fetchRollCalls = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('daily_roll_calls')
      .select('*, harvest_teams(nome_turma, harvest_companies(nome))')
      .order('data_chamada', { ascending: false })
    
    if (!error) setRollCalls(data || [])
    setLoading(false)
  }

  const fetchDetails = async (id: string) => {
    setLoadingDetails(true)
    const { data, error } = await supabase
      .from('roll_call_entries')
      .select('*, harvest_workers(nome_completo, cargo)')
      .eq('chamada_id', id)
      .order('worker_id')
    
    if (!error) setEntries(data || [])
    setLoadingDetails(false)
  }

  useEffect(() => {
    fetchRollCalls()
  }, [])

  const handleSelectCall = (call: any) => {
    setSelectedCall(call)
    fetchDetails(call.id)
  }

  return (
    <div className="space-y-8 animate-fade-in uppercase">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
            <History className="w-6 h-6 text-green-500" />
            Histórico de Chamadas
          </h2>
          <p className="text-gray-400 text-sm normal-case">Consulte presenças e faltas de dias anteriores.</p>
        </div>
        
        <div className="flex bg-[#111827] border border-[#1f2937] rounded-xl px-4 py-2 text-gray-400 gap-3 items-center">
           <Calendar className="w-4 h-4" />
           <span className="text-xs font-bold tracking-widest">{new Date().toLocaleDateString('pt-BR')}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Roll Calls List */}
        <div className="lg:col-span-1 space-y-4 max-h-[70vh] overflow-y-auto no-scrollbar pr-2">
           {loading ? (
             [1,2,3,4].map(i => <div key={i} className="h-24 bg-[#111827] rounded-2xl animate-pulse" />)
           ) : rollCalls.map(call => (
             <button 
               key={call.id}
               onClick={() => handleSelectCall(call)}
               className={cn(
                 "w-full text-left p-6 rounded-3xl border transition-all duration-300 relative group overflow-hidden",
                 selectedCall?.id === call.id 
                  ? "bg-green-600/10 border-green-500 shadow-xl shadow-green-900/20" 
                  : "bg-[#111827] border-[#1f2937] hover:border-gray-700"
               )}
             >
                <div className="flex justify-between items-start mb-2">
                   <p className="text-[10px] font-bold text-gray-500 tracking-widest uppercase">{new Date(call.data_chamada).toLocaleDateString('pt-BR')}</p>
                   {selectedCall?.id === call.id && <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.8)]" />}
                </div>
                <h4 className="text-sm font-bold text-white group-hover:text-green-500 transition-colors uppercase truncate">{call.harvest_teams?.nome_turma}</h4>
                <p className="text-[10px] text-gray-500 font-medium uppercase truncate mt-1">{call.harvest_teams?.harvest_companies?.nome}</p>
             </button>
           ))}
        </div>

        {/* Details View */}
        <div className="lg:col-span-2">
           {selectedCall ? (
             <div className="bg-[#111827] border border-[#1f2937] rounded-3xl overflow-hidden animate-slide-in flex flex-col h-full min-h-[500px]">
                <div className="p-8 border-b border-[#1f2937] bg-white/[0.02] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                   <div>
                      <h3 className="text-xl font-black text-white">{selectedCall.harvest_teams?.nome_turma}</h3>
                      <p className="text-xs font-bold text-green-500 tracking-widest mt-1">EMPRESA: {selectedCall.harvest_teams?.harvest_companies?.nome}</p>
                   </div>
                   <div className="flex gap-3">
                      <div className="px-4 py-2 bg-black/40 rounded-xl border border-white/5 flex flex-col items-center">
                         <span className="text-[10px] text-gray-600 font-bold uppercase">Presentes</span>
                         <span className="text-lg font-black text-green-500">{entries.filter(e => e.status === 'presente').length}</span>
                      </div>
                      <div className="px-4 py-2 bg-black/40 rounded-xl border border-white/5 flex flex-col items-center">
                         <span className="text-[10px] text-gray-600 font-bold uppercase">Faltas</span>
                         <span className="text-lg font-black text-red-500">{entries.filter(e => e.status === 'falta').length}</span>
                      </div>
                   </div>
                </div>

                <div className="flex-1 overflow-y-auto no-scrollbar">
                   {loadingDetails ? (
                     <div className="p-12 text-center animate-pulse text-gray-700 font-bold">CARREGANDO DETALHES...</div>
                   ) : (
                     <table className="w-full text-left">
                        <thead className="sticky top-0 bg-[#111827] border-b border-[#1f2937] z-10">
                           <tr className="bg-[#0a0f1e]">
                              <th className="px-8 py-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Colhedor</th>
                              <th className="px-8 py-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Cargo</th>
                              <th className="px-8 py-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest text-right">Presença</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-[#1f2937]">
                           {entries.map(entry => (
                              <tr key={entry.id} className="hover:bg-white/[0.01] transition-colors group">
                                 <td className="px-8 py-4">
                                    <p className="font-bold text-white uppercase group-hover:text-green-500 transition-colors">{entry.harvest_workers?.nome_completo}</p>
                                 </td>
                                 <td className="px-8 py-4 uppercase font-medium text-xs text-gray-400">{entry.harvest_workers?.cargo}</td>
                                 <td className="px-8 py-4 text-right">
                                    <div className={cn(
                                       "inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold border",
                                       entry.status === 'presente' ? "bg-green-500/10 text-green-500 border-green-500/20" :
                                       entry.status === 'falta' ? "bg-red-500/10 text-red-500 border-red-500/20" :
                                       "bg-amber-500/10 text-amber-500 border-amber-500/20"
                                    )}>
                                       {entry.status === 'presente' ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                                       {entry.status}
                                    </div>
                                 </td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                   )}
                </div>
                
                <div className="p-6 bg-white/[0.01] border-t border-[#1f2937] flex justify-end">
                   <button className="flex items-center gap-2 bg-[#1f2937] hover:bg-white/10 text-white font-bold px-6 py-3 rounded-xl transition-all uppercase text-[10px] tracking-widest">
                      <FileText className="w-4 h-4" /> Exportar Esta Chamada
                   </button>
                </div>
             </div>
           ) : (
             <div className="h-full border border-dashed border-[#1f2937] rounded-3xl flex flex-col items-center justify-center p-20 text-center opacity-40">
                <History className="w-16 h-16 text-gray-700 mb-6" />
                <h3 className="text-xl font-bold text-gray-500 uppercase">Selecione uma chamada</h3>
                <p className="text-sm text-gray-700 normal-case mt-2">Clique em uma chamada na lista lateral para ver o detalhamento completo dos funcionários.</p>
             </div>
           )}
        </div>
      </div>
    </div>
  )
}
