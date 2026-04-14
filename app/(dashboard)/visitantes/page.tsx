'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { 
  Users, 
  Plus, 
  Search, 
  X, 
  Clock, 
  MapPin, 
  Car, 
  LogOut,
  CheckCircle2,
  Filter,
  Trash2,
  Pencil,
  ShieldCheck,
  Send,
  MessageSquareShare
} from 'lucide-react'
import { cn } from '@/lib/utils'

export default function VisitantesPage() {
  const [visitors, setVisitors] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [editingVisitor, setEditingVisitor] = useState<any>(null)
  const [showAuthModal, setShowAuthModal] = useState<any>(null)
  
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

  const handleDelete = async (id: string) => {
    if (confirm('Deseja realmente excluir este registro?')) {
      const { error } = await supabase.from('visitors').delete().eq('id', id)
      if (!error) fetchVisitors()
    }
  }

  const handleSendRequest = (visitor: any) => {
    const msg = `*PORTARIA FAZENDA - PEDIDO DE LIBERAÇÃO*%0A%0A*Vistante:* ${visitor.nome}%0A*Doc:* ${visitor.documento}%0A*Motivo:* ${visitor.motivo}%0A*Destino:* ${visitor.destino}%0A*Veículo:* ${visitor.veiculo_placa || 'A PÉ'}%0A*Entrada:* ${new Date(visitor.entrada_em).toLocaleString()}%0A%0A*Aguardando sua autorização para liberar.*`
    const url = `https://wa.me/5519999715799?text=${msg}`
    window.open(url, '_blank')
  }

  const handleSaveAuth = async (visitor: any, authorizer: string) => {
    const { error } = await supabase
      .from('visitors')
      .update({ liberado_por: authorizer.toUpperCase() })
      .eq('id', visitor.id)
    
    if (!error) {
      fetchVisitors()
      setShowAuthModal(null)
    }
  }

  const activeVisitors = visitors.filter(v => v.status === 'dentro')

  return (
    <div className="space-y-10 animate-fade-in pb-20 lg:pb-0 uppercase">
      {/* Header Section */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
             <Users className="w-4 h-4 text-brand-primary" />
             <span className="text-[10px] font-black text-zinc-400 tracking-[0.2em] uppercase">Controle de Acesso</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight">Visitantes</h2>
        </div>
        
        <button 
          onClick={() => { setEditingVisitor(null); setShowModal(true) }}
          className="flex items-center justify-center gap-2 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold py-4 px-8 rounded-2xl shadow-xl transition-all active:scale-95 group"
        >
          <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" />
          <span>NOVO CADASTRO</span>
        </button>
      </div>

      {/* Stats Quick View */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 p-6 rounded-[2rem] shadow-sm">
          <p className="text-[10px] font-black text-zinc-400 tracking-widest mb-1">NO LOCAL</p>
          <div className="flex items-center gap-2">
             <h4 className="text-2xl font-black">{activeVisitors.length}</h4>
             <div className="w-2 h-2 rounded-full bg-brand-primary animate-pulse" />
          </div>
        </div>
        <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 p-6 rounded-[2rem] shadow-sm">
          <p className="text-[10px] font-black text-zinc-400 tracking-widest mb-1">HOJE</p>
          <h4 className="text-2xl font-black">{visitors.length}</h4>
        </div>
      </div>

      {/* Active Grid */}
      <section>
        <div className="flex items-center justify-between mb-6">
           <h3 className="text-sm font-black text-zinc-400 tracking-widest">VISITANTES NO PÁTIO</h3>
           <div className="flex items-center gap-4">
              <div className="relative hidden md:block">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
                 <input className="bg-zinc-100 dark:bg-zinc-900 border-none rounded-xl py-2 pl-10 pr-4 text-[10px] font-bold outline-none w-64 uppercase" placeholder="BUSCAR VISITANTE..." />
              </div>
           </div>
        </div>
        
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => <div key={i} className="h-64 bg-zinc-100 dark:bg-zinc-900 rounded-[2rem] animate-pulse" />)}
          </div>
        ) : activeVisitors.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {activeVisitors.map(visitor => (
              <VisitorCard 
                key={visitor.id} 
                visitor={visitor} 
                onExit={() => handleRegisterExit(visitor.id)}
                onEdit={() => { setEditingVisitor(visitor); setShowModal(true) }}
                onDelete={() => handleDelete(visitor.id)}
                onSendRequest={() => handleSendRequest(visitor)}
                onRecordAuth={() => setShowAuthModal(visitor)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 rounded-[2rem] p-20 text-center border-dashed">
            <Users className="w-16 h-16 text-zinc-200 dark:text-zinc-800 mx-auto mb-4" />
            <p className="text-zinc-400 font-bold uppercase tracking-widest">Pátio limpo: Sem visitantes</p>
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
                   {editingVisitor ? 'EDITAR DADOS' : 'REGISTRAR VISITANTE'}
                 </h3>
                 <p className="text-sm text-zinc-500 font-medium normal-case">Preencha os dados básicos para o registro inicial.</p>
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
                documento: formData.get('documento'),
                motivo: formData.get('motivo'),
                destino: formData.get('destino'),
                veiculo_placa: formData.get('placa') || null,
                status: 'dentro'
              }

              const { error } = editingVisitor 
                ? await supabase.from('visitors').update(payload).eq('id', editingVisitor.id)
                : await supabase.from('visitors').insert(payload)

              if (!error) {
                setShowModal(false)
                setEditingVisitor(null)
                fetchVisitors()
              }
              setIsSubmitting(false)
            }} className="space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <InputGroup label="Nome Completo" name="nome" defaultValue={editingVisitor?.nome} required />
                <InputGroup label="RG / CPF" name="documento" defaultValue={editingVisitor?.documento} required placeholder="000.000.000-00" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <InputGroup label="Motivo da Visita" name="motivo" defaultValue={editingVisitor?.motivo} required placeholder="EX: REUNIÃO" />
                <InputGroup label="Destino (Falar com)" name="destino" defaultValue={editingVisitor?.destino} required placeholder="EX: ESCRITÓRIO" />
              </div>
              <InputGroup label="Placa Veículo" name="placa" defaultValue={editingVisitor?.veiculo_placa} placeholder="ABC-1234" />

              <button 
                disabled={isSubmitting}
                className="w-full bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 font-bold py-5 rounded-[1.5rem] shadow-xl transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-3"
              >
                {isSubmitting ? 'PROCESSANDO...' : (
                  <>
                    <CheckCircle2 className="w-5 h-5" />
                    {editingVisitor ? 'SALVAR ALTERAÇÕES' : 'CADASTRAR E IR PARA PÁTIO'}
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Liberação (Onde preenche quem liberou) */}
      {showAuthModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-zinc-900/60 backdrop-blur-sm" onClick={() => setShowAuthModal(null)} />
          <div className="relative w-full max-w-md bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 rounded-[2.5rem] p-10 animate-fade-in text-center">
             <div className="w-16 h-16 rounded-2xl bg-brand-primary/10 flex items-center justify-center mx-auto mb-6 text-brand-primary">
                <ShieldCheck className="w-8 h-8" />
             </div>
             <h3 className="text-xl font-black mb-2">REGISTRAR LIBERAÇÃO</h3>
             <p className="text-xs text-zinc-500 font-medium normal-case mb-8">Agora que você recebeu a confirmação no WhatsApp, informe quem da administração liberou a entrada de <strong>{showAuthModal.nome}</strong>.</p>
             
             <form onSubmit={(e) => {
               e.preventDefault()
               const authorizer = new FormData(e.currentTarget).get('quem') as string
               handleSaveAuth(showAuthModal, authorizer)
             }} className="space-y-4">
                <InputGroup label="Quem da Adm. liberou?" name="quem" required placeholder="NOME DE QUEM AUTORIZOU" />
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

function VisitorCard({ visitor, onExit, onEdit, onDelete, onSendRequest, onRecordAuth }: any) {
  const [isConfirming, setIsConfirming] = useState(false)

  return (
    <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-900 rounded-[2rem] overflow-hidden hover:border-zinc-400 dark:hover:border-zinc-700 transition-all duration-300 flex flex-col group animate-fade-in shadow-sm hover:shadow-xl relative">
      <div className="p-8 flex-1 space-y-6">
        <div className="flex justify-between items-start">
          <div className="w-14 h-14 rounded-2xl bg-zinc-50 dark:bg-zinc-900 flex items-center justify-center text-zinc-400 border border-zinc-100 dark:border-zinc-800 transition-all group-hover:bg-brand-primary group-hover:text-white group-hover:border-brand-primary/20">
            <Users className="w-6 h-6" />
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
               {new Date(visitor.entrada_em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
             </p>
          </div>
        </div>

        <div>
           <span className="text-[8px] font-black text-zinc-400 tracking-widest uppercase">Visitante</span>
           <h4 className="text-xl font-black text-zinc-900 dark:text-zinc-100 truncate group-hover:text-brand-primary transition-colors">{visitor.nome}</h4>
           <div className="flex items-center justify-between mt-1">
              <p className="text-xs text-zinc-500 font-medium">{visitor.documento}</p>
              {visitor.liberado_por ? (
                <div className="flex items-center gap-1 text-[10px] font-black text-brand-primary bg-brand-primary/10 px-2 py-1 rounded-lg">
                   <CheckCircle2 className="w-3 h-3" /> LIBERADO POR: {visitor.liberado_por}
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

        <div className="grid grid-cols-1 gap-3 pt-4 border-t border-zinc-100 dark:border-zinc-900">
           <div>
              <p className="text-[9px] font-black text-zinc-400 tracking-widest uppercase mb-1">Motivo / Destino</p>
              <p className="text-xs font-bold truncate">{visitor.motivo} → {visitor.destino}</p>
           </div>
           {visitor.veiculo_placa && (
            <div className="flex items-center gap-2 py-1.5 px-3 bg-zinc-50 dark:bg-zinc-900 rounded-xl border border-zinc-100 dark:border-zinc-800 w-fit">
              <Car className="w-3.5 h-3.5 text-zinc-400" />
              <span className="text-[9px] font-black text-zinc-500 tracking-widest">{visitor.veiculo_placa}</span>
            </div>
          )}
        </div>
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
