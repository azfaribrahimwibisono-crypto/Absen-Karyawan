import React, { useState, useEffect } from 'react';
import { Search, Calendar as CalendarIcon, UserCheck, Clock, Filter, FileSpreadsheet } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { formatDate } from '../lib/utils';

export function EmployeeRecapPage() {
  const [attendance, setAttendance] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    fetchRecap();
  }, [dateFilter]);

  async function fetchRecap() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('employee_attendance')
        .select(`
          *,
          profiles (
            full_name,
            email,
            role
          )
        `)
        .eq('date', dateFilter)
        .order('check_in', { ascending: true });

      if (error) throw error;
      setAttendance(data || []);
    } catch (error) {
      console.error('Error fetching recap:', error);
    } finally {
      setLoading(false);
    }
  }

  const filteredAttendance = attendance.filter(a => 
    a.profiles?.full_name.toLowerCase().includes(search.toLowerCase()) || 
    a.profiles?.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-primary tracking-tight">Rekap Absensi Karyawan</h1>
          <p className="text-gray-500 mt-1">Laporan kehadiran seluruh staf dan guru.</p>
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
            placeholder="Cari nama karyawan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border rounded-2xl focus:ring-2 focus:ring-primary outline-none transition-all"
          />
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

      {/* Table */}
      <div className="bg-white rounded-3xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b">
                <th className="px-6 py-4 font-bold text-primary uppercase text-xs tracking-wider">Karyawan</th>
                <th className="px-6 py-4 font-bold text-primary uppercase text-xs tracking-wider">Role</th>
                <th className="px-6 py-4 font-bold text-primary uppercase text-xs tracking-wider">Check-In</th>
                <th className="px-6 py-4 font-bold text-primary uppercase text-xs tracking-wider">Check-Out</th>
                <th className="px-6 py-4 font-bold text-primary uppercase text-xs tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                [1, 2, 3].map(i => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={5} className="px-6 py-8 bg-gray-50/50"></td>
                  </tr>
                ))
              ) : filteredAttendance.length > 0 ? (
                filteredAttendance.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                          {item.profiles?.full_name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">{item.profiles?.full_name}</p>
                          <p className="text-sm text-gray-500">{item.profiles?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="capitalize text-sm font-medium text-gray-600">{item.profiles?.role}</span>
                    </td>
                    <td className="px-6 py-4 font-bold text-primary">{item.check_in || '--:--'}</td>
                    <td className="px-6 py-4 font-bold text-primary">{item.check_out || '--:--'}</td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        item.status === 'present' ? 'bg-green-100 text-green-700' : 
                        item.status === 'late' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {item.status === 'present' ? 'Hadir' : item.status === 'late' ? 'Terlambat' : 'Alpa'}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-gray-500 italic">
                    Tidak ada data absensi untuk tanggal {formatDate(dateFilter)}.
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
