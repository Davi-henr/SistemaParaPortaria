'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Building2, Plus, X, Pencil, Trash2, CheckCircle2 } from 'lucide-react'

export default function EmpresasPage() {
  const [companies, setCompanies] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const supabase = createClient()

  const fetchCompanies = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('harvest_companies')
      .select('*')
      .order('nome', { ascending: true })
    
    if (!error) setCompanies(data || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchCompanies()
  }, [])

  const toggleStatus = async (id: string, current: boolean) => {
    await supabase.from('harvest_companies').update({ ativa: !current }).eq('id', id)
    fetchCompanies()
  }

  return (
    <div className="space-y-8 animate-fade-in uppercase">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
            <Building2 className="w-6 h-6 text-green-500" />
            Empresas Terceirizadas
          </h2>
          <p className="text-gray-400 text-sm normal-case">Cadastro de consórcios e empresas de colheita.</p>
        </div>
        
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-6 rounded-xl shadow-lg transition-all"
        >
          <Plus className="w-5 h-5" />
          <span>Cadastrar Empresa</span>
        </button>
      </div>

      <div className="bg-[#111827] border border-[#1f2937] rounded-3xl overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-[#1f2937] bg-white/[0.02]">
              <th className="px-6 py-4 text-[10px] font-bold text-gray-500 tracking-widest uppercase">Empresa</th>
              <th className="px-6 py-4 text-[10px] font-bold text-gray-500 tracking-widest uppercase">CNPJ / Contato</th>
              <th className="px-6 py-4 text-[10px] font-bold text-gray-500 tracking-widest uppercase text-center">Status</th>
              <th className="px-6 py-4 text-[10px] font-bold text-gray-500 tracking-widest uppercase text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1f2937]">
            {companies.map(company => (
              <tr key={company.id} className="hover:bg-white/[0.01] transition-colors">
                <td className="px-6 py-4">
                  <p className="font-bold text-white">{company.nome}</p>
                </td>
                <td className="px-6 py-4">
                  <p className="text-xs text-gray-300">{company.cnpj || '---'}</p>
                  <p className="text-[10px] text-gray-500">{company.contato || '---'}</p>
                </td>
                <td className="px-6 py-4">
                   <button 
                    onClick={() => toggleStatus(company.id, company.ativa)}
                    className={`mx-auto block px-3 py-1 rounded-full text-[10px] font-bold border transition-all ${
                      company.ativa 
                        ? "bg-green-500/10 text-green-500 border-green-500/30" 
                        : "bg-red-500/10 text-red-500 border-red-500/30"
                    }`}
                   >
                     {company.ativa ? 'Ativa' : 'Inativa'}
                   </button>
                </td>
                <td className="px-6 py-4 text-right">
                   <div className="flex justify-end gap-2">
                      <button className="p-2 text-gray-500 hover:text-white transition-colors"><Pencil className="w-4 h-4" /></button>
                      <button className="p-2 text-gray-500 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                   </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#0a0f1e]/80 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative w-full max-w-md bg-[#111827] border border-[#1f2937] rounded-3xl p-8 animate-fade-in shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-3">
                <Building2 className="w-6 h-6 text-green-500" />
                Nova Empresa
              </h3>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-white"><X className="w-6 h-6" /></button>
            </div>

            <form onSubmit={async (e) => {
              e.preventDefault()
              setIsSubmitting(true)
              const formData = new FormData(e.currentTarget)
              await supabase.from('harvest_companies').insert({
                nome: formData.get('nome'),
                cnpj: formData.get('cnpj'),
                contato: formData.get('contato')
              })
              setShowModal(false)
              fetchCompanies()
              setIsSubmitting(false)
            }} className="space-y-4">
              <InputGroup label="Nome Fantasia" name="nome" required placeholder="EX: CTL AGRO" />
              <InputGroup label="CNPJ (Opcional)" name="cnpj" placeholder="00.000.000/0000-00" />
              <InputGroup label="Contato/Telefone" name="contato" placeholder="(00) 00000-0000" />
              <button className="w-full bg-green-600 font-bold py-4 rounded-xl mt-4 flex items-center justify-center gap-2">
                <CheckCircle2 className="w-5 h-5" /> Salvar Empresa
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
      <label className="text-[10px] font-bold text-gray-500 tracking-widest px-1 uppercase">{label}</label>
      <input className="w-full bg-[#0a0f1e] border border-[#1f2937] rounded-xl py-3 px-4 text-white text-sm focus:border-green-500 outline-none uppercase placeholder:text-gray-800" {...props} />
    </div>
  )
}
