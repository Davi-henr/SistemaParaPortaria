'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { 
  Truck, 
  Plus, 
  X, 
  Wrench, 
  Clock, 
  Car, 
  LogOut,
  CheckCircle2,
  Building,
  Filter,
  Trash2,
  Pencil,
  ShieldCheck,
  Search,
  MessageSquareShare
} from 'lucide-react'
import { cn } from '@/lib/utils'

export default function PrestadoresPage() {
  const [providers, setProviders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [editingProvider, setEditingProvider] = useState<any>(null)
  const [showAuthModal, setShowAuthModal] = useState<any>(null)
  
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

  const handleDelete = async (id: string) => {
    if (confirm('Deseja realmente excluir este serviço?')) {
      const { error } = await supabase.from('service_providers').delete().eq('id', id)
      if (!error) fetchProviders()
    }
  }

  const handleSendRequest = (provider: any) => {
    const msg = `*PORTARIA FAZENDA - PEDIDO DE LIBERAÇÃO DE SERVIÇO*%0A%0A*Empresa:* ${provider.empresa}%0A*Responsável:* ${provider.nome}%0A*Doc:* ${provider.documento}%0A*Serviço:* ${provider.servico}%0A*Veículo:* ${provider.veiculo_placa || 'A PÉ'}%0A*Entrada:* ${new Date(provider.entrada_em).toLocaleString()}%0A%0A*Aguardando sua autorização administrativa para liberar.*`
    const url = `https://wa.me/5519999715799?text=${msg}`
    window.open(url, '_blank')
  }

  const handleSaveAuth = async (provider: any, authorizer: string) => {
    const { error } = await supabase
      .from('service_providers')
      .update({ liberado_por: authorizer.toUpperCase() })
      .eq('id', provider.id)
    
    if (!error) {
      fetchProviders()
      setShowAuthModal(null)
    }
  }

  const activeProviders = providers.filter(v => v.status === 'dentro')

  return (
    <div className="space-y-10 animate-fade-in pb-20 lg:pb-0 uppercase">
       {/* Header Section */}
       <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
             <Wrench className="w-4 h-4 text-brand-primary" />
             <span className="text-[10px] font-black text-zinc-400 tracking-[0.2em] uppercase">Gestão de Serviços</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Prestadores</h2>
        </div>
        
        <button 
          onClick={() => { setEditingProvider(null); setShowModal(true) }}
          className="flex items-center justify-center gap-2 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold py-4 px-8 rounded-2xl shadow-xl transition-all active:scale-95 group"
        >
          <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
          <span>REGISTRAR SERVIÇO</span>
        </button>
      </div>

      {/* Stats Quick View */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 p-6 rounded-[2rem] shadow-sm">
          <p className="text-[10px] font-black text-zinc-400 tracking-widest mb-1">EM CAMPO</p>
          <div className="flex items-center gap-2">
             <h4 className="text-2xl font-black">{activeProviders.length}</h4>
             <div className="w-2 h-2 rounded-full bg-brand-primary animate-pulse" />
          </div>
        </div>
        <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 p-6 rounded-[2rem] shadow-sm">
          <p className="text-[10px] font-black text-zinc-400 tracking-widest mb-1">TOTAIS HOJE</p>
          <h4 className="text-2xl font-black">{providers.length}</h4>
        </div>
      </div>

      {/* Active Grid */}
      <section>
        <div className="flex items-center justify-between mb-6">
           <h3 className="text-sm font-black text-zinc-400 tracking-widest">SERVIÇOS EM ANDAMENTO</h3>
           <div className="flex items-center gap-4">
              <div className="relative hidden md:block">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
                 <input className="bg-zinc-100 dark:bg-zinc-900 border-none rounded-xl py-2 pl-10 pr-4 text-[10px] font-bold outline-none w-64 uppercase" placeholder="BUSCAR EQUIPE..." />
              </div>
           </div>
        </div>
        
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => <div key={i} className="h-64 bg-zinc-100 dark:bg-zinc-900 rounded-[2rem] animate-pulse" />)}
          </div>
        ) : activeProviders.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeProviders.map(provider => (
              <ProviderCard 
                key={provider.id} 
                provider={provider} 
                onExit={() => handleRegisterExit(provider.id)}
                onEdit={() => { setEditingProvider(provider); setShowModal(true) }}
                onDelete={() => handleDelete(provider.id)}
                onSendRequest={() => handleSendRequest(provider)}
                onRecordAuth={() => setShowAuthModal(provider)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 rounded-[2rem] p-20 text-center border-dashed">
            <Truck className="w-16 h-16 text-zinc-200 dark:text-zinc-800 mx-auto mb-4" />
            <p className="text-zinc-400 font-bold uppercase tracking-widest">Sem movimentação de serviço</p>
          </div>
        )}
      </section>

      {/* Modal - Cadastro Simples */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-white/60 dark:bg-zinc-950/80 backdrop-blur-md" onClick={() => setShowModal(false)} />
          <div className="relative w-full max-w-xl bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 rounded-[2.5rem] shadow-2xl p-10 animate-fade-in no-scrollbar overflow-y-auto max-h-[90vh]">
            <div className="flex items-center justify-between mb-10">
              <div>
                 <h3 className="text-2xl font-black flex items-center gap-3">
                   {editingProvider ? 'EDITAR SERVIÇO' : 'REGISTRAR SERVIÇO'}
                 </h3>
                 <p className="text-sm text-zinc-500 font-medium normal-case">Preencha os dados básicos da equipe de manutenção.</p>
              </div>
              <button onClick={() => setShowModal(false)} className="w-10 h-10 rounded-full bg-zinc-50 dark:bg-zinc-900 flex items-center justify-center text-zinc-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={async (e) => {
              e.preventDefault()
              setIsSubmitting(true)
              const formData = new FormData(e.currentTarget)
              const payload = {
                nome: formData.get('nome'),
                empresa: formData.get('empresa'),
                documento: formData.get('documento'),
                servico: formData.get('servico'),
                telefone: formData.get('telefone') || null,
                veiculo_placa: formData.get('placa') || null,
                status: 'dentro'
              }

              const { error } = editingProvider 
                ? await supabase.from('service_providers').update(payload).eq('id', editingProvider.id)
                : await supabase.from('service_providers').insert(payload)

              if (!error) {
                setShowModal(false)
                setEditingProvider(null)
                fetchProviders()
              }
              setIsSubmitting(false)
            }} className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <InputGroup label="Empresa" name="empresa" defaultValue={editingProvider?.empresa} required placeholder="NOME DA EMPRESA" />
                <InputGroup label="Responsável" name="nome" defaultValue={editingProvider?.nome} required placeholder="NOME DO TÉCNICO" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <InputGroup label="Documento (CNPJ/CPF)" name="documento" defaultValue={editingProvider?.documento} required placeholder="00.000.000/0000-00" />
                <InputGroup label="Contato" name="telefone" defaultValue={editingProvider?.telefone} placeholder="(00) 00000-0000" />
              </div>
              <InputGroup label="Descrição do Serviço" name="servico" defaultValue={editingProvider?.servico} required placeholder="EX: REPARO ELÉTRICO" />
              <InputGroup label="Placa Veículo" name="placa" defaultValue={editingProvider?.veiculo_placa} placeholder="ABC-1234" />

              <button 
                disabled={isSubmitting}
                className="w-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold py-5 rounded-[1.5rem] shadow-xl transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3"
              >
                {isSubmitting ? 'PROCESSANDO...' : (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    {editingProvider ? 'SALVAR ALTERAÇÕES' : 'CADASTRAR E IR PARA FILA'}
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Liberação */}
      {showAuthModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-zinc-900/60 backdrop-blur-sm" onClick={() => setShowAuthModal(null)} />
          <div className="relative w-full max-w-md bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 rounded-[2.5rem] p-10 animate-fade-in text-center">
             <div className="w-16 h-16 rounded-2xl bg-brand-primary/10 flex items-center justify-center mx-auto mb-6 text-brand-primary">
                <ShieldCheck className="w-8 h-8" />
             </div>
             <h3 className="text-xl font-black mb-2">REGISTRAR LIBERAÇÃO</h3>
             <p className="text-xs text-zinc-500 font-medium normal-case mb-8">Agora que a administração autorizou no WhatsApp, informe quem liberou a entrada da <strong>{showAuthModal.empresa}</strong>.</p>
             
             <form onSubmit={(e) => {
               e.preventDefault()
               const authorizer = new FormData(e.currentTarget).get('quem') as string
               handleSaveAuth(showAuthModal, authorizer)
             }} className="space-y-4">
                <InputGroup label="Quem da Adm. liberou?" name="quem" required placeholder="NOME DO RESPONSÁVEL" />
                <button className="w-full bg-brand-primary text-white font-black py-5 rounded-[1.25rem] flex items-center justify-center gap-3 shadow-xl active:scale-95 transition-all">
                   <ShieldCheck className="w-4 h-4" />
                   CONFIRMAR LIBERAÇÃO
                </button>
             </form>
          </div>
        </div>
      )}
    </div>
  )
}

