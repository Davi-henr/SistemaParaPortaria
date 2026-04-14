'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { 
  ClipboardCheck, 
  Search, 
  MapPin, 
  Check, 
  X as Close, 
  AlertTriangle,
  ChevronLeft,
  Calendar,
  Filter
} from 'lucide-react'
import { cn } from '@/lib/utils'

export default function ChamadaPage() {
  const [teams, setTeams] = useState<any[]>([])
  const [selectedTeam, setSelectedTeam] = useState<string | null>(null)
  const [workers, setWorkers] = useState<any[]>([])
  const [attendance, setAttendance] = useState<Record<string, 'presente' | 'falta' | 'falta_justificada' | null>>({})
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const supabase = createClient()

  useEffect(() => {
    supabase.from('harvest_teams').select('id, nome_turma').eq('ativa', true)
      .then(({ data }) => setTeams(data || []))
      setLoading(false)
  }, [])

  useEffect(() => {
    if (selectedTeam) {
      setLoading(true)
      supabase.from('harvest_workers').select('*').eq('turma_id', selectedTeam).eq('ativo', true)
        .then(({ data }) => {
          setWorkers(data || [])
          const initial: any = {}
          data?.forEach(w => initial[w.id] = null)
          setAttendance(initial)
          setLoading(false)
        })
    }
  }, [selectedTeam])

  const markAttendance = (workerId: string, status: any) => {
    setAttendance(prev => ({ ...prev, [workerId]: status }))
  }

  const handleFinish = async () => {
    if (!selectedTeam) return
    setIsSubmitting(true)
    
    // 1. Create roll call header
    const { data: rollCall, error: headerError } = await supabase.from('daily_roll_calls').insert({
      turma_id: selectedTeam,
      data_chamada: new Date().toISOString().split('T')[0],
      encerrada: true,
      encerrada_em: new Date().toISOString()
    }).select().single()

    if (!headerError) {
      // 2. Insert entries
      const entries = Object.entries(attendance).map(([workerId, status]) => ({
        chamada_id: rollCall.id,
        worker_id: workerId,
        status: status || 'falta'
      }))
      await supabase.from('roll_call_entries').insert(entries)

      // 3. Register team access (entrada)
      await supabase.from('team_access_log').insert({
        turma_id: selectedTeam,
        entrada_em: new Date().toISOString()
      })

      setSelectedTeam(null)
      alert('Chamada baixada com sucesso!')
    }
    setIsSubmitting(false)
  }

  const isSunday = new Date().getDay() === 0

  if (isSunday) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center h-[50vh]">
        <div className="w-20 h-20 rounded-full bg-amber-500/10 flex items-center justify-center mb-6">
          <Calendar className="w-10 h-10 text-amber-500" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2 uppercase">Sem Chamada Hoje</h2>
        <p className="text-gray-500">Aos domingos o sistema de colheita fica desabilitado.</p>
      </div>
    )
  }

  if (!selectedTeam) {
    return (
      <div className="space-y-8 animate-fade-in uppercase">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
            <ClipboardCheck className="w-6 h-6 text-green-500" />
            Chamada Diária
          </h2>
          <p className="text-gray-400 text-sm normal-case">Selecione a turma para iniciar a chamada matinal.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {teams.map(team => (
            <button 
              key={team.id}
              onClick={() => setSelectedTeam(team.id)}
              className="bg-[#111827] border border-[#1f2937] p-8 rounded-3xl text-left hover:border-green-500/30 transition-all group"
            >
              <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center text-green-500 group-hover:bg-green-600 group-hover:text-white mb-4 transition-all">
                <Users className="w-6 h-6" />
              </div>
              <h4 className="text-xl font-bold text-white uppercase">{team.nome_turma}</h4>
              <p className="text-xs text-gray-500 font-bold tracking-widest mt-1">CLIQUE PARA INICIAR</p>
            </button>
          ))}
        </div>
      </div>
    )
  }

  const markedCount = Object.values(attendance).filter(v => v !== null).length

  return (
    <div className="fixed inset-0 z-[60] bg-[#0a0f1e] flex flex-col pt-safe animate-fade-in uppercase">
      {/* Mobile Top Bar */}
      <div className="px-6 py-4 border-b border-[#1f2937] bg-[#0d1424] flex items-center justify-between sticky top-0">
         <button onClick={() => setSelectedTeam(null)} className="p-2 -ml-2 text-gray-400 hover:text-white">
            <ChevronLeft className="w-6 h-6" />
         </button>
         <div className="text-center">
            <h3 className="text-sm font-bold text-white">{teams.find(t => t.id === selectedTeam)?.nome_turma}</h3>
            <p className="text-[10px] text-green-500 font-bold">{markedCount} / {workers.length} MARCADOS</p>
         </div>
         <button className="p-2 text-gray-400"><Filter className="w-5 h-5" /></button>
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 w-full bg-[#1f2937]">
         <div 
           className="h-full bg-green-500 transition-all duration-300 shadow-[0_0_8px_rgba(34,197,94,0.6)]" 
           style={{ width: `${(markedCount / workers.length) * 100}%` }}
         />
      </div>

      {/* Workers List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3 no-scrollbar pb-32">
        {loading ? (
          [1,2,3,4,5].map(i => <div key={i} className="h-20 bg-[#111827] rounded-3xl animate-pulse" />)
        ) : workers.map(worker => (
          <WorkerAttendanceCard 
            key={worker.id} 
            worker={worker} 
            status={attendance[worker.id]} 
            onMark={(s: any) => markAttendance(worker.id, s)} 
          />
        ))}
      </div>

      {/* Bottom Action Bar */}
      <div className="p-6 bg-[#0d1424]/90 backdrop-blur-xl border-t border-[#1f2937] fixed bottom-0 left-0 right-0">
         <button 
           disabled={markedCount < workers.length || isSubmitting}
           onClick={handleFinish}
           className="w-full bg-green-600 disabled:bg-gray-800 disabled:text-gray-600 text-white font-bold py-5 rounded-2xl shadow-xl shadow-green-900/40 transition-all active:scale-95"
         >
           {isSubmitting ? 'PROCESSANDO...' : 'BAIXAR CHAMADA'}
         </button>
      </div>
    </div>
  )
}

