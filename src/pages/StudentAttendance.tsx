import React, { useState, useEffect } from 'react';
import { Search, GraduationCap, CheckCircle2, XCircle, Clock, Calendar as CalendarIcon, Filter, Save } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Student, StudentAttendance } from '../types';
import { formatDate } from '../lib/utils';

export function StudentAttendancePage() {
  const { user } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<Record<string, 'present' | 'absent' | 'sick' | 'permission'>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filterClass, setFilterClass] = useState('all');
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const classes = ['all', 'X', 'XI', 'XII'];

  useEffect(() => {
    fetchStudents();
    fetchTodayAttendance();
  }, []);

  async function fetchStudents() {
    try {
      const { data, error } = await supabase
        .from('students')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      setStudents(data || []);
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  }

  async function fetchTodayAttendance() {
    try {
      const today = new Date().toISOString().split('T')[0];
      const { data, error } = await supabase
        .from('student_attendance')
        .select('*')
        .eq('date', today);

      if (error) throw error;
      
      const attMap: Record<string, any> = {};
      data?.forEach(att => {
        attMap[att.student_id] = att.status;
      });
      setAttendance(attMap);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveAttendance() {
    if (!user) return;
    setSaving(true);
    setMessage(null);

    try {
      const today = new Date().toISOString().split('T')[0];
      const attendanceData = Object.entries(attendance).map(([studentId, status]) => ({
        student_id: studentId,
        date: today,
        status,
        marked_by: user.id
      }));

      // Upsert attendance
      const { error } = await supabase
        .from('student_attendance')
        .upsert(attendanceData, { onConflict: 'student_id,date' });

      if (error) throw error;
      setMessage({ type: 'success', text: 'Absensi siswa berhasil disimpan!' });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  }

  const filteredStudents = students.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(search.toLowerCase()) || s.nis.includes(search);
    const matchesClass = filterClass === 'all' || s.class === filterClass;
    return matchesSearch && matchesClass;
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-primary tracking-tight">Absensi Siswa</h1>
          <p className="text-gray-500 mt-1">Lakukan absensi harian untuk setiap siswa.</p>
        </div>
        <div className="flex items-center gap-3 px-4 py-2 bg-white rounded-xl border shadow-sm text-gray-600 font-medium">
          <CalendarIcon size={20} className="text-primary" />
          <span>{formatDate(new Date())}</span>
        </div>
      </div>

      {message && (
        <div className={`p-4 rounded-2xl flex items-center gap-3 border ${
          message.type === 'success' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'
        }`}>
          {message.type === 'success' ? <CheckCircle2 size={20} /> : <XCircle size={20} />}
          <p className="font-medium">{message.text}</p>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white p-6 rounded-3xl border shadow-sm flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
          <input
            type="text"
            placeholder="Cari nama atau NIS..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border rounded-2xl focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter size={20} className="text-gray-400" />
          <select
            value={filterClass}
            onChange={(e) => setFilterClass(e.target.value)}
            className="px-4 py-3 border rounded-2xl focus:ring-2 focus:ring-primary focus:border-primary outline-none bg-white font-medium"
          >
            {classes.map(c => (
              <option key={c} value={c}>Kelas {c === 'all' ? 'Semua' : c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Student List */}
      <div className="bg-white rounded-3xl border shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b">
                <th className="px-6 py-4 font-bold text-primary uppercase text-xs tracking-wider">Siswa</th>
                <th className="px-6 py-4 font-bold text-primary uppercase text-xs tracking-wider">Kelas / Jurusan</th>
                <th className="px-6 py-4 font-bold text-primary uppercase text-xs tracking-wider text-center">Status Kehadiran</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {loading ? (
                [1, 2, 3].map(i => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={3} className="px-6 py-8 bg-gray-50/50"></td>
                  </tr>
                ))
              ) : filteredStudents.length > 0 ? (
                filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                          {student.name.charAt(0)}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900">{student.name}</p>
                          <p className="text-sm text-gray-500">NIS: {student.nis}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold uppercase tracking-wider">
                        {student.class} - {student.major}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-center gap-2">
                        {[
                          { id: 'present', label: 'Hadir', color: 'bg-green-500', icon: CheckCircle2 },
                          { id: 'sick', label: 'Sakit', color: 'bg-yellow-500', icon: Clock },
                          { id: 'permission', label: 'Izin', color: 'bg-blue-500', icon: Clock },
                          { id: 'absent', label: 'Alpa', color: 'bg-red-500', icon: XCircle },
                        ].map((status) => (
                          <button
                            key={status.id}
                            onClick={() => setAttendance(prev => ({ ...prev, [student.id]: status.id as any }))}
                            className={cn(
                              "flex flex-col items-center gap-1 p-2 rounded-xl border-2 transition-all w-20",
                              attendance[student.id] === status.id 
                                ? `border-${status.color.split('-')[1]}-500 ${status.color} text-white shadow-lg` 
                                : "border-transparent bg-gray-50 text-gray-400 hover:bg-gray-100"
                            )}
                          >
                            <status.icon size={18} />
                            <span className="text-[10px] font-bold uppercase">{status.label}</span>
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="px-6 py-12 text-center text-gray-500 italic">
                    Tidak ada data siswa ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSaveAttendance}
          disabled={saving || filteredStudents.length === 0}
          className="flex items-center gap-2 px-8 py-4 bg-primary text-white rounded-2xl font-bold shadow-xl shadow-primary/20 hover:bg-primary/90 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? (
            <div className="h-5 w-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <>
              <Save size={20} />
              Simpan Absensi
            </>
          )}
        </button>
      </div>
    </div>
  );
}

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
