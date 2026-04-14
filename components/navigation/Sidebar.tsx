'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  BarChart3, 
  Users, 
  Wrench, 
  ClipboardCheck, 
  History, 
  Settings, 
  Building2, 
  UserPlus, 
  LogOut,
  LayoutDashboard,
  ChevronRight,
  ShieldCheck,
  Truck
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

interface SidebarProps {
  role: 'admin' | 'porteiro'
}

const Sidebar = ({ role }: SidebarProps) => {
  const pathname = usePathname()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  const menuItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Visitantes', icon: Users, path: '/visitantes' },
    { name: 'Prestadores', icon: Wrench, path: '/prestadores' },
    { name: 'Entradas & Saídas', icon: Truck, path: '/entradas-saidas' },
  ]

  const harvestItems = [
    { name: 'Chamada Diária', icon: ClipboardCheck, path: '/colheita/chamada' },
    { name: 'Acesso de Turmas', icon: History, path: '/colheita/turmas-acesso' },
  ]

  const adminItems = [
    { name: 'Empresas', icon: Building2, path: '/colheita/empresas' },
    { name: 'Turmas', icon: Users, path: '/colheita/turmas' },
    { name: 'Colhedores', icon: UserPlus, path: '/colheita/colhedores' },
    { name: 'Relatórios', icon: BarChart3, path: '/relatorios' },
    { name: 'Controles Internos', icon: Settings, path: '/controles' },
  ]

  const NavItem = ({ item }: { item: any }) => {
    const isActive = pathname === item.path
    return (
      <Link
        href={item.path}
        className={cn(
          "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
          isActive 
            ? "bg-green-600/10 text-green-500 border border-green-600/20" 
            : "text-gray-400 hover:text-white hover:bg-white/5 border border-transparent"
        )}
      >
        <item.icon className={cn("w-5 h-5", isActive ? "text-green-500" : "group-hover:text-white")} />
        <span className="font-medium">{item.name}</span>
        {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]" />}
      </Link>
    )
  }

  return (
    <aside className="hidden lg:flex flex-col w-72 h-screen fixed left-0 top-0 bg-[#0d1424] border-r border-[#1f2937] z-50 overflow-y-auto no-scrollbar">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="w-10 h-10 rounded-xl bg-green-600 flex items-center justify-center shadow-lg shadow-green-900/40">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-white font-bold leading-none">Portaria</h2>
            <span className="text-xs text-green-500 font-medium tracking-wider uppercase">Fazenda</span>
          </div>
        </div>

        <nav className="space-y-6">
          <div>
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest px-4 mb-3">Principal</p>
            <div className="space-y-1">
              {menuItems.map(item => <NavItem key={item.path} item={item} />)}
            </div>
          </div>

          <div>
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest px-4 mb-3">Colheita</p>
            <div className="space-y-1">
              {harvestItems.map(item => <NavItem key={item.path} item={item} />)}
            </div>
          </div>

          {role === 'admin' && (
            <div>
              <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest px-4 mb-3">Administração</p>
              <div className="space-y-1">
                {adminItems.map(item => <NavItem key={item.path} item={item} />)}
              </div>
            </div>
          )}
        </nav>
      </div>

      <div className="mt-auto p-6 border-t border-[#1f2937]">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-gray-400 hover:text-red-400 hover:bg-red-400/5 transition-all duration-200 group"
        >
          <LogOut className="w-5 h-5 group-hover:text-red-400" />
          <span className="font-medium">Sair do Sistema</span>
        </button>
      </div>
    </aside>
  )
}

export default Sidebar
