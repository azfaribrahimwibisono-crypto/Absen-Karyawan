import { Link } from 'react-router-dom';
import { GraduationCap, Code, Monitor, Network, ArrowRight, CheckCircle2, AlertTriangle } from 'lucide-react';
import { isSupabaseConfigured } from '../lib/supabase';

export function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Configuration Warning */}
      {!isSupabaseConfigured && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 flex items-center justify-center gap-3 text-amber-800 text-xs font-medium sticky top-0 z-[60]">
          <AlertTriangle size={14} />
          <span>Supabase belum terhubung. Silakan atur credentials di panel Secrets agar aplikasi dapat berfungsi.</span>
        </div>
      )}
      {/* Navbar */}
      <nav className="bg-white border-b sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <GraduationCap className="text-secondary" size={24} />
              </div>
              <span className="text-xl font-bold text-primary">SMK Prima Unggul</span>
            </div>
            <div className="flex items-center gap-4">
              <Link
                to="/login"
                className="px-6 py-2 rounded-full bg-primary text-white font-semibold hover:bg-primary/90 transition-all shadow-lg hover:shadow-primary/20"
              >
                Login
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative py-20 bg-gradient-to-br from-primary to-primary/90 text-white overflow-hidden">
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-96 h-96 bg-secondary/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-96 h-96 bg-accent/20 rounded-full blur-3xl"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 text-secondary font-medium text-sm">
                <CheckCircle2 size={16} />
                <span>Terakreditasi A</span>
              </div>
              <h1 className="text-5xl lg:text-7xl font-extrabold leading-tight tracking-tight">
                Membangun Generasi <span className="text-secondary italic">Unggul</span> & Kompeten
              </h1>
              <p className="text-xl text-gray-200 max-w-lg leading-relaxed">
                SMK Prima Unggul berkomitmen mencetak tenaga kerja profesional di bidang teknologi informasi dengan kurikulum berbasis industri.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  to="/login"
                  className="px-8 py-4 rounded-full bg-secondary text-primary font-bold text-lg hover:bg-secondary/90 transition-all flex items-center gap-2 group"
                >
                  Mulai Absensi <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
            <div className="hidden lg:block relative">
              <div className="relative z-10 rounded-3xl overflow-hidden shadow-2xl border-8 border-white/10">
                <img 
                  src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&q=80&w=800" 
                  alt="Students learning" 
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="absolute -bottom-6 -right-6 w-48 h-48 bg-secondary rounded-2xl -z-10 animate-pulse"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Majors Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-sm font-bold text-accent uppercase tracking-widest">Program Keahlian</h2>
            <h3 className="text-4xl font-extrabold text-primary">Jurusan Unggulan Kami</h3>
            <p className="text-gray-500 max-w-2xl mx-auto">
              Kami menawarkan tiga jurusan yang sangat dibutuhkan di era digital saat ini.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* TKJ */}
            <div className="p-8 rounded-3xl bg-gray-50 border border-gray-100 hover:border-primary/20 hover:shadow-xl transition-all group">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-6 group-hover:bg-primary group-hover:text-white transition-colors">
                <Network size={32} />
              </div>
              <h4 className="text-2xl font-bold text-primary mb-4">Teknik Komputer & Jaringan (TKJ)</h4>
              <p className="text-gray-600 leading-relaxed">
                Mempelajari instalasi jaringan, administrasi server, dan troubleshooting perangkat keras komputer.
              </p>
            </div>

            {/* RPL */}
            <div className="p-8 rounded-3xl bg-gray-50 border border-gray-100 hover:border-primary/20 hover:shadow-xl transition-all group">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-6 group-hover:bg-primary group-hover:text-white transition-colors">
                <Code size={32} />
              </div>
              <h4 className="text-2xl font-bold text-primary mb-4">Rekayasa Perangkat Lunak (RPL)</h4>
              <p className="text-gray-600 leading-relaxed">
                Fokus pada pengembangan aplikasi web, mobile, dan desktop menggunakan teknologi pemrograman terkini.
              </p>
            </div>

            {/* Multimedia */}
            <div className="p-8 rounded-3xl bg-gray-50 border border-gray-100 hover:border-primary/20 hover:shadow-xl transition-all group">
              <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-6 group-hover:bg-primary group-hover:text-white transition-colors">
                <Monitor size={32} />
              </div>
              <h4 className="text-2xl font-bold text-primary mb-4">Multimedia</h4>
              <p className="text-gray-600 leading-relaxed">
                Mengembangkan kreativitas dalam desain grafis, videografi, animasi, dan produksi konten digital.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-primary text-white py-12 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="flex items-center gap-2">
              <GraduationCap className="text-secondary" size={32} />
              <span className="text-2xl font-bold">SMK Prima Unggul</span>
            </div>
            <p className="text-gray-400 text-sm">
              &copy; {new Date().getFullYear()} SMK Prima Unggul. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
