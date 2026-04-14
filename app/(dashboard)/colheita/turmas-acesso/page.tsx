'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { 
  Truck, 
  Clock, 
  LogOut, 
  ArrowRight,
  History,
  CheckCircle2,
  Calendar,
  AlertCircle
} from 'lucide-react'
import { cn } from '@/lib/utils'

export default function TurmasAcessoPage() {
  const [logs, setLogs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  const supabase = createClient()

  const fetchLogs = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('team_access_log')
      .select('*, harvest_teams(nome_turma)')
      .order('entrada_em', { ascending: false })
    
    if (!error) setLogs(data || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchLogs()
  }, [])

  const handleRegisterExit = async (id: string) => {
    const { error } = await supabase
      .from('team_access_log')
      .update({ saida_em: new Date().toISOString() })
      .eq('id', id)

    if (!error) fetchLogs()
  }

  const activeLogs = logs.filter(l => !l.saida_em)

  return (
    <div className="space-y-8 animate-fade-in pb-20 lg:pb-0 uppercase">
      <div>
        <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
          <Truck className="w-6 h-6 text-green-500" />
          Acesso de Turmas
        </h2>
        <p className="text-gray-400 text-sm normal-case">Controle de entrada e saída das equipes em campo.</p>
      </div>

      <section>
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          Turmas no Campo Hoje
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            [1,2,3].map(i => <div key={i} className="h-40 bg-[#111827] rounded-3xl animate-pulse" />)
          ) : activeLogs.length > 0 ? (
            activeLogs.map(log => (
              <TeamAccessCard 
                key={log.id} 
                log={log} 
                onExit={() => handleRegisterExit(log.id)} 
              />
            ))
          ) : (
            <div className="col-span-full bg-[#111827]/50 border border-dashed border-[#1f2937] rounded-3xl p-12 text-center">
               <AlertCircle className="w-12 h-12 text-gray-700 mx-auto mb-4" />
               <p className="text-gray-500 font-bold">Nenhuma turma em campo no momento.</p>
               <p className="text-xs text-gray-600 mt-1 normal-case">A entrada é registrada automaticamente ao baixar a chamada.</p>
            </div>
          )}
        </div>
      </section>

      <section>
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <History className="w-5 h-5 text-gray-500" /> Histórico de Movimentação
        </h3>
        <div className="bg-[#111827] border border-[#1f2937] rounded-3xl overflow-hidden">
           <table className="w-full text-left">
              <thead>
                 <tr className="border-b border-[#1f2937] bg-white/[0.02]">
                    <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Equipe / Turma</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Entrada</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Saída</th>
                    <th className="px-6 py-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest text-center">Data</th>
                 </tr>
              </thead>
              <tbody className="divide-y divide-[#1f2937]">
                 {logs.filter(l => l.saida_em).map(log => (
                    <tr key={log.id} className="hover:bg-white/[0.01] transition-colors">
                       <td className="px-6 py-4">
                          <p className="font-bold text-white uppercase">{log.harvest_teams?.nome_turma}</p>
                       </td>
                       <td className="px-6 py-4">
                          <p className="text-xs text-green-500 font-bold">
                             {new Date(log.entrada_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                       </td>
                       <td className="px-6 py-4">
                          <p className="text-xs text-red-400 font-bold">
                             {new Date(log.saida_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                          </p>
                       </td>
                       <td className="px-6 py-4 text-center">
                          <p className="text-[10px] text-gray-500 font-bold uppercase">
                             {new Date(log.data).toLocaleDateString('pt-BR')}
                          </p>
                       </td>
                    </tr>
                 ))}
              </tbody>
           </table>
        </div>
      </section>
    </div>
  )
}

function TeamAccessCard({ log, onExit }: any) {
  return (
    <div className="bg-[#111827] border border-[#1f2937] rounded-3xl overflow-hidden p-6 hover:border-green-500/30 transition-all flex flex-col gap-6 shadow-xl relative group">
       <div className="flex justify-between items-start">
          <div>
            <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center text-green-500 border border-green-500/20 mb-4 group-hover:bg-green-600 group-hover:text-white transition-all">
               <Truck className="w-6 h-6" />
            </div>
            <h4 className="text-xl font-bold text-white uppercase">{log.harvest_teams?.nome_turma}</h4>
          </div>
          <div className="text-right">
             <p className="text-[10px] font-bold text-gray-500 tracking-widest uppercase mb-1">Entrada às</p>
             <p className="text-2xl font-black text-green-500 tracking-tight">
                {new Date(log.entrada_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
             </p>
          </div>
       </div>

       <button 
         onClick={onExit}
         className="w-full bg-[#1f2937] hover:bg-red-900/40 hover:text-red-400 text-gray-400 font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2 group/btn"
       >
         <LogOut className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" /> 
         REGISTRAR SAÍDA
       </button>
    </div>
  )
}
