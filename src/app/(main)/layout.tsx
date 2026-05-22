import Sidebar from "@/components/layout/Sidebar"
import TopNavigation from "@/components/layout/TopNavigation"

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col h-screen w-full bg-background overflow-hidden relative">
      {/* Geek Graphics Background Elements */}
      <div className="absolute inset-0 z-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'linear-gradient(rgba(0, 220, 229, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 220, 229, 0.1) 1px, transparent 1px)', backgroundSize: '40px 40px', backgroundPosition: 'center center' }} />
      <div className="crt-overlay" />
      
      <TopNavigation />
      <div className="flex flex-1 overflow-hidden relative z-10">
        <Sidebar />
        <main className="flex-1 overflow-y-auto overflow-x-hidden relative z-10 scrollbar-hide">
          {children}
        </main>
      </div>
      <footer className="hidden lg:flex fixed bottom-0 w-full z-30 justify-between items-center px-margin-desktop py-unit text-[10px] uppercase opacity-50 font-data-mono text-outline bg-surface-dim border-t border-outline-variant/30 data-readout">
        <div>MIRAI NEURAL OS © 2124</div>
        <div className="flex gap-gutter">
          <a className="hover:text-tertiary-fixed transition-opacity" href="#">System Status</a>
          <a className="hover:text-tertiary-fixed transition-opacity" href="#">Security Protocol</a>
          <a className="hover:text-tertiary-fixed transition-opacity" href="#">Neural Privacy</a>
        </div>
      </footer>
    </div>
  )
}