function WorkerAttendanceCard({ worker, status, onMark }: any) {
  return (
    <div className={cn(
      "p-4 rounded-3xl border transition-all duration-300 flex items-center justify-between gap-4",
      status === 'presente' ? "bg-green-600/10 border-green-500/30" :
      status === 'falta' ? "bg-red-600/10 border-red-500/30" :
      status === 'falta_justificada' ? "bg-amber-600/10 border-amber-500/30" :
      "bg-[#111827] border-[#1f2937]"
    )}>
      <div className="flex-1 min-w-0">
         <h4 className={cn("text-sm font-bold uppercase truncate transition-colors", status && "text-white")}>
           {worker.nome_completo}
         </h4>
         <p className="text-[10px] text-gray-500 font-bold tracking-widest">{worker.cargo}</p>
      </div>

      <div className="flex gap-2 shrink-0">
         <button 
           onClick={() => onMark(status === 'presente' ? null : 'presente')}
           className={cn(
             "w-12 h-12 rounded-2xl flex items-center justify-center transition-all",
             status === 'presente' ? "bg-green-500 text-white shadow-lg shadow-green-900/40" : "bg-gray-800 text-gray-500"
           )}
         >
           <Check className="w-5 h-5" />
         </button>
         <button 
           onClick={() => onMark(status === 'falta' ? null : 'falta')}
           className={cn(
             "w-12 h-12 rounded-2xl flex items-center justify-center transition-all",
             status === 'falta' ? "bg-red-500 text-white shadow-lg shadow-red-900/40" : "bg-gray-800 text-gray-500"
           )}
         >
           <Close className="w-5 h-5" />
         </button>
      </div>
    </div>
  )
}
