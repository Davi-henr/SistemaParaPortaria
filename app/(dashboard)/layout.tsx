import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Sidebar from '@/components/navigation/Sidebar'
import BottomNav from '@/components/navigation/BottomNav'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('nome, role')
    .eq('id', user.id)
    .single()

  if (!profile) {
    // If profile doesn't exist yet, we might want to redirect or show an error
    // But our trigger usually creates it. Let's just sign out if something is wrong.
    await supabase.auth.signOut()
    redirect('/login')
  }

  return (
    <div className="flex min-h-screen bg-[#0a0f1e]">
      {/* Desktop Sidebar */}
      <Sidebar role={profile.role} />

      {/* Main Content Area */}
      <main className="flex-1 lg:ml-72 pb-24 lg:pb-0">
        {/* Header - Mobile Only or Minimalist */}
        <header className="lg:hidden flex items-center justify-between px-6 py-4 border-b border-[#1f2937] bg-[#0d1424]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-green-600 flex items-center justify-center">
              <span className="text-white font-bold text-xs">P</span>
            </div>
            <h1 className="text-white font-bold text-sm tracking-tight uppercase">Portaria</h1>
          </div>
          <div className="flex items-center gap-3">
             <div className="text-right">
                <p className="text-xs text-white font-medium">{profile.nome}</p>
                <p className="text-[10px] text-green-500 font-bold uppercase">{profile.role}</p>
             </div>
          </div>
        </header>

        {/* Global Page Container */}
        <div className="p-6 lg:p-10 animate-fade-in max-w-7xl mx-auto w-full">
           {/* Top bar for desktop */}
           <div className="hidden lg:flex items-center justify-between mb-8">
              <div>
                <p className="text-gray-400 text-sm font-medium">Bem-vindo de volta,</p>
                <h2 className="text-2xl font-bold text-white tracking-tight">{profile.nome}</h2>
              </div>
              <div className="flex items-center gap-4">
                 <div className="h-10 w-10 rounded-full bg-green-600/20 border border-green-600/30 flex items-center justify-center text-green-500 font-bold">
                    {profile.nome.charAt(0).toUpperCase()}
                 </div>
              </div>
           </div>

          {children}
        </div>
      </main>

      {/* Mobile Navigation */}
      <BottomNav />
    </div>
  )
}
