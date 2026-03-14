import { ReactNode, useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, History, Home, Map, User, Users, Settings, Layers, LogOut } from 'lucide-react';
import { cn } from '../utils/cn';
import SettingsModal from './SettingsModal';
import { useAuth } from '../contexts/AuthContext';

export default function Layout({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(true);
  const { user, logout } = useAuth();

  const checkApiKey = () => {
    const saved = localStorage.getItem('examGeoSettings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setHasApiKey(!!parsed.apiKey);
        if (!parsed.apiKey) setIsSettingsOpen(true);
      } catch (e) {
        setHasApiKey(false);
        setIsSettingsOpen(true);
      }
    } else {
      setHasApiKey(false);
      setIsSettingsOpen(true);
    }
  };

  useEffect(() => {
    checkApiKey();
  }, []);

  const navItems = [
    { path: '/', label: 'Trang chủ', icon: Home, roles: ['student', 'teacher'] },
    { path: '/practice', label: 'Luyện tập', icon: BookOpen, roles: ['student'] },
    { path: '/exam', label: 'Thi thử', icon: Map, roles: ['student'] },
    { path: '/history', label: 'Lịch sử', icon: History, roles: ['student'] },
    { path: '/games', label: 'Giải trí', icon: Layers, roles: ['student'] },
    { path: '/teacher', label: 'Giáo viên', icon: Users, roles: ['teacher'] },
    { path: '/profile', label: 'Cấu hình', icon: User, roles: ['student', 'teacher'] },
  ].filter(item => item.roles.includes(user?.role || 'student'));

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => {
          setIsSettingsOpen(false);
          checkApiKey();
        }} 
        onSave={checkApiKey}
      />
      
      <header className="bg-emerald-600 text-white shadow-md sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl tracking-tight">
            <Map className="w-6 h-6" />
            <span>ExamGeography</span>
          </Link>
          <div className="flex items-center gap-6">
            <nav className="hidden md:flex gap-6">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={cn(
                      "flex items-center gap-2 px-3 py-2 rounded-lg transition-colors font-medium",
                      isActive ? "bg-emerald-700 text-white" : "text-emerald-100 hover:bg-emerald-500 hover:text-white"
                    )}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            <button 
              onClick={() => setIsSettingsOpen(true)}
              className="flex items-center gap-2 bg-emerald-700/50 hover:bg-emerald-700 px-3 py-1.5 rounded-lg transition-colors border border-emerald-500"
              title="Cài đặt API"
            >
              <Settings className="w-4 h-4" />
              {!hasApiKey && (
                <span className="text-xs bg-red-500 text-white px-1.5 py-0.5 rounded ml-1 animate-pulse hidden xl:inline">
                  Thiếu API Key
                </span>
              )}
            </button>
            <div className="h-6 w-px bg-emerald-500 mx-2 hidden sm:block"></div>
            {user && (
              <div className="flex items-center gap-3">
                <img src={user.avatar} alt="avatar" className="w-8 h-8 rounded-full bg-emerald-100 border-2 border-emerald-200" />
                <button
                  onClick={logout}
                  className="flex items-center gap-1.5 text-sm font-medium text-emerald-100 hover:text-white transition-colors"
                  title="Đăng xuất"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Thoát</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto p-4 md:p-6">
        {children}
      </main>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 pb-safe z-10">
        <div className="flex justify-around p-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex flex-col items-center gap-1 p-2 rounded-xl min-w-[64px]",
                  isActive ? "text-emerald-600" : "text-slate-500 hover:text-emerald-500"
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
