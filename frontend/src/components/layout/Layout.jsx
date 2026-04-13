import { Outlet, Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  FileText, 
  PieChart, 
  LogOut,
  Bell
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const SidebarItem = ({ to, icon: Icon, label, active }) => (
  <Link
    to={to}
    className={cn(
      "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
      active 
        ? "bg-primary-800 text-white shadow-lg shadow-primary-900/40 border-l-4 border-l-accent-500" 
        : "text-slate-400 hover:bg-white/5 hover:text-white"
    )}
  >
    <Icon className={cn("w-5 h-5", active ? "text-white" : "group-hover:scale-110 transition-transform")} />
    <span className="font-medium">{label}</span>
  </Link>
);

export default function Layout({ onLogout }) {
  const location = useLocation();

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {/* Sidebar */}
      <aside className="w-72 border-r border-slate-800 bg-[#0f172a] text-white p-6 flex flex-col fixed h-full shadow-2xl">
        <div className="flex flex-col items-center gap-3 mb-10 px-2 text-center">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-xl mb-2 overflow-hidden border-2 border-accent-500">
             {/* Logo placeholder - replace with actual image path if needed */}
             <FileText className="text-primary-800 w-10 h-10" />
          </div>
          <div>
            <h1 className="text-sm font-black text-white leading-tight uppercase tracking-tighter">Balai Pemasyarakatan</h1>
            <p className="text-[10px] text-accent-500 font-bold uppercase tracking-[0.2em]">Kelas I Pekanbaru</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1">
          <SidebarItem to="/" icon={LayoutDashboard} label="Dashboard" active={location.pathname === '/'} />
          <SidebarItem to="/employees" icon={Users} label="Data Pegawai" active={location.pathname === '/employees'} />
          <SidebarItem to="/leave-requests" icon={FileText} label="Persetujuan Cuti" active={location.pathname === '/leave-requests'} />
          <SidebarItem to="/reports" icon={PieChart} label="Laporan Statistik" active={location.pathname === '/reports'} />
        </nav>

        <div className="mt-auto pt-6 border-t border-slate-700">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-rose-500 hover:text-white transition-all duration-300 group"
          >
            <LogOut className="w-5 h-5 group-hover:rotate-180 transition-transform duration-500" />
            <span className="font-semibold text-sm">Keluar Sistem</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-72">
        {/* Header */}
        <header className="h-20 border-b border-slate-200 flex items-center justify-between px-10 sticky top-0 bg-white/80 backdrop-blur-md z-10 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-1 h-8 bg-primary-800 rounded-full"></div>
            <h2 className="text-lg font-black text-slate-800 uppercase tracking-tight">
              {location.pathname === '/' && 'Ringkasan Informasi'}
              {location.pathname === '/employees' && 'Manajemen Database Pegawai'}
              {location.pathname === '/leave-requests' && 'Panel Persetujuan Cuti'}
              {location.pathname === '/reports' && 'Laporan & Pengarsipan'}
            </h2>
          </div>
          
          <div className="flex items-center gap-6">
            <button className="relative text-slate-400 hover:text-primary-800 transition-colors p-2 hover:bg-primary-50 rounded-full">
              <Bell className="w-6 h-6" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="h-8 w-[1px] bg-slate-200"></div>
            <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 px-4 py-1.5 rounded-full">
              <div className="text-right">
                <p className="text-xs font-bold text-slate-900 leading-none">Admin Bapas</p>
                <p className="text-[10px] text-primary-700 font-bold uppercase mt-0.5">Administrator</p>
              </div>
              <div className="w-8 h-8 rounded-full bg-primary-800 flex items-center justify-center font-bold text-white text-xs shadow-md border-2 border-accent-500">
                A
              </div>
            </div>
          </div>
        </header>

        <div className="p-10 min-h-[calc(100vh-80px)]">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
