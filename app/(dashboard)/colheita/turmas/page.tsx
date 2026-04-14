'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Users, Plus, X, Pencil, Trash2, CheckCircle2 } from 'lucide-react'

export default function TurmasPage() {
  const [teams, setTeams] = useState<any[]>([])
  const [companies, setCompanies] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const supabase = createClient()

  const fetchData = async () => {
    setLoading(true)
    const [teamsRes, companiesRes] = await Promise.all([
      supabase.from('harvest_teams').select('*, harvest_companies(nome)').order('nome_turma'),
      supabase.from('harvest_companies').select('id, nome').eq('ativa', true)
    ])
    
    setTeams(teamsRes.data || [])
    setCompanies(companiesRes.data || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchData()
  }, [])

  return (
    <div className="space-y-8 animate-fade-in uppercase">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
            <Users className="w-6 h-6 text-green-500" />
            Gerenciar Turmas
          </h2>
          <p className="text-gray-400 text-sm normal-case">Configuração de turmas de trabalho por empresa.</p>
        </div>
        
        <button onClick={() => setShowModal(true)} className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-6 rounded-xl shadow-lg transition-all">
          <Plus className="w-5 h-5" /> <span>Criar Nova Turma</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {teams.map(team => (
          <div key={team.id} className="bg-[#111827] border border-[#1f2937] rounded-3xl p-6 group hover:border-green-500/30 transition-all">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center text-green-500 border border-green-500/20 group-hover:bg-green-600 group-hover:text-white transition-all">
                <Users className="w-6 h-6" />
              </div>
              <div className={`px-2 py-0.5 rounded text-[10px] font-bold border ${team.ativa ? 'badge-dentro' : 'badge-fora'}`}>
                {team.ativa ? 'Ativa' : 'Parada'}
              </div>
            </div>
            
            <h4 className="text-lg font-bold text-white mb-1">{team.nome_turma}</h4>
            <div className="flex items-center gap-2 text-[10px] font-bold text-gray-500 tracking-widest mb-6">
               EMPRESA: <span className="text-green-500">{team.harvest_companies?.nome}</span>
            </div>

            <div className="flex gap-2 pt-4 border-t border-[#1f2937]">
               <button className="flex-1 bg-[#1f2937] hover:bg-white/10 text-white py-2 rounded-xl text-[10px] font-bold transition-all">EDITAR</button>
               <button className="px-4 bg-red-900/20 text-red-500 hover:bg-red-500 hover:text-white py-2 rounded-xl text-xs transition-all"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#0a0f1e]/80 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative w-full max-w-md bg-[#111827] border border-[#1f2937] rounded-3xl p-8 animate-fade-in shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white">Nova Turma</h3>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-white"><X className="w-6 h-6" /></button>
            </div>

            <form onSubmit={async (e) => {
              e.preventDefault()
              setIsSubmitting(true)
              const formData = new FormData(e.currentTarget)
              await supabase.from('harvest_teams').insert({
                nome_turma: formData.get('nome_turma'),
                empresa_id: formData.get('empresa_id')
              })
              setShowModal(false)
              fetchData()
              setIsSubmitting(false)
            }} className="space-y-4">
              <InputGroup label="Nome da Turma" name="nome_turma" required placeholder="EX: TURMA NORTE" />
              
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 tracking-widest px-1">Selecione a Empresa</label>
                <select name="empresa_id" required className="w-full bg-[#0a0f1e] border border-[#1f2937] rounded-xl py-3 px-4 text-white text-sm outline-none appearance-none">
                  {companies.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
                </select>
              </div>

              <button className="w-full bg-green-600 font-bold py-4 rounded-xl mt-4 flex items-center justify-center gap-2">
                <CheckCircle2 className="w-5 h-5" /> Salvar Turma
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function InputGroup({ label, ...props }: any) {
  return (
    <div className="space-y-1">
      <label className="text-[10px] font-bold text-gray-500 tracking-widest px-1">{label}</label>
      <input className="w-full bg-[#0a0f1e] border border-[#1f2937] rounded-xl py-3 px-4 text-white text-sm focus:border-green-500 outline-none placeholder:text-gray-800" {...props} />
    </div>
  )
}
