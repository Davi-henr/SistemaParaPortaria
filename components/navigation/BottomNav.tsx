'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  BarChart3, 
  Users, 
  ClipboardCheck, 
  Truck,
  LayoutDashboard,
  MoreHorizontal
} from 'lucide-react'
import { cn } from '@/lib/utils'

const BottomNav = () => {
  const pathname = usePathname()

  const navItems = [
    { name: 'Início', icon: LayoutDashboard, path: '/' },
    { name: 'Chamada', icon: ClipboardCheck, path: '/colheita/chamada' },
    { name: 'Entradas', icon: Truck, path: '/entradas-saidas' },
    { name: 'Relatórios', icon: BarChart3, path: '/relatorios' },
    { name: 'Opções', icon: MoreHorizontal, path: '/visitantes' }, // More logic could be added for a drawer
  ]

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-20 bg-[#0d1424]/90 backdrop-blur-xl border-t border-[#1f2937] px-4 pb-2 z-50 flex items-center justify-between">
      {navItems.map((item) => {
        const isActive = pathname === item.path
        return (
          <Link
            key={item.path}
            href={item.path}
            className={cn(
              "flex flex-col items-center justify-center gap-1.5 min-w-[64px] transition-all duration-200",
              isActive ? "text-green-500 scale-110" : "text-gray-500"
            )}
          >
            <item.icon className={cn("w-6 h-6", isActive && "drop-shadow-[0_0_8px_rgba(34,197,94,0.4)]")} />
            <span className="text-[10px] font-bold uppercase tracking-wider">{item.name}</span>
            {isActive && <div className="w-1 h-1 rounded-full bg-green-500 shadow-[0_0_4px_rgba(34,197,94,0.8)]" />}
          </Link>
        )
      })}
    </nav>
  )
}

export default BottomNav
