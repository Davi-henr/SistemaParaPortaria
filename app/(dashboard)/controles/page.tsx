'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { 
  Shield, 
  Settings, 
  Users, 
  Lock, 
  UserPlus, 
  ShieldAlert, 
  UserCheck,
  Power,
  RotateCcw,
  Activity
} from 'lucide-react'
import { cn } from '@/lib/utils'

export default function ControlesPage() {
  const [profiles, setProfiles] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  
  const supabase = createClient()

  const fetchProfiles = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .order('nome', { ascending: true })
    
    if (!error) setProfiles(data || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchProfiles()
  }, [])

  const toggleStatus = async (id: string, current: boolean) => {
    await supabase.from('profiles').update({ ativo: !current }).eq('id', id)
    fetchProfiles()
  }

  const changeRole = async (id: string, role: string) => {
    await supabase.from('profiles').update({ role }).eq('id', id)
    fetchProfiles()
  }

  return (
    <div className="space-y-8 animate-fade-in pb-20 lg:pb-0 uppercase">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
            <Shield className="w-6 h-6 text-green-500" />
            Controles Internos
          </h2>
          <p className="text-gray-400 text-sm normal-case">Gestão de operadores, permissões e configurações de segurança.</p>
        </div>
        
        <div className="flex gap-2">
           <button className="flex items-center gap-2 bg-white text-black font-black px-6 py-3 rounded-xl shadow-lg transition-all active:scale-95 text-xs">
              <UserPlus className="w-4 h-4" /> NOVO OPERADOR
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         {/* Main Content: Users List */}
         <div className="lg:col-span-2 space-y-6">
            <section className="bg-[#111827] border border-[#1f2937] rounded-3xl overflow-hidden shadow-2xl">
               <div className="p-6 border-b border-[#1f2937] flex items-center justify-between bg-white/[0.02]">
                  <h3 className="text-sm font-black text-white flex items-center gap-3">
                     <Users className="w-5 h-5 text-gray-400" /> Operadores do Sistema
                  </h3>
                  <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{profiles.length} TOTAL</span>
               </div>
               
               <div className="divide-y divide-[#1f2937]">
                  {loading ? (
                    [1,2,3].map(i => <div key={i} className="p-8 animate-pulse text-gray-800 font-bold">CARREGANDO...</div>)
                  ) : profiles.map(profile => (
                    <div key={profile.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.01] transition-colors group">
                       <div className="flex items-center gap-4">
                          <div className={cn(
                            "w-12 h-12 rounded-2xl flex items-center justify-center font-black text-lg",
                            profile.role === 'admin' ? "bg-green-600 text-white" : "bg-gray-800 text-gray-400"
                          )}>
                             {profile.nome.charAt(0).toUpperCase()}
                          </div>
                          <div>
                             <h4 className="font-bold text-white group-hover:text-green-500 transition-colors">{profile.nome}</h4>
                             <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest flex items-center gap-2">
                                {profile.role === 'admin' ? <ShieldAlert className="w-3 h-3 text-green-500" /> : <Lock className="w-3 h-3" />}
                                {profile.role}
                             </p>
                          </div>
                       </div>

                       <div className="flex items-center gap-2 self-end sm:self-center">
                          <button 
                            onClick={() => changeRole(profile.id, profile.role === 'admin' ? 'porteiro' : 'admin')}
                            className="px-4 py-2 border border-[#1f2937] text-[10px] font-black text-gray-500 hover:text-white hover:bg-white/5 rounded-xl transition-all"
                          >
                             ALTERAR ROLE
                          </button>
                          <button 
                            onClick={() => toggleStatus(profile.id, profile.ativo)}
                            className={cn(
                              "flex items-center gap-2 px-4 py-2 rounded-xl text-[10px] font-black transition-all",
                              profile.ativo 
                                ? "bg-green-500 text-white" 
                                : "bg-red-500 text-white"
                            )}
                          >
                             <Power className="w-3 h-3" />
                             {profile.ativo ? 'ATIVO' : 'DESATIVADO'}
                          </button>
                       </div>
                    </div>
                  ))}
               </div>
            </section>
         </div>

         {/* Right Sidebar: System Info */}
         <div className="space-y-8">
            <section className="bg-gradient-to-br from-[#111827] to-[#0a0f1e] border border-[#1f2937] rounded-3xl p-8 relative overflow-hidden group shadow-2xl">
               <div className="flex items-center gap-3 mb-6 relative z-10">
                  <Activity className="w-6 h-6 text-green-500" />
                  <h4 className="text-sm font-black text-white">Status do Sistema</h4>
               </div>
               
               <div className="space-y-4 relative z-10">
                  <div className="flex justify-between items-center py-2 border-b border-[#1f2937]/50">
                     <span className="text-[10px] text-gray-500 font-bold tracking-widest uppercase">Base de Dados</span>
                     <span className="text-[10px] text-green-500 font-bold uppercase tracking-widest flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> ONLINE
                     </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-[#1f2937]/50">
                     <span className="text-[10px] text-gray-500 font-bold tracking-widest uppercase">Autenticação</span>
                     <span className="text-[10px] text-green-500 font-bold uppercase tracking-widest flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> OPERACIONAL
                     </span>
                  </div>
                  <div className="flex justify-between items-center py-2 border-b border-[#1f2937]/50">
                     <span className="text-[10px] text-gray-500 font-bold tracking-widest uppercase">Rate Limiting</span>
                     <span className="text-[10px] text-green-500 font-bold uppercase tracking-widest flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" /> ATIVO
                     </span>
                  </div>
               </div>

               <div className="mt-10 relative z-10">
                  <button className="w-full flex items-center justify-center gap-3 py-4 rounded-xl bg-gray-800 hover:bg-gray-700 text-white text-xs font-black transition-all">
                     <RotateCcw className="w-4 h-4" /> LIMPAR CACHE GLOBAL
                  </button>
               </div>

               {/* Design background */}
               <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-green-600/5 rounded-full blur-2xl group-hover:bg-green-600/10 transition-all" />
            </section>

            <section className="bg-red-900/10 border border-red-900/20 rounded-3xl p-8 shadow-xl">
               <div className="flex items-center gap-3 mb-4">
                  <ShieldAlert className="w-5 h-5 text-red-500" />
                  <h4 className="text-xs font-black text-red-500">ZONA DE PERIGO</h4>
               </div>
               <p className="text-[10px] text-red-800 font-medium normal-case mb-6">
                  Ações nesta área são irreversíveis e podem afetar a disponibilidade do sistema para todos os porteiros.
               </p>
               <button className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white text-[10px] font-black transition-all uppercase">
                  REINICIAR LOGS DE ACESSO
               </button>
            </section>
         </div>
      </div>
    </div>
  )
}
