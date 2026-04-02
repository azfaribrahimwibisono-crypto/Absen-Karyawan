import React, { useEffect, useState } from 'react';
import { 
  Users, 
  GraduationCap, 
  UserCheck, 
  Clock, 
  TrendingUp, 
  Calendar as CalendarIcon 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { formatDate } from '../lib/utils';

export function Dashboard() {
  const { profile } = useAuth();
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalEmployees: 0,
    todayAttendance: 0,
    studentAttendance: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const today = new Date().toISOString().split('T')[0];

        const results = await Promise.all([
          supabase.from('students').select('*', { count: 'exact', head: true }),
          supabase.from('profiles').select('*', { count: 'exact', head: true }),
          supabase.from('employee_attendance').select('*', { count: 'exact', head: true }).eq('date', today),
          supabase.from('student_attendance').select('*', { count: 'exact', head: true }).eq('date', today)
        ]);

        const [
          { count: studentCount, error: studentError },
          { count: employeeCount, error: employeeError },
          { count: todayEmpAtt, error: todayEmpAttError },
          { count: todayStuAtt, error: todayStuAttError }
        ] = results;

        if (studentError) console.error('Error fetching student count:', studentError);
        if (employeeError) console.error('Error fetching employee count:', employeeError);
        if (todayEmpAttError) console.error('Error fetching employee attendance count:', todayEmpAttError);
        if (todayStuAttError) console.error('Error fetching student attendance count:', todayStuAttError);

        setStats({
          totalStudents: studentCount || 0,
          totalEmployees: employeeCount || 0,
          todayAttendance: todayEmpAtt || 0,
          studentAttendance: todayStuAtt || 0,
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  const cards = [
    {
      title: 'Total Siswa',
      value: stats.totalStudents,
      icon: GraduationCap,
      color: 'bg-blue-500',
      roles: ['admin', 'guru'],
    },
    {
      title: 'Total Karyawan',
      value: stats.totalEmployees,
      icon: Users,
      color: 'bg-primary',
      roles: ['admin'],
    },
    {
      title: 'Absensi Karyawan Hari Ini',
      value: stats.todayAttendance,
      icon: UserCheck,
      color: 'bg-green-500',
      roles: ['admin', 'guru', 'staff'],
    },
    {
      title: 'Absensi Siswa Hari Ini',
      value: stats.studentAttendance,
      icon: TrendingUp,
      color: 'bg-secondary',
      roles: ['admin', 'guru'],
    },
  ].filter(card => card.roles.includes(profile?.role || ''));

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-primary tracking-tight">Dashboard</h1>
          <p className="text-gray-500 mt-1">Ringkasan aktivitas sistem hari ini.</p>
        </div>
        <div className="flex items-center gap-3 px-4 py-2 bg-white rounded-xl border shadow-sm text-gray-600 font-medium">
          <CalendarIcon size={20} className="text-primary" />
          <span>{formatDate(new Date())}</span>
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 bg-white rounded-2xl border animate-pulse"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {cards.map((card) => (
            <div key={card.title} className="bg-white p-6 rounded-2xl border shadow-sm hover:shadow-md transition-shadow group">
              <div className="flex items-center justify-between mb-4">
                <div className={cn("p-3 rounded-xl text-white shadow-lg", card.color)}>
                  <card.icon size={24} />
                </div>
                <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Statistik</span>
              </div>
              <h3 className="text-gray-500 font-medium">{card.title}</h3>
              <p className="text-3xl font-extrabold text-primary mt-1">{card.value}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-3xl border shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold text-primary flex items-center gap-2">
              <Clock className="text-accent" />
              Aktivitas Terbaru
            </h2>
            <button className="text-sm font-bold text-accent hover:underline">Lihat Semua</button>
          </div>
          <div className="space-y-6">
            <p className="text-center text-gray-400 py-12 italic">Belum ada aktivitas terbaru hari ini.</p>
          </div>
        </div>

        <div className="bg-primary text-white p-8 rounded-3xl shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 -mt-8 -mr-8 w-32 h-32 bg-secondary/20 rounded-full blur-2xl"></div>
          <h2 className="text-xl font-bold mb-4 relative z-10">Profil Anda</h2>
          <div className="space-y-4 relative z-10">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center text-primary text-2xl font-bold shadow-lg">
                {profile?.full_name?.charAt(0)}
              </div>
              <div>
                <p className="font-bold text-lg">{profile?.full_name}</p>
                <p className="text-sm text-gray-300 capitalize">{profile?.role}</p>
              </div>
            </div>
            <div className="pt-4 border-t border-white/10 space-y-2">
              <p className="text-sm text-gray-300">Email: {profile?.email}</p>
              <p className="text-sm text-gray-300">Bergabung: {formatDate(profile?.created_at || '')}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Helper for cn in dash
function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(' ');
}
