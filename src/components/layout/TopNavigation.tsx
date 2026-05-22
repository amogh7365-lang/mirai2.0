"use client"

import { useAuth } from "@/components/auth/AuthContext"
import { useMiraiStore } from "@/lib/store"
import Link from "next/link"

export default function TopNavigation() {
  const { profile, user, logout } = useAuth()
  const toggleSidebar = useMiraiStore(s => s.toggleSidebar)
  
  const derivedUsername = profile?.email 
    ? profile.email.split('@')[0] 
    : (user?.email?.split('@')[0] || 'thejaswi')

  return (
    <header className="w-full z-50 flex flex-shrink-0 justify-between items-center px-margin-desktop py-unit h-16 bg-surface/60 backdrop-blur-xl border-b border-outline-variant/30 shadow-[0_0_15px_rgba(0,220,229,0.1)] border-b-2 border-primary-fixed-dim/50 shadow-[0_0_20px_rgba(0,220,229,0.2)]">
      <div className="flex items-center gap-4">
        <button onClick={toggleSidebar} className="hidden lg:flex items-center justify-center p-2 rounded-lg hover:bg-white/5 transition-colors text-primary-fixed-dim hover:text-primary-fixed">
          <span className="material-symbols-outlined">menu</span>
        </button>
        <div className="font-display-xl text-headline-lg-mobile md:text-headline-lg tracking-tighter text-primary-fixed-dim">
          MIRAI 1.0
        </div>
      </div>
      <nav className="hidden md:flex gap-gutter items-center">
        <a className="font-label-caps text-label-caps text-on-surface-variant hover:text-primary-container transition-colors duration-500" href="#">Nodes</a>
        <a className="font-label-caps text-label-caps text-on-surface-variant hover:text-primary-container transition-colors duration-500" href="#">Systems</a>
        <a className="font-label-caps text-label-caps text-on-surface-variant hover:text-primary-container transition-colors duration-500" href="#">Sync</a>
      </nav>
      <div className="flex items-center gap-6">
        <div className="hidden md:flex items-center gap-4">
          <span className="material-symbols-outlined text-on-surface-variant hover:text-primary-container transition-colors cursor-pointer">account_tree</span>
          <span className="material-symbols-outlined text-on-surface-variant hover:text-primary-container transition-colors cursor-pointer">notifications</span>
          <Link href="/settings" className="flex items-center">
            <span className="material-symbols-outlined text-on-surface-variant hover:text-primary-container transition-colors cursor-pointer">settings</span>
          </Link>
          <button onClick={logout} className="flex items-center text-on-surface-variant hover:text-rose-450 transition-colors" title="Log Out">
            <span className="material-symbols-outlined">logout</span>
          </button>
        </div>
        <Link href={`/profile/${derivedUsername}`}>
          <div className="w-10 h-10 rounded-full border border-primary-fixed-dim/30 overflow-hidden bg-primary-fixed/20 flex items-center justify-center font-bold text-primary-fixed-dim hover:border-primary-fixed transition-all cursor-pointer">
            {profile?.displayName ? profile.displayName[0].toUpperCase() : (user?.email?.[0].toUpperCase() || 'A')}
          </div>
        </Link>
      </div>
    </header>
  )
}

