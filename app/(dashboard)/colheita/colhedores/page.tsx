'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { 
  UserPlus, 
  Upload, 
  X, 
  Trash2, 
  CheckCircle2, 
  Search, 
  FileText,
  Filter,
  Users
} from 'lucide-react'

export default function ColhedoresPage() {
  const [workers, setWorkers] = useState<any[]>([])
  const [teams, setTeams] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [showImportModal, setShowImportModal] = useState(false)
  const [csvText, setCsvText] = useState('')
  const [importPreview, setImportPreview] = useState<any[]>([])
  
  const supabase = createClient()

  const fetchData = async () => {
    setLoading(true)
    const [workersRes, teamsRes] = await Promise.all([
      supabase.from('harvest_workers').select('*, harvest_teams(nome_turma)').order('nome_completo'),
      supabase.from('harvest_teams').select('id, nome_turma').eq('ativa', true)
    ])
    setWorkers(workersRes.data || [])
    setTeams(teamsRes.data || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleCsvPreview = () => {
    // Format: nome,cargo,id_turma (or name)
    const lines = csvText.split('\n').filter(l => l.trim())
    const preview = lines.map(line => {
      const [nome, cargo, turmaNome] = line.split(',').map(s => s.trim())
      const team = teams.find(t => t.nome_turma.toLowerCase() === turmaNome?.toLowerCase())
      return { nome, cargo, turma_id: team?.id, turma_nome: turmaNome, valid: !!(nome && cargo && team) }
    })
    setImportPreview(preview)
  }

  const handleImport = async () => {
    const toInsert = importPreview
      .filter(p => p.valid)
      .map(p => ({
        nome_completo: p.nome,
        cargo: p.cargo,
        turma_id: p.turma_id
      }))

    if (toInsert.length > 0) {
      await supabase.from('harvest_workers').insert(toInsert)
      setShowImportModal(false)
      setCsvText('')
      setImportPreview([])
      fetchData()
    }
  }

  return (
    <div className="space-y-8 animate-fade-in uppercase">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
            <Users className="w-6 h-6 text-green-500" />
            Cadastro de Colhedores
          </h2>
          <p className="text-gray-400 text-sm normal-case">Lista CTL de funcionários autorizados para entrada.</p>
        </div>
        
        <div className="flex gap-3">
          <button onClick={() => setShowImportModal(true)} className="flex-1 lg:flex-none flex items-center justify-center gap-2 bg-[#1f2937] hover:bg-white/10 text-white font-bold py-3 px-6 rounded-xl transition-all border border-white/5">
            <Upload className="w-5 h-5" /> <span>Importar CSV</span>
          </button>
          <button onClick={() => setShowModal(true)} className="flex-1 lg:flex-none flex items-center justify-center gap-2 bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-6 rounded-xl shadow-lg transition-all">
            <UserPlus className="w-5 h-5" /> <span>Adicionar</span>
          </button>
        </div>
      </div>

      {/* Filter / Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4">
         <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input className="w-full bg-[#111827] border border-[#1f2937] rounded-xl py-3 pl-12 pr-4 text-white text-sm focus:border-green-500 outline-none" placeholder="PESQUISAR COLHEDOR..." />
         </div>
         <button className="bg-[#111827] border border-[#1f2937] px-4 py-3 rounded-xl text-gray-400 hover:text-white transition-all flex items-center gap-2">
            <Filter className="w-4 h-4" /> <span>FILTROS</span>
         </button>
      </div>

      <div className="bg-[#111827] border border-[#1f2937] rounded-3xl overflow-hidden overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-[#1f2937] bg-white/[0.02]">
              <th className="px-6 py-4 text-[10px] font-bold text-gray-500 tracking-widest">Colhedor</th>
              <th className="px-6 py-4 text-[10px] font-bold text-gray-500 tracking-widest">Cargo</th>
              <th className="px-6 py-4 text-[10px] font-bold text-gray-500 tracking-widest">Turma</th>
              <th className="px-6 py-4 text-[10px] font-bold text-gray-500 tracking-widest text-center">Status</th>
              <th className="px-6 py-4 text-[10px] font-bold text-gray-500 tracking-widest text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1f2937]">
            {workers.map(worker => (
              <tr key={worker.id} className="hover:bg-white/[0.01] transition-colors group">
                <td className="px-6 py-4">
                  <p className="font-bold text-white group-hover:text-green-500 transition-colors uppercase">{worker.nome_completo}</p>
                </td>
                <td className="px-6 py-4">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-blue-900/20 text-blue-400 border border-blue-500/20">{worker.cargo}</span>
                </td>
                <td className="px-6 py-4">
                  <p className="text-xs text-gray-400 font-medium">{worker.harvest_teams?.nome_turma}</p>
                </td>
                <td className="px-6 py-4">
                  <div className={`mx-auto w-2 h-2 rounded-full ${worker.ativo ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-red-500'}`} />
                </td>
                <td className="px-6 py-4 text-right">
                   <button className="p-2 text-gray-500 hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Manual Add Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#0a0f1e]/80 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative w-full max-w-md bg-[#111827] border border-[#1f2937] rounded-3xl p-8 animate-fade-in shadow-2xl uppercase">
            <h3 className="text-xl font-bold text-white mb-6">Novo Colhedor</h3>
            <form onSubmit={async (e) => {
              e.preventDefault()
              const d = new FormData(e.currentTarget)
              await supabase.from('harvest_workers').insert({
                nome_completo: d.get('nome'),
                cargo: d.get('cargo'),
                turma_id: d.get('turma_id')
              })
              setShowModal(false)
              fetchData()
            }} className="space-y-4">
              <InputGroup label="Nome Completo" name="nome" required />
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 tracking-widest px-1">Cargo</label>
                <select name="cargo" required className="w-full bg-[#0a0f1e] border border-[#1f2937] rounded-xl py-3 px-4 text-white text-sm">
                  <option value="Colhedor">Colhedor</option>
                  <option value="Empreiteiro">Empreiteiro</option>
                  <option value="Carregador">Carregador</option>
                  <option value="Apontador">Apontador</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-500 tracking-widest px-1">Turma</label>
                <select name="turma_id" required className="w-full bg-[#0a0f1e] border border-[#1f2937] rounded-xl py-3 px-4 text-white text-sm">
                  {teams.map(t => <option key={t.id} value={t.id}>{t.nome_turma}</option>)}
                </select>
              </div>
              <button className="w-full bg-green-600 font-bold py-4 rounded-xl mt-4">SALVAR</button>
            </form>
          </div>
        </div>
      )}

      {/* Import CSV Modal */}
      {showImportModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#0a0f1e]/80 backdrop-blur-sm" onClick={() => setShowImportModal(false)} />
          <div className="relative w-full max-w-2xl bg-[#111827] border border-[#1f2937] rounded-3xl p-8 animate-fade-in shadow-2xl flex flex-col max-h-[90vh]">
            <h3 className="text-xl font-bold text-white mb-2 uppercase">Importar Via CSV</h3>
            <p className="text-xs text-gray-500 mb-6 normal-case">Cole o texto no formato: <span className="text-gray-300 font-mono">Nome Completo, Cargo, Nome da Turma</span></p>
            
            <textarea 
               value={csvText}
               onChange={e => setCsvText(e.target.value)}
               className="flex-1 bg-[#0a0f1e] border border-[#1f2937] rounded-2xl p-4 text-white font-mono text-sm min-h-[200px] outline-none focus:border-green-500 mb-6"
               placeholder="João Silva, Colhedor, Turma Norte&#10;Maria Oliveira, Apontador, Turma Norte"
            />

            {importPreview.length > 0 && (
              <div className="mb-6 overflow-y-auto max-h-48 border border-[#1f2937] rounded-xl bg-white/[0.02]">
                 <table className="w-full text-xs text-left">
                    <thead className="sticky top-0 bg-[#111827] border-b border-[#1f2937]">
                       <tr>
                          <th className="p-3 text-gray-500 uppercase">Nome</th>
                          <th className="p-3 text-gray-500 uppercase">Status</th>
                       </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1f2937]">
                       {importPreview.map((p, i) => (
                         <tr key={i}>
                            <td className="p-3 text-white uppercase">{p.nome || '---'}</td>
                            <td className="p-3">
                               {p.valid ? <span className="text-green-500">PRONTO</span> : <span className="text-red-500">TURMA NÃO ENCONTRADA</span>}
                            </td>
                         </tr>
                       ))}
                    </tbody>
                 </table>
              </div>
            )}

            <div className="flex gap-4">
               <button onClick={handleCsvPreview} className="flex-1 bg-[#1f2937] font-bold py-4 rounded-xl uppercase">PRÉ-VISUALIZAR</button>
               <button 
                  onClick={handleImport}
                  disabled={!importPreview.some(p => p.valid)}
                  className="flex-1 bg-green-600 font-bold py-4 rounded-xl uppercase disabled:opacity-50"
               >
                  CONFIRMAR IMPORTAÇÃO
               </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function InputGroup({ label, ...props }: any) {
  return (
    <div className="space-y-1 uppercase">
      <label className="text-[10px] font-bold text-gray-500 tracking-widest px-1">{label}</label>
      <input className="w-full bg-[#0a0f1e] border border-[#1f2937] rounded-xl py-3 px-4 text-white text-sm focus:border-green-500 outline-none" {...props} />
    </div>
  )
}
