import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'teacher';
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (email: string, role: 'student' | 'teacher') => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Giả lập load session từ localStorage (Giống kiểm tra firebase.auth().onAuthStateChanged)
  useEffect(() => {
    const checkSession = () => {
      const storedSession = localStorage.getItem('geoAuthSession');
      if (storedSession) {
        try {
          setUser(JSON.parse(storedSession));
        } catch (e) {
          localStorage.removeItem('geoAuthSession');
        }
      }
      setIsLoading(false);
    };

    // Giả lập độ trễ mạng xíu
    setTimeout(checkSession, 500);
  }, []);

  const login = async (email: string, role: 'student' | 'teacher') => {
    // Giả lập call API login mất 1.5s
    return new Promise<void>((resolve) => {
      setTimeout(() => {
        const mockUser: User = {
          id: Math.random().toString(36).substr(2, 9),
          name: email.split('@')[0], 
          email,
          role,
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${email}`,
        };
        setUser(mockUser);
        localStorage.setItem('geoAuthSession', JSON.stringify(mockUser));
        resolve();
      }, 1500);
    });
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('geoAuthSession');
    // Clear other data maybe
    // localStorage.removeItem('examGeoProfile'); 
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
