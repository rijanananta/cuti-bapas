import { useState, useEffect } from 'react';
import { 
  Users, 
  Clock, 
  CheckCircle, 
  XCircle,
  TrendingUp,
  ArrowRight
} from 'lucide-react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import api from '../api/axios';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
);

const StatCard = ({ title, value, icon: Icon, color, trend }) => (
  <div className="bg-white border border-slate-200 p-8 rounded-[2rem] hover:shadow-xl hover:shadow-primary-900/5 transition-all group relative overflow-hidden">
    <div className="absolute top-0 right-0 w-24 h-24 bg-slate-50 rounded-bl-[4rem] -mr-8 -mt-8 transition-transform group-hover:scale-110"></div>
    <div className="flex justify-between items-start mb-6 relative z-10">
      <div className={cn("p-4 rounded-2xl shadow-lg shadow-current/10", color)}>
        <Icon className="text-white w-7 h-7" />
      </div>
      {trend && (
        <span className="flex items-center gap-1.5 text-[10px] font-black text-emerald-600 bg-emerald-50 px-3 py-1 rounded-full uppercase tracking-widest border border-emerald-100">
          <TrendingUp className="w-3 h-3" />
          {trend}
        </span>
      )}
    </div>
    <div className="relative z-10">
      <h3 className="text-slate-500 font-bold text-xs uppercase tracking-[0.15em]">{title}</h3>
      <p className="text-4xl font-black text-slate-900 mt-2 tracking-tight">{value}</p>
    </div>
  </div>
);

function cn(...inputs) { return inputs.filter(Boolean).join(' '); }

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await api.get('/dashboard/stats');
      setStats(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-12 h-12 border-4 border-primary-100 border-t-primary-800 rounded-full animate-spin"></div>
    </div>
  );

  const chartData = {
    labels: ['Persetujuan', 'Ditolak', 'Menunggu'],
    datasets: [{
      label: 'Status Cuti',
      data: [stats?.total_approved || 0, stats?.total_rejected || 0, stats?.total_pending || 0],
      backgroundColor: ['#1e3a8a', '#ca8a04', '#cbd5e1'],
      borderWidth: 0,
      hoverOffset: 15
    }]
  };

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        <StatCard title="Total Pegawai" value={stats?.total_employees || 0} icon={Users} color="bg-primary-900 border-b-4 border-accent-500" />
        <StatCard title="Menunggu Konfirmasi" value={stats?.total_pending || 0} icon={Clock} color="bg-slate-700 border-b-4 border-accent-500" trend="+2 Berkas" />
        <StatCard title="Cuti Disetujui" value={stats?.total_approved || 0} icon={CheckCircle} color="bg-primary-800 border-b-4 border-accent-500" />
        <StatCard title="Cuti Ditolak" value={stats?.total_rejected || 0} icon={XCircle} color="bg-accent-600 border-b-4 border-primary-900" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 bg-white border border-slate-200 p-10 rounded-[2.5rem] shadow-sm">
          <div className="flex justify-between items-center mb-10 border-b border-slate-100 pb-6">
            <div>
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">Pengajuan Terkini</h3>
              <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Daftar berkas masuk terbaru</p>
            </div>
            <button className="bg-slate-50 hover:bg-primary-50 text-primary-800 px-5 py-2.5 rounded-2xl text-xs font-black uppercase tracking-widest border border-slate-200 transition-all flex items-center gap-2 group">
              Lihat Detail <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-slate-400 text-[10px] uppercase font-black tracking-[0.2em]">
                  <th className="pb-6">Nama Pegawai</th>
                  <th className="pb-6">Jenis Cuti</th>
                  <th className="pb-6">Rentang Waktu</th>
                  <th className="pb-6 text-right">Status Verifikasi</th>
                </tr>
              </thead>
              <tbody className="text-slate-600">
                {stats?.recent_requests?.map((req) => (
                  <tr key={req.id} className="group hover:bg-primary-50/30 transition-colors border-t border-slate-50">
                    <td className="py-6 font-bold text-slate-900">{req.employee?.nama}</td>
                    <td className="py-6"><span className="text-xs bg-slate-100 px-3 py-1 rounded-lg font-bold">{req.jenis_cuti}</span></td>
                    <td className="py-6 text-xs font-semibold text-slate-500">{req.tanggal_mulai} / {req.tanggal_selesai}</td>
                    <td className="py-6 text-right">
                      <span className={cn(
                        "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border",
                        req.status === 'approved' ? 'bg-primary-900/10 text-primary-800 border-primary-900/20' : 
                        req.status === 'rejected' ? 'bg-accent-500/10 text-accent-700 border-accent-500/20' : 'bg-slate-100 text-slate-500 border-slate-200 animate-pulse'
                      )}>
                        {req.status === 'pending' ? 'Tunda' : req.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white border border-slate-200 p-10 rounded-[2.5rem] flex flex-col items-center shadow-sm">
          <h3 className="text-xl font-black text-slate-900 mb-2 self-start tracking-tight">Alokasi Cuti</h3>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest self-start mb-10">Statistik persentase status</p>
          <div className="w-full aspect-square max-w-[220px] relative">
            <Doughnut 
              data={chartData} 
              options={{
                cutout: '82%',
                plugins: { legend: { display: false } },
                animation: { duration: 2000, easing: 'easeOutQuart' }
              }} 
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
               <span className="text-3xl font-black text-slate-900">{stats?.total_approved + stats?.total_rejected + stats?.total_pending}</span>
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Berkas</span>
            </div>
          </div>
          <div className="w-full mt-12 space-y-4">
            <LegendItem label="Telah Disetujui" value={stats?.total_approved} color="bg-primary-900" />
            <LegendItem label="Ditolak / Revisi" value={stats?.total_rejected} color="bg-accent-500" />
            <LegendItem label="Dalam Proses" value={stats?.total_pending} color="bg-slate-300" />
          </div>
        </div>
      </div>
    </div>
  );
}

const LegendItem = ({ label, value, color }) => (
  <div className="flex items-center justify-between border-b border-slate-50 pb-3 last:border-0">
    <div className="flex items-center gap-3">
      <div className={cn("w-2.5 h-2.5 rounded-full", color)}></div>
      <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">{label}</span>
    </div>
    <span className="text-sm font-black text-slate-900">{value}</span>
  </div>
);

