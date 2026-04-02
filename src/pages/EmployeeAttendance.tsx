import React, { useState, useEffect } from 'react';
import { Clock, LogIn, LogOut, CheckCircle2, AlertCircle, Calendar as CalendarIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { formatDate, formatTime } from '../lib/utils';
import { EmployeeAttendance } from '../types';

export function EmployeeAttendancePage() {
  const { user } = useAuth();
  const [attendance, setAttendance] = useState<EmployeeAttendance | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    fetchTodayAttendance();
    return () => clearInterval(timer);
  }, []);

  async function fetchTodayAttendance() {
    if (!user) return;
    try {
      const today = new Date().toISOString().split('T')[0];
      const { data, error } = await supabase
        .from('employee_attendance')
        .select('*')
        .eq('user_id', user.id)
        .eq('date', today)
        .maybeSingle();

      if (error) throw error;
      setAttendance(data);
    } catch (error) {
      console.error('Error fetching attendance:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleCheckIn() {
    if (!user) return;
    try {
      const now = new Date();
      const today = now.toISOString().split('T')[0];
      const time = now.toLocaleTimeString('id-ID', { hour12: false });
      
      // Status logic: late if after 08:00
      const status = now.getHours() >= 8 && now.getMinutes() > 0 ? 'late' : 'present';

      const { data, error } = await supabase
        .from('employee_attendance')
        .insert({
          user_id: user.id,
          date: today,
          check_in: time,
          status: status
        })
        .select()
        .single();

      if (error) throw error;
      setAttendance(data);
      setMessage({ type: 'success', text: 'Berhasil Check-In!' });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    }
  }

  async function handleCheckOut() {
    if (!user || !attendance) return;
    try {
      const now = new Date();
      const time = now.toLocaleTimeString('id-ID', { hour12: false });

      const { data, error } = await supabase
        .from('employee_attendance')
        .update({ check_out: time })
        .eq('id', attendance.id)
        .select()
        .single();

      if (error) throw error;
      setAttendance(data);
      setMessage({ type: 'success', text: 'Berhasil Check-Out!' });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message });
    }
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-extrabold text-primary tracking-tight">Absensi Karyawan</h1>
        <p className="text-gray-500">Silakan lakukan check-in dan check-out sesuai jam kerja.</p>
      </div>

      {message && (
        <div className={`p-4 rounded-2xl flex items-center gap-3 border ${
          message.type === 'success' ? 'bg-green-50 border-green-200 text-green-700' : 'bg-red-50 border-red-200 text-red-700'
        }`}>
          {message.type === 'success' ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
          <p className="font-medium">{message.text}</p>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-8">
        {/* Clock Card */}
        <div className="bg-white p-10 rounded-3xl border shadow-sm flex flex-col items-center justify-center space-y-6">
          <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center text-primary">
            <Clock size={40} />
          </div>
          <div className="text-center">
            <p className="text-5xl font-black text-primary tracking-tighter">
              {currentTime.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </p>
            <p className="text-gray-500 font-medium mt-2 flex items-center justify-center gap-2">
              <CalendarIcon size={18} />
              {formatDate(currentTime)}
            </p>
          </div>
          
          <div className="w-full pt-6 flex flex-col gap-4">
            {!attendance?.check_in ? (
              <button
                onClick={handleCheckIn}
                className="w-full py-4 bg-primary text-white rounded-2xl font-bold text-lg shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all flex items-center justify-center gap-2"
              >
                <LogIn size={24} />
                Check-In Sekarang
              </button>
            ) : !attendance?.check_out ? (
              <button
                onClick={handleCheckOut}
                className="w-full py-4 bg-secondary text-primary rounded-2xl font-bold text-lg shadow-lg shadow-secondary/20 hover:bg-secondary/90 transition-all flex items-center justify-center gap-2"
              >
                <LogOut size={24} />
                Check-Out Sekarang
              </button>
            ) : (
              <div className="w-full py-4 bg-gray-100 text-gray-500 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 border border-dashed border-gray-300">
                <CheckCircle2 size={24} />
                Absensi Selesai
              </div>
            )}
          </div>
        </div>

        {/* Status Card */}
        <div className="bg-white p-10 rounded-3xl border shadow-sm space-y-8">
          <h2 className="text-xl font-bold text-primary border-b pb-4">Status Hari Ini</h2>
          
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
                  <LogIn size={20} />
                </div>
                <span className="font-medium text-gray-600">Check-In</span>
              </div>
              <span className="font-bold text-primary text-lg">
                {attendance?.check_in || '--:--'}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-50 flex items-center justify-center text-orange-600">
                  <LogOut size={20} />
                </div>
                <span className="font-medium text-gray-600">Check-Out</span>
              </div>
              <span className="font-bold text-primary text-lg">
                {attendance?.check_out || '--:--'}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center text-green-600">
                  <CheckCircle2 size={20} />
                </div>
                <span className="font-medium text-gray-600">Status</span>
              </div>
              <span className={`px-4 py-1 rounded-full text-sm font-bold uppercase tracking-wider ${
                attendance?.status === 'present' ? 'bg-green-100 text-green-700' : 
                attendance?.status === 'late' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
              }`}>
                {attendance?.status || 'Belum Absen'}
              </span>
            </div>
          </div>

          <div className="p-4 bg-accent/5 rounded-2xl border border-accent/10">
            <p className="text-xs text-accent font-bold uppercase mb-1">Catatan:</p>
            <p className="text-sm text-gray-600 leading-relaxed">
              Jam kerja dimulai pukul 07:30. Check-in setelah pukul 08:00 akan tercatat sebagai "Terlambat".
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
