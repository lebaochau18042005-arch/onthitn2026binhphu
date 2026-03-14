import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Map, GraduationCap, Users, Loader2, ArrowRight } from 'lucide-react';
import { cn } from '../utils/cn';

export default function Login() {
  const [role, setRole] = useState<'student' | 'teacher'>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;

    setIsSubmitting(true);
    try {
      await login(email, role);
      // Wait a moment for UX
      setTimeout(() => navigate('/'), 200);
    } catch (e) {
      console.error(e);
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      
      {/* Background Decorators */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
         <div className="absolute -top-[20%] -right-[10%] w-[50%] h-[50%] bg-emerald-200/40 rounded-full blur-[100px]" />
         <div className="absolute top-[60%] -left-[10%] w-[40%] h-[40%] bg-blue-200/40 rounded-full blur-[100px]" />
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex justify-center flex-col items-center">
          <div className="w-16 h-16 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20 mb-6">
            <Map className="w-8 h-8 text-white" />
          </div>
          <h2 className="mt-2 text-center text-3xl font-extrabold text-slate-800 tracking-tight">
            Geography Pro
          </h2>
          <p className="mt-3 text-center text-sm text-slate-500 font-medium">
            Nền tảng học và thi Địa lí Đỉnh cao
          </p>
        </div>
      </div>

      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10"
      >
        <div className="bg-white/80 backdrop-blur-xl py-8 px-4 shadow-xl border border-slate-100/50 sm:rounded-3xl sm:px-10">
          
          {/* Role selector */}
          <div className="flex p-1 bg-slate-100 rounded-xl mb-8">
            <button
              type="button"
              onClick={() => setRole('student')}
              className={cn(
                "flex-1 flex justify-center items-center py-2.5 text-sm font-semibold rounded-lg transition-all",
                role === 'student' ? "bg-white text-emerald-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
              )}
            >
              <GraduationCap className="w-4 h-4 mr-2" />
              Học sinh
            </button>
            <button
              type="button"
              onClick={() => setRole('teacher')}
              className={cn(
                "flex-1 flex justify-center items-center py-2.5 text-sm font-semibold rounded-lg transition-all",
                role === 'teacher' ? "bg-white text-blue-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
              )}
            >
              <Users className="w-4 h-4 mr-2" />
              Giáo viên
            </button>
          </div>

          <form className="space-y-6" onSubmit={handleLogin}>
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Email / Số điện thoại
              </label>
              <div className="mt-2">
                <input
                  type="text"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nhập email của bạn..."
                  className="appearance-none block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-sm font-medium text-slate-800"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Mật khẩu
              </label>
              <div className="mt-2 text-right relative">
                 <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="appearance-none block w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl shadow-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all text-sm font-medium text-slate-800 pr-16"
                />
                 <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-medium text-slate-400 cursor-pointer hover:text-emerald-500">Quên?</span>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting || !email.trim() || !password.trim()}
                className={cn(
                  "w-full flex justify-center items-center py-3.5 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white transition-all overflow-hidden relative",
                  role === 'student' ? "bg-emerald-600 hover:bg-emerald-700 focus:ring-emerald-500" : "bg-blue-600 hover:bg-blue-700 focus:ring-blue-500",
                  "focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-70 disabled:cursor-not-allowed"
                )}
              >
                <AnimatePresence mode="wait">
                  {isSubmitting ? (
                    <motion.div
                       key="loading"
                       initial={{ opacity: 0, y: 15 }}
                       animate={{ opacity: 1, y: 0 }}
                       exit={{ opacity: 0, y: -15 }}
                       className="flex items-center gap-2"
                    >
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Đang xác thực...
                    </motion.div>
                  ) : (
                    <motion.div
                       key="ready"
                       initial={{ opacity: 0, y: 15 }}
                       animate={{ opacity: 1, y: 0 }}
                       exit={{ opacity: 0, y: -15 }}
                       className="flex items-center"
                    >
                      Bắt đầu <ArrowRight className="ml-2 w-4 h-4" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </button>
            </div>
            
            <p className="text-center text-xs text-slate-500 font-medium">Bản Demo - Bạn có thể dùng email/pass bất kỳ để tạo Account Mới.</p>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
