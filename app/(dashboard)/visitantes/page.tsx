'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { 
  Users, 
  Plus, 
  Search, 
  X, 
  UserPlus, 
  Clock, 
  MapPin, 
  Car, 
  ArrowRight,
  LogOut,
  CheckCircle2,
  AlertCircle
} from 'lucide-react'
import { cn } from '@/lib/utils'

export default function VisitantesPage() {
  const [visitors, setVisitors] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const supabase = createClient()

  const fetchVisitors = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('visitors')
      .select('*')
      .order('entrada_em', { ascending: false })
    
    if (!error) setVisitors(data || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchVisitors()
  }, [])

  const handleRegisterExit = async (id: string) => {
    const { error } = await supabase
      .from('visitors')
      .update({ 
        status: 'fora', 
        saida_em: new Date().toISOString() 
      })
      .eq('id', id)

    if (!error) fetchVisitors()
  }

  const activeVisitors = visitors.filter(v => v.status === 'dentro')
  const historicalVisitors = visitors.filter(v => v.status === 'fora')

  return (
    <div className="space-y-8 animate-fade-in pb-20 lg:pb-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
            <Users className="w-6 h-6 text-green-500" />
            Controle de Visitantes
          </h2>
          <p className="text-gray-400 text-sm">Gerencie quem entra e sai da propriedade.</p>
        </div>
        
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-500 text-white font-bold py-3 px-6 rounded-xl shadow-lg shadow-green-900/40 transition-all active:scale-95"
        >
          <Plus className="w-5 h-5" />
          <span>Novo Visitante</span>
        </button>
      </div>

      {/* Stats Quick View */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#111827] border border-[#1f2937] p-4 rounded-2xl">
          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Presentes Agora</p>
          <h4 className="text-2xl font-bold text-white">{activeVisitors.length}</h4>
        </div>
        <div className="bg-[#111827] border border-[#1f2937] p-4 rounded-2xl">
          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Total Hoje</p>
          <h4 className="text-2xl font-bold text-white">{visitors.length}</h4>
        </div>
      </div>

      {/* Active Visitors Grid */}
      <section>
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          Visitantes na Fazenda
        </h3>
        
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => <div key={i} className="h-48 bg-[#111827] border border-[#1f2937] rounded-2xl animate-pulse" />)}
          </div>
        ) : activeVisitors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeVisitors.map(visitor => (
              <VisitorCard 
                key={visitor.id} 
                visitor={visitor} 
                onExit={() => handleRegisterExit(visitor.id)} 
              />
            ))}
          </div>
        ) : (
          <div className="bg-[#111827]/50 border border-dashed border-[#1f2937] rounded-2xl p-12 text-center">
            <Users className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 font-medium">Nenhum visitante ativo no momento.</p>
          </div>
        )}
      </section>

      {/* Historical Table (Desktop) */}
      <section className="hidden lg:block">
        <h3 className="text-lg font-bold text-white mb-4">Histórico Recente</h3>
        <div className="bg-[#111827] border border-[#1f2937] rounded-2xl overflow-hidden overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#1f2937] bg-white/[0.02]">
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest text-center">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Nome / Documento</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Motivo / Destino</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Entrada/Saída</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1f2937]">
              {visitors.slice(0, 10).map(visitor => (
                <tr key={visitor.id} className="hover:bg-white/[0.01] transition-colors group">
                  <td className="px-6 py-4">
                    <div className={cn(
                      "mx-auto w-fit px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest border",
                      visitor.status === 'dentro' ? "badge-dentro" : "badge-fora"
                    )}>
                      {visitor.status}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-white group-hover:text-green-500 transition-colors uppercase">{visitor.nome}</p>
                    <p className="text-xs text-gray-500 uppercase">{visitor.documento}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-300 uppercase">{visitor.motivo}</p>
                    <p className="text-xs text-gray-500 uppercase flex items-center gap-1 opacity-70">
                      <MapPin className="w-3 h-3" /> {visitor.destino}
                    </p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-xs text-gray-400 flex items-center gap-2">
                       <ArrowRight className="w-3 h-3 text-green-500" /> 
                       {new Date(visitor.entrada_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                       <span className="text-[10px] font-medium text-gray-600">({new Date(visitor.entrada_em).toLocaleDateString('pt-BR')})</span>
                    </p>
                    {visitor.saida_em && (
                      <p className="text-xs text-gray-500 flex items-center gap-2 mt-1">
                        <LogOut className="w-3 h-3 text-red-500/50" />
                        {new Date(visitor.saida_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {visitor.status === 'dentro' && (
                      <button 
                        onClick={() => handleRegisterExit(visitor.id)}
                        className="text-xs font-bold text-red-400 hover:text-red-300 transition-colors uppercase tracking-widest"
                      >
                        Registrar Saída
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Modal - Basic Add Form */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#0a0f1e]/80 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div className="relative w-full max-w-lg bg-[#111827] border border-[#1f2937] rounded-3xl shadow-2xl p-8 animate-fade-in no-scrollbar overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-white flex items-center gap-3">
                <UserPlus className="w-6 h-6 text-green-500" />
                Cadastrar Visitante
              </h3>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={async (e) => {
              e.preventDefault()
              setIsSubmitting(true)
              const formData = new FormData(e.currentTarget)
              const { error } = await supabase.from('visitors').insert({
                nome: formData.get('nome'),
                documento: formData.get('documento'),
                motivo: formData.get('motivo'),
                destino: formData.get('destino'),
                veiculo_placa: formData.get('placa') || null,
                status: 'dentro'
              })

              if (!error) {
                setShowModal(false)
                fetchVisitors()
              }
              setIsSubmitting(false)
            }} className="space-y-6 uppercase">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputGroup label="Nome Completo" name="nome" required placeholder="NOME DO VISITANTE" />
                <InputGroup label="Documento (CPF/RG)" name="documento" required placeholder="000.000.000-00" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputGroup label="Motivo da Visita" name="motivo" required placeholder="EX: REUNIÃO" />
                <InputGroup label="Destino (Setor/Pessoa)" name="destino" required placeholder="EX: ESCRITÓRIO" />
              </div>
              <InputGroup label="Placa do Veículo (Opcional)" name="placa" placeholder="ABC-1234" />

              <button 
                disabled={isSubmitting}
                className="w-full bg-green-600 hover:bg-green-500 text-white font-bold py-4 rounded-2xl shadow-lg transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isSubmitting ? 'CADASTRANDO...' : (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    AUTORIZAR ENTRADA
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

function VisitorCard({ visitor, onExit }: any) {
  const [isConfirming, setIsConfirming] = useState(false)

  return (
    <div className="bg-[#111827] border border-[#1f2937] rounded-3xl overflow-hidden hover:border-green-500/30 transition-all duration-300 flex flex-col group animate-fade-in shadow-xl">
      <div className="p-6 flex-1 space-y-4">
        <div className="flex justify-between items-start">
          <div className="w-12 h-12 rounded-2xl bg-green-500/10 flex items-center justify-center text-green-500 border border-green-500/20 group-hover:bg-green-600 group-hover:text-white transition-colors duration-300">
            <Users className="w-6 h-6" />
          </div>
          <div className="flex flex-col items-end">
            <div className="badge-dentro px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest border mb-2 group-hover:bg-green-500 group-hover:text-white transition-colors">
              Dentro
            </div>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest flex items-center gap-1">
              <Clock className="w-3 h-3" /> 
              {new Date(visitor.entrada_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>

        <div>
          <h4 className="text-lg font-bold text-white uppercase group-hover:text-green-500 transition-colors truncate">{visitor.nome}</h4>
          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{visitor.documento}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 border-t border-[#1f2937] pt-4">
           <div>
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-0.5">Motivo</p>
              <p className="text-xs text-gray-300 font-medium uppercase truncate">{visitor.motivo}</p>
           </div>
           <div>
              <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-0.5">Destino</p>
              <p className="text-xs text-gray-300 font-medium uppercase truncate">{visitor.destino}</p>
           </div>
        </div>

        {visitor.veiculo_placa && (
          <div className="flex items-center gap-2 py-2 px-3 bg-white/[0.03] rounded-xl border border-white/5">
            <Car className="w-4 h-4 text-gray-500" />
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{visitor.veiculo_placa}</span>
          </div>
        )}
      </div>

      <div className="p-4 bg-white/[0.02] border-t border-[#1f2937]">
        {isConfirming ? (
          <div className="flex gap-2">
            <button 
              onClick={onExit}
              className="flex-1 bg-red-600 hover:bg-red-500 text-white text-[10px] font-bold py-2 rounded-xl transition-all uppercase"
            >
              Confirmar Saída
            </button>
            <button 
              onClick={() => setIsConfirming(false)}
              className="flex-1 bg-gray-800 hover:bg-gray-700 text-white text-[10px] font-bold py-2 rounded-xl transition-all uppercase"
            >
              Cancelar
            </button>
          </div>
        ) : (
          <button 
            onClick={() => setIsConfirming(true)}
            className="w-full flex items-center justify-center gap-2 bg-[#1f2937] hover:bg-red-900/40 hover:text-red-400 text-gray-400 font-bold py-3 px-4 rounded-xl transition-all duration-300 group/btn"
          >
            <LogOut className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
            <span className="text-xs uppercase tracking-widest">Registrar Saída</span>
          </button>
        )}
      </div>
    </div>
  )
}

function InputGroup({ label, ...props }: any) {
  return (
    <div className="space-y-1.5">
      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest px-1">{label}</label>
      <input 
        className="w-full bg-[#0a0f1e] border border-[#1f2937] rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:border-green-600 focus:ring-1 focus:ring-green-600 transition-all placeholder:text-gray-700"
        {...props}
      />
    </div>
  )
}
