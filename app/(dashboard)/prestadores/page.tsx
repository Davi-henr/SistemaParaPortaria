'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { 
  Truck, 
  Plus, 
  Search, 
  X, 
  Wrench, 
  Clock, 
  MapPin, 
  Car, 
  ArrowRight,
  LogOut,
  CheckCircle2,
  Phone,
  Building
} from 'lucide-react'
import { cn } from '@/lib/utils'

export default function PrestadoresPage() {
  const [providers, setProviders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  
  const supabase = createClient()

  const fetchProviders = async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('service_providers')
      .select('*')
      .order('entrada_em', { ascending: false })
    
    if (!error) setProviders(data || [])
    setLoading(false)
  }

  useEffect(() => {
    fetchProviders()
  }, [])

  const handleRegisterExit = async (id: string) => {
    const { error } = await supabase
      .from('service_providers')
      .update({ 
        status: 'fora', 
        saida_em: new Date().toISOString() 
      })
      .eq('id', id)

    if (!error) fetchProviders()
  }

  const activeProviders = providers.filter(v => v.status === 'dentro')

  return (
    <div className="space-y-8 animate-fade-in pb-20 lg:pb-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight flex items-center gap-3">
            <Truck className="w-6 h-6 text-amber-500" />
            Prestadores de Serviço
          </h2>
          <p className="text-gray-400 text-sm">Controle de entrada de equipes de manutenção e serviços.</p>
        </div>
        
        <button 
          onClick={() => setShowModal(true)}
          className="flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-500 text-white font-bold py-3 px-6 rounded-xl shadow-lg shadow-amber-900/40 transition-all active:scale-95"
        >
          <Plus className="w-5 h-5" />
          <span>Novo Prestador</span>
        </button>
      </div>

      {/* Stats Quick View */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#111827] border border-[#1f2937] p-4 rounded-2xl">
          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Empresas Agora</p>
          <h4 className="text-2xl font-bold text-white">{activeProviders.length}</h4>
        </div>
        <div className="bg-[#111827] border border-[#1f2937] p-4 rounded-2xl border-l-amber-500/50">
          <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-1">Chamados Hoje</p>
          <h4 className="text-2xl font-bold text-white">{providers.length}</h4>
        </div>
      </div>

      {/* Active Providers Grid */}
      <section>
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
          Executando Serviços Agora
        </h3>
        
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => <div key={i} className="h-48 bg-[#111827] border border-[#1f2937] rounded-2xl animate-pulse" />)}
          </div>
        ) : activeProviders.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeProviders.map(provider => (
              <ProviderCard 
                key={provider.id} 
                provider={provider} 
                onExit={() => handleRegisterExit(provider.id)} 
              />
            ))}
          </div>
        ) : (
          <div className="bg-[#111827]/50 border border-dashed border-[#1f2937] rounded-2xl p-12 text-center">
            <Truck className="w-12 h-12 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 font-medium">Nenhum prestador ativo.</p>
          </div>
        )}
      </section>

      {/* Historical Table (Desktop) */}
      <section className="hidden lg:block">
        <h3 className="text-lg font-bold text-white mb-4">Histórico de Manutenções</h3>
        <div className="bg-[#111827] border border-[#1f2937] rounded-2xl overflow-hidden overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-[#1f2937] bg-white/[0.02]">
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest text-center">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Empresa / Técnico</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Serviço</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Tempo na Obra</th>
                <th className="px-6 py-4 text-xs font-bold text-gray-500 uppercase tracking-widest text-right">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1f2937]">
              {providers.slice(0, 10).map(provider => (
                <tr key={provider.id} className="hover:bg-white/[0.01] transition-colors group">
                  <td className="px-6 py-4">
                    <div className={cn(
                      "mx-auto w-fit px-2 py-1 rounded text-[10px] font-bold uppercase tracking-widest border",
                      provider.status === 'dentro' ? "badge-dentro" : "badge-fora"
                    )}>
                      {provider.status}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-white uppercase group-hover:text-amber-500 transition-colors">{provider.empresa}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className="text-[10px] text-gray-400 uppercase font-medium">{provider.nome}</span>
                      <span className="text-gray-700">•</span>
                      <span className="text-[10px] text-gray-500 uppercase">{provider.documento}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-sm text-gray-300 uppercase">{provider.servico}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-xs text-gray-400 flex items-center gap-2">
                       <ArrowRight className="w-3 h-3 text-amber-500" /> 
                       {new Date(provider.entrada_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    {provider.saida_em && (
                      <p className="text-xs text-gray-500 flex items-center gap-2 mt-1">
                        <LogOut className="w-3 h-3 text-red-500/50" />
                        {new Date(provider.saida_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right">
                    {provider.status === 'dentro' && (
                      <button 
                        onClick={() => handleRegisterExit(provider.id)}
                        className="text-xs font-bold text-red-400 hover:text-red-300 transition-colors uppercase tracking-widest"
                      >
                        Encerrar Serviço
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
                <Truck className="w-6 h-6 text-amber-500" />
                Registrar Prestador
              </h3>
              <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-white transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={async (e) => {
              e.preventDefault()
              setIsSubmitting(true)
              const formData = new FormData(e.currentTarget)
              const { error } = await supabase.from('service_providers').insert({
                nome: formData.get('nome'),
                empresa: formData.get('empresa'),
                documento: formData.get('documento'),
                servico: formData.get('servico'),
                telefone: formData.get('telefone') || null,
                veiculo_placa: formData.get('placa') || null,
                status: 'dentro'
              })

              if (!error) {
                setShowModal(false)
                fetchProviders()
              }
              setIsSubmitting(false)
            }} className="space-y-6 uppercase">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputGroup label="Empresa" name="empresa" required placeholder="NOME DA EMPRESA" />
                <InputGroup label="Nome do Técnico" name="nome" required placeholder="RESPONSÁVEL" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputGroup label="Documento" name="documento" required placeholder="CPF/CNPJ" />
                <InputGroup label="Telefone" name="telefone" placeholder="(00) 00000-0000" />
              </div>
              <InputGroup label="Descrição do Serviço" name="servico" required placeholder="EX: REPARO ELÉTRICO NO SILO 2" />
              <InputGroup label="Placa do Veículo (Opcional)" name="placa" placeholder="DEF-5678" />

              <button 
                disabled={isSubmitting}
                className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold py-4 rounded-2xl shadow-lg transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isSubmitting ? 'REGISTRANDO...' : (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    AUTORIZAR SERVIÇO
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

function ProviderCard({ provider, onExit }: any) {
  const [isConfirming, setIsConfirming] = useState(false)

  return (
    <div className="bg-[#111827] border border-[#1f2937] rounded-3xl overflow-hidden hover:border-amber-500/30 transition-all duration-300 flex flex-col group animate-fade-in shadow-xl">
      <div className="p-6 flex-1 space-y-4">
        <div className="flex justify-between items-start">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500 border border-amber-500/20 group-hover:bg-amber-600 group-hover:text-white transition-colors duration-300">
            <Wrench className="w-6 h-6" />
          </div>
          <div className="flex flex-col items-end">
            <div className="badge-dentro px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest border mb-2 border-amber-500/30 text-amber-500 group-hover:bg-amber-600 group-hover:text-white group-hover:border-transparent transition-colors">
              Serviço em Andamento
            </div>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest flex items-center gap-1">
              <Clock className="w-3 h-3" /> 
              Início: {new Date(provider.entrada_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>

        <div>
          <h4 className="text-lg font-bold text-white uppercase group-hover:text-amber-500 transition-colors truncate">{provider.empresa}</h4>
          <div className="flex flex-col gap-1 mt-1">
             <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest flex items-center gap-2">
                <Building className="w-3 h-3" /> {provider.nome}
             </p>
             {provider.telefone && (
               <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest flex items-center gap-2">
                  <Phone className="w-3 h-3" /> {provider.telefone}
               </p>
             )}
          </div>
        </div>

        <div className="bg-white/[0.03] border border-white/5 rounded-2xl p-4">
           <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mb-1.5 flex items-center gap-2">
              <Wrench className="w-3 h-3 text-amber-500" /> Natureza do Serviço
           </p>
           <p className="text-sm text-gray-300 font-medium uppercase leading-relaxed">{provider.servico}</p>
        </div>

        {provider.veiculo_placa && (
          <div className="flex items-center gap-2 text-gray-400">
            <Car className="w-4 h-4" />
            <span className="text-xs font-bold uppercase tracking-widest">{provider.veiculo_placa}</span>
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
              Confirmar Finalização
            </button>
            <button 
              onClick={() => setIsConfirming(false)}
              className="flex-1 bg-gray-800 hover:bg-gray-700 text-white text-[10px] font-bold py-2 rounded-xl transition-all uppercase"
            >
              Voltar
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
        className="w-full bg-[#0a0f1e] border border-[#1f2937] rounded-xl py-3 px-4 text-white text-sm focus:outline-none focus:border-amber-600 focus:ring-1 focus:ring-amber-600 transition-all placeholder:text-gray-700"
        {...props}
      />
    </div>
  )
}
