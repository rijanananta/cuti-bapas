import { useState, useEffect } from 'react';
import { Check, X, MessageSquare, Clock, Calendar, User, ArrowRight } from 'lucide-react';
import api from '../api/axios';

export default function LeaveRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentAction, setCurrentAction] = useState({ type: '', req: null });
  const [note, setNote] = useState('');

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const { data } = await api.get('/leave-requests');
      setRequests(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAction = (type, req) => {
    setCurrentAction({ type, req });
    setNote('');
    setIsModalOpen(true);
  };

  const submitAction = async () => {
    try {
      const endpoint = currentAction.type === 'approve' ? 'approve' : 'reject';
      await api.post(`/leave-requests/${currentAction.req.id}/${endpoint}`, { keterangan_admin: note });
      setIsModalOpen(false);
      fetchRequests();
    } catch (err) {
      console.error(err);
      alert('Gagal memproses aksi');
    }
  };

  if (loading) return <div className="text-white">Loading data...</div>;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {requests.map((req) => (
          <div key={req.id} className="bg-white border border-slate-200 p-10 rounded-[2.5rem] shadow-sm hover:shadow-xl transition-all group relative overflow-hidden">
            {/* Status Indicator Bar */}
            <div className={`absolute left-0 top-0 bottom-0 w-2 ${
              req.status === 'approved' ? 'bg-primary-800' : req.status === 'rejected' ? 'bg-accent-600' : 'bg-slate-300'
            }`}></div>

            <div className="flex justify-between items-start mb-8 border-b border-slate-50 pb-8 relative z-10">
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 rounded-2xl bg-primary-900 flex items-center justify-center font-black text-xl text-white border-b-4 border-accent-500 shadow-xl group-hover:scale-105 transition-transform duration-500">
                  {req.employee?.nama.charAt(0)}
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900 tracking-tight leading-none">{req.employee?.nama}</h3>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="font-mono text-[10px] text-primary-700 font-bold bg-primary-50 px-2 py-0.5 rounded tracking-wider">{req.employee?.nip}</span>
                    <span className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{req.employee?.jabatan}</span>
                  </div>
                </div>
              </div>
              <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.1em] border shadow-sm ${
                req.status === 'approved' ? 'bg-primary-900/10 text-primary-800 border-primary-900/20' : 
                req.status === 'rejected' ? 'bg-accent-500/10 text-accent-700 border-accent-500/20' : 
                'bg-slate-100 text-slate-400 border-slate-200 animate-pulse'
              }`}>
                {req.status === 'pending' ? 'Menunggu' : req.status}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-8 mb-10 relative z-10">
              <div className="space-y-1">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-2">
                  <Calendar className="w-3.5 h-3.5 text-primary-800" /> Rentang Waktu
                </p>
                <div className="text-slate-900 font-black text-base italic bg-slate-50 p-4 rounded-2xl border border-slate-100">
                  {req.tanggal_mulai} <span className="text-accent-600 px-1">/</span> {req.tanggal_selesai}
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-2">
                  <User className="w-3.5 h-3.5 text-primary-800" /> Klasifikasi
                </p>
                <div className="text-slate-900 font-black text-base bg-slate-50 p-4 rounded-2xl border border-slate-100 uppercase tracking-tight">
                  {req.jenis_cuti}
                </div>
              </div>
            </div>

            <div className="mb-10 relative z-10">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 mb-3">
                <MessageSquare className="w-3.5 h-3.5 text-primary-800" /> Uraian Alasan
              </p>
              <div className="text-slate-600 text-sm font-medium leading-relaxed bg-slate-50/50 p-5 rounded-2xl border border-slate-100 border-l-4 border-l-accent-500 italic">
                "{req.alasan}"
              </div>
            </div>

            {req.status === 'pending' ? (
              <div className="flex gap-4 relative z-10 pt-2">
                <button 
                  onClick={() => handleAction('approve', req)}
                  className="flex-1 bg-primary-800 hover:bg-primary-900 text-white font-black py-4 rounded-2xl shadow-xl shadow-primary-900/20 transition-all flex items-center justify-center gap-3 group/btn hover:-translate-y-1"
                >
                  <Check className="w-5 h-5 group-hover/btn:scale-125 transition-transform" />
                  <span className="uppercase text-xs tracking-widest">Setujui Berkas</span>
                </button>
                <button 
                  onClick={() => handleAction('reject', req)}
                  className="flex-1 bg-white hover:bg-rose-50 text-slate-400 hover:text-rose-600 font-bold py-4 rounded-2xl border-2 border-slate-100 hover:border-rose-200 transition-all flex items-center justify-center gap-3 group/btn hover:-translate-y-1"
                >
                  <X className="w-5 h-5 group-hover/btn:scale-125 transition-transform" />
                  <span className="uppercase text-xs tracking-widest">Tolak</span>
                </button>
              </div>
            ) : (
              <div className="bg-primary-50/50 border border-primary-100 p-5 rounded-2xl relative z-10 flex gap-4 items-start">
                 <div className="p-2 bg-primary-800 rounded-lg shrink-0">
                    <MessageSquare className="text-white w-4 h-4" />
                 </div>
                 <div>
                    <p className="text-[10px] font-black text-primary-800 uppercase tracking-[0.2em] mb-1">Catatan Verifikator</p>
                    <p className="text-sm text-slate-700 font-semibold">{req.keterangan_admin || 'Tidak ada catatan khusus.'}</p>
                 </div>
              </div>
            )}
          </div>
        ))}

        {requests.length === 0 && (
          <div className="col-span-full h-96 flex flex-col items-center justify-center bg-white rounded-[3rem] border-2 border-dashed border-slate-200">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
               <Clock className="w-10 h-10 text-slate-300" />
            </div>
            <p className="text-slate-400 text-lg font-black uppercase tracking-[0.2em]">Antrean Kosong</p>
          </div>
        )}
      </div>

      {/* Action Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-primary-950/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="bg-white border border-slate-200 w-full max-w-lg rounded-[3rem] shadow-2xl relative z-10 p-12 animate-in fade-in zoom-in duration-300">
            <div className="text-center mb-10">
              <div className={`w-24 h-24 rounded-[2rem] mx-auto flex items-center justify-center mb-8 shadow-2xl transform rotate-6 ${
                currentAction.type === 'approve' ? 'bg-primary-800 shadow-primary-900/40' : 'bg-rose-600 shadow-rose-600/40'
              }`}>
                {currentAction.type === 'approve' ? <Check className="text-white w-12 h-12" /> : <X className="text-white w-12 h-12" />}
              </div>
              <h3 className="text-2xl font-black text-slate-900 tracking-tight uppercase">
                {currentAction.type === 'approve' ? 'Konfirmasi Persetujuan' : 'Penolakan Berkas'}
              </h3>
              <p className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-widest underline decoration-accent-500 decoration-2 underline-offset-4">Pegawai: {currentAction.req?.employee?.nama}</p>
            </div>

            <div className="space-y-8">
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-3 ml-1">Berikan Catatan Resmi (Opsional)</label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  className="w-full bg-slate-50 border-2 border-slate-100 text-slate-900 rounded-[2rem] p-6 focus:ring-8 focus:ring-primary-700/5 focus:border-primary-800 outline-none h-40 transition-all resize-none font-bold text-sm placeholder:text-slate-300"
                  placeholder="Contoh: Lampirkan surat keterangan jika masa cuti diperpanjang..."
                ></textarea>
              </div>

              <div className="flex gap-4">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-8 py-5 rounded-2xl font-black text-[10px] uppercase tracking-widest bg-slate-50 text-slate-400 hover:bg-slate-100 transition-all"
                >
                  Batalkan
                </button>
                <button
                  onClick={submitAction}
                  className={`flex-1 px-8 py-5 rounded-2xl font-black text-[10px] uppercase tracking-widest text-white shadow-xl transition-all flex items-center justify-center gap-3 ${
                    currentAction.type === 'approve' ? 'bg-primary-800 shadow-primary-900/40 hover:bg-primary-900' : 'bg-rose-600 shadow-rose-600/40 hover:bg-rose-700'
                  }`}
                >
                  Eksekusi Aksi
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[9px] text-center text-primary-900 font-black uppercase tracking-[0.2em] opacity-40">System will trigger Telegram Push Notification</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
