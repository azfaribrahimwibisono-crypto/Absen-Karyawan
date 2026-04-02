import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  UserCheck, 
  Users, 
  GraduationCap, 
  LogOut, 
  ClipboardList,
  FileText,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cn } from '../lib/utils';
import { isSupabaseConfigured } from '../lib/supabase';
import { AlertTriangle, ExternalLink } from 'lucide-react';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { profile, signOut } = useAuth();
  const location = useLocation();
  const [openSubmenu, setOpenSubmenu] = React.useState<string | null>(null);

  const menuItems = [
    {
      title: 'Dashboard',
      icon: LayoutDashboard,
      path: '/app',
      roles: ['admin', 'guru', 'staff'],
    },
    {
      title: 'Absensi Karyawan',
      icon: UserCheck,
      path: '/app/absensi-karyawan',
      roles: ['admin', 'guru', 'staff'],
    },
    {
      title: 'Absensi Siswa',
      icon: GraduationCap,
      path: '/app/absensi-siswa',
      roles: ['admin', 'guru'],
    },
    {
      title: 'Rekap Absensi',
      icon: ClipboardList,
      roles: ['admin', 'guru'],
      submenu: [
        { title: 'Absensi Karyawan', path: '/app/rekap/karyawan', roles: ['admin'] },
        { title: 'Absensi Siswa', path: '/app/rekap/siswa', roles: ['admin', 'guru'] },
      ],
    },
    {
      title: 'Data Siswa',
      icon: FileText,
      path: '/app/data-siswa',
      roles: ['admin'],
    },
    {
      title: 'User Management',
      icon: Users,
      path: '/app/user-management',
      roles: ['admin'],
    },
  ];

  const filteredMenu = menuItems.filter(item => 
    item.roles.includes(profile?.role || '')
  );

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-primary text-white flex flex-col fixed h-full">
        <div className="p-6">
          <h1 className="text-xl font-bold text-secondary">SMK Prima Unggul</h1>
          <p className="text-xs text-gray-300 mt-1">Sistem Informasi Absensi</p>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto">
          {filteredMenu.map((item) => {
            const hasSubmenu = item.submenu;
            const isSubmenuOpen = openSubmenu === item.title;
            const isActive = location.pathname === item.path;

            if (hasSubmenu) {
              const filteredSubmenu = item.submenu?.filter(sub => sub.roles.includes(profile?.role || ''));
              if (!filteredSubmenu || filteredSubmenu.length === 0) return null;

              return (
                <div key={item.title} className="space-y-1">
                  <button
                    onClick={() => setOpenSubmenu(isSubmenuOpen ? null : item.title)}
                    className="w-full flex items-center justify-between px-4 py-3 rounded-lg hover:bg-white/10 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <item.icon size={20} />
                      <span>{item.title}</span>
                    </div>
                    {isSubmenuOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                  </button>
                  {isSubmenuOpen && (
                    <div className="pl-10 space-y-1">
                      {filteredSubmenu.map((sub) => (
                        <Link
                          key={sub.path}
                          to={sub.path}
                          className={cn(
                            "block px-4 py-2 rounded-lg text-sm hover:bg-white/10 transition-colors",
                            location.pathname === sub.path && "bg-secondary text-primary font-semibold"
                          )}
                        >
                          {sub.title}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            }

            return (
              <Link
                key={item.path}
                to={item.path!}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-white/10 transition-colors",
                  isActive && "bg-secondary text-primary font-semibold"
                )}
              >
                <item.icon size={20} />
                <span>{item.title}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-3 px-4 py-2">
            <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-primary font-bold">
              {profile?.full_name?.charAt(0) || 'U'}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-medium truncate">{profile?.full_name}</p>
              <p className="text-xs text-gray-300 capitalize">{profile?.role}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 flex flex-col">
        {/* Header */}
        <header className="h-16 bg-white border-b flex items-center justify-between px-8 sticky top-0 z-10">
          <div className="flex items-center gap-2">
            <span className="text-gray-500">Selamat datang,</span>
            <span className="font-semibold text-primary">{profile?.full_name}</span>
          </div>
          <button
            onClick={() => signOut()}
            className="flex items-center gap-2 text-gray-600 hover:text-primary transition-colors font-medium"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </header>

        {/* Configuration Warning */}
        {!isSupabaseConfigured && (
          <div className="bg-amber-50 border-b border-amber-200 px-8 py-3 flex items-center justify-between animate-in slide-in-from-top duration-500">
            <div className="flex items-center gap-3 text-amber-800">
              <AlertTriangle size={20} className="shrink-0" />
              <p className="text-sm font-medium">
                <span className="font-bold">Konfigurasi Diperlukan:</span> Supabase belum terhubung. Silakan atur <code className="bg-amber-100 px-1 rounded">VITE_SUPABASE_URL</code> dan <code className="bg-amber-100 px-1 rounded">VITE_SUPABASE_ANON_KEY</code> di panel Secrets.
              </p>
            </div>
            <a 
              href="https://supabase.com" 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs font-bold text-amber-900 hover:underline"
            >
              Buka Supabase <ExternalLink size={14} />
            </a>
          </div>
        )}

        {/* Page Content */}
        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
