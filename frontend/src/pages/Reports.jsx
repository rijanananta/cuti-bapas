import { useState, useEffect } from 'react';
import { 
  Download, 
  Filter, 
  ChevronDown, 
  Calendar, 
  User, 
  Search,
  FileSpreadsheet,
  FileText as FilePdf
} from 'lucide-react';
import api from '../api/axios';

export default function Reports() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState('');
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState('');

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    fetchReport();
  }, [month, selectedEmployee]);

  const fetchInitialData = async () => {
    try {
      const { data: empData } = await api.get('/employees');
      setEmployees(empData);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchReport = async () => {
    setLoading(true);
    try {
      const { data: reportData } = await api.get('/reports/leave', {
        params: { month, employee_id: selectedEmployee }
      });
      setData(reportData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleExport = (format) => {
    alert(`Fitur Export ke ${format} sedang disiapkan. Data yang diekspor adalah ${data.length} baris.`);
    // In production, windows.open or axios with blob
  };

  const months = [
    { v: '1', n: 'Januari' }, { v: '2', n: 'Februari' }, { v: '3', n: 'Maret' },
    { v: '4', n: 'April' }, { v: '5', n: 'Mei' }, { v: '6', n: 'Juni' },
    { v: '7', n: 'Juli' }, { v: '8', n: 'Agustus' }, { v: '9', n: 'September' },
    { v: '10', n: 'Oktober' }, { v: '11', n: 'November' }, { v: '12', n: 'Desember' }
  ];

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="bg-white border border-slate-200 p-12 rounded-[3.5rem] shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-primary-50 rounded-full -mr-40 -mt-40 opacity-40"></div>
        <div className="flex flex-col lg:flex-row gap-10 items-end justify-between relative z-10">
          <div className="space-y-6 flex-1">
            <div className="flex items-center gap-4 mb-2">
               <div className="p-3 bg-primary-800 rounded-2xl shadow-lg shadow-primary-900/20">
                  <Filter className="text-white w-5 h-5" />
               </div>
               <div>
                  <h3 className="text-xl font-black text-slate-900 tracking-tight">Parameter Laporan</h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Sesuaikan filter untuk arsip data</p>
               </div>
            </div>
            <div className="flex flex-col md:flex-row gap-6 w-full lg:w-auto">
            <div className="space-y-3 w-full md:w-64">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 px-1">
                <Calendar className="w-3.5 h-3.5 text-primary-800" /> Filter Periode Bulan
              </label>
              <div className="relative group">
                <select 
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  className="w-full bg-slate-50 border-2 border-slate-100 text-slate-900 rounded-2xl py-4 px-6 appearance-none focus:ring-8 focus:ring-primary-700/5 focus:border-primary-800 outline-none font-bold text-sm transition-all"
                >
                  <option value="">Seluruh Tahun</option>
                  {months.map(m => <option key={m.v} value={m.v}>{m.n}</option>)}
                </select>
                <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none group-focus-within:text-primary-800 transition-colors" />
              </div>
            </div>

            <div className="space-y-3 w-full md:w-72">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 px-1">
                <User className="w-3.5 h-3.5 text-primary-800" /> Filter Nama Pegawai
              </label>
              <div className="relative group">
                <select 
                  value={selectedEmployee}
                  onChange={(e) => setSelectedEmployee(e.target.value)}
                  className="w-full bg-slate-50 border-2 border-slate-100 text-slate-900 rounded-2xl py-4 px-6 appearance-none focus:ring-8 focus:ring-primary-700/5 focus:border-primary-800 outline-none font-bold text-sm transition-all"
                >
                  <option value="">Semua Pegawai</option>
                  {employees.map(emp => <option key={emp.id} value={emp.id}>{emp.nama}</option>)}
                </select>
                <ChevronDown className="absolute right-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none group-focus-within:text-primary-800 transition-colors" />
              </div>
            </div>
          </div>
        </div>

      <div className="flex gap-4 w-full lg:w-auto">
            <button 
              onClick={() => handleExport('EXCEL')}
              className="flex-1 lg:flex-none flex items-center justify-center gap-3 bg-white hover:bg-emerald-50 border-2 border-slate-100 hover:border-emerald-200 text-emerald-600 px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all active:scale-95 shadow-sm"
            >
              <FileSpreadsheet className="w-5 h-5" />
              Format Excel
            </button>
            <button 
              onClick={() => handleExport('PDF')}
              className="flex-1 lg:flex-none flex items-center justify-center gap-3 bg-primary-800 hover:bg-primary-900 text-white px-8 py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all active:scale-95 shadow-xl shadow-primary-900/20"
            >
              <FilePdf className="w-5 h-5" />
              Unduh PDF
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-[3rem] overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50">
              <tr className="text-slate-400 text-[10px] font-black uppercase tracking-[0.2em] border-b border-slate-100">
                <th className="px-10 py-8">Detail Pegawai</th>
                <th className="px-10 py-8">Masa Pelaksanaan</th>
                <th className="px-10 py-8">Kategori Cuti</th>
                <th className="px-10 py-8">Alasan Pengajuan</th>
                <th className="px-10 py-8">Status Akhir</th>
              </tr>
            </thead>
            <tbody className="text-slate-600 divide-y divide-slate-50">
              {loading ? (
                 <tr><td colSpan="5" className="px-10 py-32 text-center text-slate-300 font-black uppercase tracking-[0.3em] italic animate-pulse">Sinkronisasi Data...</td></tr>
              ) : data.length === 0 ? (
                 <tr><td colSpan="5" className="px-10 py-32 text-center text-slate-300 font-bold italic">Tidak ditemukan arsip untuk kriteria ini</td></tr>
              ) : data.map((item) => (
                <tr key={item.id} className="hover:bg-primary-50/20 transition-colors group">
                  <td className="px-10 py-8">
                    <div className="font-black text-slate-900 mb-1">{item.employee?.nama}</div>
                    <div className="text-[10px] font-mono font-bold text-primary-700 bg-primary-50 px-2 py-0.5 rounded w-fit uppercase tracking-widest">{item.employee?.nip}</div>
                  </td>
                  <td className="px-10 py-8">
                    <div className="text-sm font-black text-slate-800">{item.tanggal_mulai}</div>
                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">s/d {item.tanggal_selesai}</div>
                  </td>
                  <td className="px-10 py-8">
                    <span className="text-xs font-black text-slate-900 uppercase tracking-tight bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">{item.jenis_cuti}</span>
                  </td>
                  <td className="px-10 py-8">
                    <div className="text-xs text-slate-500 max-w-xs line-clamp-2 italic font-medium">“{item.alasan}”</div>
                  </td>
                  <td className="px-10 py-8">
                    <div className={`text-[10px] font-black uppercase tracking-widest px-4 py-1.5 rounded-full border w-fit shadow-sm ${
                      item.status === 'approved' ? 'bg-primary-900/10 text-primary-800 border-primary-900/20' : 
                      item.status === 'rejected' ? 'bg-accent-500/10 text-accent-700 border-accent-500/20' : 
                      'bg-slate-100 text-slate-400 border-slate-200'
                    }`}>
                      {item.status === 'pending' ? 'Tunda' : item.status}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