function ProviderCard({ provider, onExit, onEdit, onDelete, onSendRequest, onRecordAuth }: any) {
  const [isConfirming, setIsConfirming] = useState(false)

  return (
    <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 rounded-[2rem] overflow-hidden hover:border-zinc-400 dark:hover:border-zinc-700 transition-all duration-300 flex flex-col group animate-fade-in shadow-sm hover:shadow-xl relative">
      <div className="p-8 flex-1 space-y-6">
        <div className="flex justify-between items-start">
          <div className="w-14 h-14 rounded-2xl bg-zinc-50 dark:bg-zinc-900 flex items-center justify-center text-zinc-400 border border-zinc-100 dark:border-zinc-800 transition-all group-hover:bg-brand-primary group-hover:text-white group-hover:border-brand-primary/20">
            <Wrench className="w-6 h-6" />
          </div>
          <div className="flex flex-col items-end gap-2">
             <div className="flex gap-2">
                <button onClick={onEdit} className="w-8 h-8 rounded-lg bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-brand-primary transition-all">
                   <Pencil className="w-3.5 h-3.5" />
                </button>
                <button onClick={onDelete} className="w-8 h-8 rounded-lg bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center text-zinc-400 hover:text-red-500 transition-all">
                   <Trash2 className="w-3.5 h-3.5" />
                </button>
             </div>
             <p className="text-[10px] text-zinc-400 font-black tracking-widest flex items-center gap-1">
               <Clock className="w-3 h-3" /> 
               {new Date(provider.entrada_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
             </p>
          </div>
        </div>

        <div>
           <span className="text-[8px] font-black text-zinc-400 tracking-widest uppercase">Empresa Prestadora</span>
           <h4 className="text-xl font-black text-zinc-900 dark:text-zinc-100 truncate group-hover:text-brand-primary transition-colors">{provider.empresa}</h4>
           <div className="flex items-center justify-between mt-1">
              <p className="text-xs text-zinc-500 font-bold flex items-center gap-2">
                <Building className="w-3 h-3" /> {provider.nome}
              </p>
              {provider.liberado_por ? (
                <div className="flex items-center gap-1 text-[10px] font-black text-brand-primary bg-brand-primary/10 px-2 py-1 rounded-lg">
                   <CheckCircle2 className="w-3 h-3" /> LIBERADO POR: {provider.liberado_por}
                </div>
              ) : (
                <span className="text-[8px] font-black text-red-500 bg-red-500/10 px-2 py-1 rounded-lg animate-pulse">AGUARDANDO LIBERAÇÃO</span>
              )}
           </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
           <button 
             onClick={onSendRequest}
             className="flex flex-col items-center justify-center p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800 hover:bg-brand-primary/5 hover:border-brand-primary transition-all group/btn"
           >
              <MessageSquareShare className="w-6 h-6 text-brand-primary mb-2" />
              <span className="text-[9px] font-black tracking-widest text-zinc-400 group-hover/btn:text-brand-primary">SOLICITAR VIA WHATSAPP</span>
           </button>
           <button 
             onClick={onRecordAuth}
             className="flex flex-col items-center justify-center p-5 rounded-2xl bg-zinc-50 dark:bg-zinc-900/50 border border-zinc-100 dark:border-zinc-800 hover:bg-zinc-900 dark:hover:bg-zinc-100 transition-all group/btn"
           >
              <ShieldCheck className="w-6 h-6 text-zinc-400 group-hover/btn:text-white dark:group-hover/btn:text-zinc-900 mb-2" />
              <span className="text-[9px] font-black tracking-widest text-zinc-400 group-hover/btn:text-white dark:group-hover/btn:text-zinc-900">REGISTRAR QUEM LIBEROU</span>
           </button>
        </div>

        <div className="bg-zinc-50 dark:bg-zinc-900/50 rounded-2xl p-5 border border-zinc-100 dark:border-zinc-800">
           <p className="text-[9px] font-black text-zinc-400 tracking-widest uppercase mb-1">Serviço</p>
           <p className="text-xs font-bold leading-relaxed">{provider.servico}</p>
        </div>

        {provider.veiculo_placa && (
          <div className="flex items-center gap-2 py-1 px-3 bg-white dark:bg-zinc-950 rounded-lg border border-zinc-100 dark:border-zinc-900 w-fit">
            <Car className="w-3 h-3 text-zinc-400" />
            <span className="text-[9px] font-black text-zinc-500 tracking-widest">{provider.veiculo_placa}</span>
          </div>
        )}
      </div>

      <div className="p-6 bg-zinc-50 dark:bg-zinc-900/50 border-t border-zinc-100 dark:border-zinc-900 mt-auto">
        {isConfirming ? (
          <div className="flex gap-2">
            <button 
              onClick={onExit}
              className="flex-1 bg-red-600 hover:bg-red-500 text-white text-[10px] font-black h-12 rounded-xl transition-all shadow-lg"
            >
              CONFIRMAR SAÍDA
            </button>
            <button 
              onClick={() => setIsConfirming(false)}
              className="flex-1 bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 text-[10px] font-black h-12 rounded-xl transition-all"
            >
              CANCELAR
            </button>
          </div>
        ) : (
          <button 
            onClick={() => setIsConfirming(true)}
            className="w-full flex items-center justify-center gap-3 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold h-14 rounded-2xl transition-all hover:shadow-xl active:scale-95 group/btn"
          >
            <LogOut className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
            <span className="text-xs font-black tracking-widest">REGISTRAR SAÍDA</span>
          </button>
        )}
      </div>
    </div>
  )
}

function InputGroup({ label, ...props }: any) {
  return (
    <div className="space-y-2">
      <label className="text-[9px] font-black text-zinc-400 tracking-widest px-1 uppercase">{label}</label>
      <input 
        className="w-full bg-zinc-50 dark:bg-zinc-900 border-none rounded-xl h-14 px-5 text-zinc-900 dark:text-zinc-100 text-sm focus:ring-2 focus:ring-brand-primary transition-all placeholder:text-zinc-300 dark:placeholder:text-zinc-700 font-medium"
        {...props}
      />
    </div>
  )
}
