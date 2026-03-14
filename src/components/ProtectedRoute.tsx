import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Loader2 } from 'lucide-react';

export default function ProtectedRoute() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
        <p className="text-slate-500 mt-4 font-medium">Đang kiểm tra tài khoản...</p>
      </div>
    );
  }

  // Nếu chưa có user thì đá khỏi cửa, quay về /login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Nếu Role ok, thả cửa cho Outlet (components con bên trong Route) render.
  return <Outlet />;
}
