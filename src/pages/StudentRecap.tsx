import React, { useState, useEffect } from 'react';
import { Search, Calendar as CalendarIcon, GraduationCap, Filter, FileSpreadsheet, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { formatDate } from '../lib/utils';

export function StudentRecapPage() {
  const [attendance, setAttendance] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);
  const [classFilter, setClassFilter] = useState('all');

  const classes = ['all', 'X', 'XI', 'XII'];

  useEffect(() => {
    fetchRecap();
  }, [dateFilter, classFilter]);

  async function fetchRecap() {
    setLoading(true);
    try {
      let query = supabase
        .from('student_attendance')
        .select(`
          *,
          students (
            name,
            nis,
            class,
            major
          )
        `)
        .eq('date', dateFilter);

      if (classFilter !== 'all') {
        // Filter by class needs to be handled carefully with joins
        // We'll filter client-side for simplicity in this demo or use a more complex query
      }

      const { data, error } = await query.order('created_at', { ascending: true });

      if (error) throw error;
      setAttendance(data || []);
    } catch (error) {
      console.error('Error fetching student recap:', error);
    } finally {
      setLoading(false);
    }
  }

  const filteredAttendance = attendance.filter(a => {
    const matchesSearch = a.students?.name.toLowerCase().includes(search.toLowerCase()) || 
                          a.students?.nis.includes(search);
    const matchesClass = classFilter === 'all' || a.students?.class === classFilter;
    return matchesSearch && matchesClass;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'present': return <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-[10px] font-bold uppercase tracking-wider">Hadir</span>;
      case 'sick': return <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-[10px] font-bold uppercase tracking-wider">Sakit</span>;
      case 'permission': return <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-[10px] font-bold uppercase tracking-wider">Izin</span>;
      case 'absent': return <span className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-[10px] font-bold uppercase tracking-wider">Alpa</span>;
      default: return null;
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-primary tracking-tight">Rekap Absensi Siswa</h1>
          <p className="text-gray-500 mt-1">Laporan kehadiran harian siswa SMK Prima Unggul.</p>
        </div>
        <button className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-2xl font-bold shadow-xl shadow-green-600/20 hover:bg-green-700 transition-all">
          <FileSpreadsheet size={20} />
          Export Excel
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white p-6 rounded-3xl border shadow-sm flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Cari nama atau NIS siswa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border rounded-2xl focus:ring-2 focus:ring-primary outline-none transition-all"
          />
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter size={20} className="text-gray-400" />
            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="px-4 py-3 border rounded-2xl focus:ring-2 focus:ring-primary outline-none bg-white font-medium"
            >
              {classes.map(c => (
                <option key={c} value={c}>Kelas {c === 'all' ? 'Semua' : c}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <CalendarIcon size={20} className="text-gray-400" />
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-4 py-3 border rounded-2xl focus:ring-2 focus:ring-primary outline-none bg-white font-medium"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-3xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b">
                <th className="px-6 py-4 font-bold text-primary uppercase text-xs tracking-wider">Siswa</th>
                <th className="px-6 py-4 font-bold text-primary uppercase text-xs tracking-wider">Kelas / Jurusan</th>
                <th className="px-6 py-4 font-bold text-primary uppercase text-xs tracking-wider text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                [1, 2, 3].map(i => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={3} className="px-6 py-8 bg-gray-50/50"></td>
                  </tr>
                ))
              ) : filteredAttendance.length > 0 ? (
                filteredAttendance.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                          {item.students?.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">{item.students?.name}</p>
                          <p className="text-sm text-gray-500">NIS: {item.students?.nis}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold uppercase tracking-wider">
                        {item.students?.class} - {item.students?.major}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {getStatusBadge(item.status)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="px-6 py-12 text-center text-gray-500 italic">
                    Tidak ada data absensi siswa untuk tanggal {formatDate(dateFilter)}.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
