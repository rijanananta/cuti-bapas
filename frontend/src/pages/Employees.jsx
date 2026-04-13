import { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, X, Check, UserPlus } from 'lucide-react';
import api from '../api/axios';

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [formData, setFormData] = useState({
    nip: '',
    nama: '',
    jabatan: '',
    bagian: '',
    telegram_id: ''
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      const { data } = await api.get('/employees');
      setEmployees(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (employee = null) => {
    if (employee) {
      setEditingEmployee(employee);
      setFormData(employee);
    } else {
      setEditingEmployee(null);
      setFormData({ nip: '', nama: '', jabatan: '', bagian: '', telegram_id: '' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingEmployee) {
        await api.put(`/employees/${editingEmployee.id}`, formData);
      } else {
        await api.post('/employees', formData);
      }
      setIsModalOpen(false);
      fetchEmployees();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan data');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Hapus data pegawai ini?')) {
      try {
        await api.delete(`/employees/${id}`);
        fetchEmployees();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const filteredEmployees = employees.filter(emp => 
    emp.nama.toLowerCase().includes(search.toLowerCase()) || 
    emp.nip.includes(search)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-6 justify-between items-center bg-white p-8 rounded-[2rem] border border-slate-200 shadow-sm">
        <div className="relative w-full md:w-96 group">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-primary-800 transition-colors" />
          <input
            type="text"
            placeholder="Cari NIP atau Nama..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-2xl py-4 pl-14 pr-6 focus:outline-none focus:ring-4 focus:ring-primary-800/5 focus:border-primary-800 transition-all font-medium"
          />
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="w-full md:w-auto bg-primary-800 hover:bg-primary-900 text-white px-8 py-4 rounded-2xl font-black flex items-center justify-center gap-3 shadow-xl shadow-primary-900/20 transition-all active:scale-[0.98] uppercase tracking-widest text-xs"
        >
          <UserPlus className="w-5 h-5" />
          Registrasi Pegawai
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-[2rem] overflow-hidden shadow-sm">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50 text-slate-500 text-[10px] uppercase font-black tracking-[0.2em] border-b border-slate-100">
              <th className="px-10 py-6">Identitas Pegawai</th>
              <th className="px-10 py-6">Jabatan & Penempatan</th>
              <th className="px-10 py-6">Telegram ID</th>
              <th className="px-10 py-6 text-right">Manajemen</th>
            </tr>
          </thead>
          <tbody className="text-slate-600 divide-y divide-slate-50">
            {filteredEmployees.map((emp) => (
              <tr key={emp.id} className="hover:bg-primary-50/20 transition-colors group">
                <td className="px-10 py-6">
                   <div className="font-black text-slate-900 text-base">{emp.nama}</div>
                   <div className="font-mono text-[10px] text-primary-700 font-bold bg-primary-50 px-2 py-0.5 rounded w-fit mt-1 tracking-wider">{emp.nip}</div>
                </td>
                <td className="px-10 py-6">
                  <div className="text-sm font-bold text-slate-800">{emp.jabatan}</div>
                  <div className="text-xs text-slate-400 uppercase tracking-widest font-black mt-0.5">{emp.bagian}</div>
                </td>
                <td className="px-10 py-6">
                  {emp.telegram_id ? (
                    <span className="flex items-center gap-2 text-[10px] text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full w-fit font-black uppercase tracking-widest border border-emerald-100">
                      <Check className="w-3 h-3" />
                      Aktif
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest bg-slate-100 px-3 py-1.5 rounded-full border border-slate-200">Non-Aktif</span>
                  )}
                </td>
                <td className="px-10 py-6 text-right">
                  <div className="flex justify-end gap-3 opacity-60 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => handleOpenModal(emp)}
                      className="p-3 rounded-xl bg-slate-50 text-slate-400 hover:text-primary-800 hover:bg-white hover:shadow-md border border-transparent hover:border-slate-200 transition-all"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => handleDelete(emp.id)}
                      className="p-3 rounded-xl bg-slate-50 text-slate-400 hover:text-rose-600 hover:bg-white hover:shadow-md border border-transparent hover:border-slate-200 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-primary-950/40 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="bg-white border border-slate-200 w-full max-w-lg rounded-[2.5rem] shadow-[0_25px_60px_rgba(0,0,0,0.15)] relative z-10 p-10 animate-in zoom-in duration-300">
            <div className="flex justify-between items-center mb-10">
              <div>
                <h3 className="text-2xl font-black text-slate-900 tracking-tight">{editingEmployee ? 'Koreksi Data' : 'Pegawai Baru'}</h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Informasi database pegawai</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="bg-slate-50 p-2 rounded-full hover:bg-rose-50 hover:text-rose-500 transition-colors">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-2 gap-5">
                <div className="col-span-1">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Nomor Induk Pegawai</label>
                  <input
                    type="text"
                    required
                    value={formData.nip}
                    onChange={(e) => setFormData({...formData, nip: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-2xl py-4 px-5 focus:ring-4 focus:ring-primary-700/5 focus:border-primary-800 outline-none font-medium transition-all"
                  />
                </div>
                <div className="col-span-1">
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">ID Telegram (Opsional)</label>
                  <input
                    type="text"
                    value={formData.telegram_id || ''}
                    onChange={(e) => setFormData({...formData, telegram_id: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-2xl py-4 px-5 focus:ring-4 focus:ring-primary-700/5 focus:border-primary-800 outline-none font-medium transition-all"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Nama Lengkap Sesuai SK</label>
                <input
                  type="text"
                  required
                  value={formData.nama}
                  onChange={(e) => setFormData({...formData, nama: e.target.value})}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-2xl py-4 px-5 focus:ring-4 focus:ring-primary-700/5 focus:border-primary-800 outline-none font-medium transition-all"
                />
              </div>
              <div className="grid grid-cols-2 gap-5">
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Jabatan Resmi</label>
                  <input
                    type="text"
                    required
                    value={formData.jabatan}
                    onChange={(e) => setFormData({...formData, jabatan: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-2xl py-4 px-5 focus:ring-4 focus:ring-primary-700/5 focus:border-primary-800 outline-none font-medium transition-all"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2 ml-1">Unit / Bagian Kerja</label>
                  <input
                    type="text"
                    required
                    value={formData.bagian}
                    onChange={(e) => setFormData({...formData, bagian: e.target.value})}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-2xl py-4 px-5 focus:ring-4 focus:ring-primary-700/5 focus:border-primary-800 outline-none font-medium transition-all"
                  />
                </div>
              </div>

              <div className="pt-8 flex gap-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest bg-slate-100 text-slate-400 hover:bg-slate-200 transition-all font-mono"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest bg-primary-800 text-white hover:bg-primary-900 shadow-xl shadow-primary-900/20 transition-all"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
