"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useMiraiStore } from "@/lib/store"
import { useEffect } from "react"
import { useAuth } from "@/components/auth/AuthContext"

export default function Sidebar() {
  const pathname = usePathname()
  const { isSidebarOpen, setSidebarOpen } = useMiraiStore()
  const { profile, user } = useAuth()

  const derivedUsername = profile?.email 
    ? profile.email.split('@')[0] 
    : (user?.email?.split('@')[0] || 'thejaswi')

  const navigation = [
    { name: "Dashboard", href: "/dashboard", icon: "hub" },
    { name: "Public Profile", href: `/profile/${derivedUsername}`, icon: "account_circle" },
    { name: "Opportunities", href: "/opportunities", icon: "rocket_launch" },
    { name: "Mirai Labs", href: "/labs", icon: "biotech" },
    { name: "Grooming Lab", href: "/grooming", icon: "record_voice_over" },
    { name: "Studio", href: "/studio", icon: "terminal" }
  ]

  // Close sidebar automatically when navigating to a feature
  useEffect(() => {
    setSidebarOpen(false)
  }, [pathname, setSidebarOpen])

  return (
    <>
      {/* Backdrop for clicking outside */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm hidden lg:block" 
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside 
        className={`absolute left-0 top-0 z-50 flex-col flex-shrink-0 h-full py-gutter bg-surface-container-lowest/95 backdrop-blur-2xl border-r border-outline-variant/20 w-64 hidden lg:flex transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isSidebarOpen ? "translate-x-0 shadow-[20px_0_40px_rgba(0,0,0,0.5)]" : "-translate-x-full"
        }`}
      >
        <div className="px-6 mb-8 mt-4 flex items-center justify-between">
          <div className="flex items-center">
            {/* Geek Graphic: Rotating Core */}
            <div className="relative w-10 h-10 flex items-center justify-center mr-4 shrink-0">
              <div className="absolute inset-0 border border-primary-fixed-dim/40 rounded-sm rotate-45 animate-[spin_6s_linear_infinite]" />
              <div className="absolute inset-1 border border-secondary/30 rounded-full -rotate-45 animate-[spin_4s_linear_infinite_reverse]" />
              <div className="absolute inset-2 border border-primary-container/20 rotate-12 animate-[spin_8s_linear_infinite]" />
              <div className="w-1.5 h-1.5 bg-primary-fixed-dim rounded-full shadow-[0_0_8px_2px_#00dce5] flicker" />
            </div>
            <div>
              <h2 className="font-headline-lg text-primary text-xl font-black tracking-tight glitch-text">NEURAL CENTER</h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse shadow-[0_0_5px_#22c55e]" />
                <p className="font-label-caps text-[9px] text-secondary tracking-[0.2em]">SYS.ACTIVE // V 1.0.4</p>
              </div>
            </div>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="p-1 hover:bg-white/10 rounded-md text-on-surface-variant hover:text-white transition-colors">
            <span className="material-symbols-outlined text-sm">close</span>
          </button>
        </div>
        <nav className="flex-1 flex flex-col gap-1 px-3">
          {navigation.map((item) => {
            const isActive = pathname.startsWith(item.href)
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-4 px-4 py-3 rounded-xl font-label-caps text-label-caps transition-all duration-300 ${
                  isActive 
                    ? "bg-primary-fixed/10 text-primary-fixed-dim shadow-[inset_2px_0_0_var(--neural-cyan)]" 
                    : "text-on-surface-variant/60 hover:bg-white/5 hover:text-white"
                }`}
              >
                <span className="material-symbols-outlined">{item.icon}</span> {item.name}
              </Link>
            )
          })}
        </nav>
        <div className="mt-auto px-6 space-y-4">
          <button className="w-full py-3 bg-gradient-to-r from-primary-fixed-dim to-primary-container text-on-primary-fixed font-label-caps text-label-caps tracking-widest rounded-sm hover:brightness-110 active:scale-95 transition-all">
            SYNC CORE
          </button>
          <div className="flex flex-col gap-2 pt-4 border-t border-outline-variant/20 pb-4">
            <a className="flex items-center gap-2 text-on-surface-variant/60 hover:text-primary text-[10px] font-label-caps" href="#">
              <span className="material-symbols-outlined text-sm">menu_book</span> Docs
            </a>
            <a className="flex items-center gap-2 text-on-surface-variant/60 hover:text-primary text-[10px] font-label-caps" href="#">
              <span className="material-symbols-outlined text-sm">contact_support</span> Support
            </a>
          </div>
        </div>
      </aside>

      {/* Mobile Navigation (Bottom Bar) */}
      <nav className="lg:hidden fixed bottom-0 left-0 w-full glass-panel h-16 flex items-center justify-around z-50">
        {navigation.map((item) => {
          const isActive = pathname.startsWith(item.href)
          return (
            <Link key={item.name} href={item.href}>
              <span className={`material-symbols-outlined ${isActive ? "text-primary-fixed-dim" : "text-on-surface-variant/60"}`} style={isActive ? {fontVariationSettings: "'FILL' 1"} : {}}>
                {item.icon}
              </span>
            </Link>
          )
        })}
      </nav>
    </>
  )
}

