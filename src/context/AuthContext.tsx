import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import type { User } from '../types';

type AuthContextType = {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; message?: string }>;
  logout: () => void;
  hasPermission: (requiredRole?: 'gerente' | 'empleado') => boolean;
};

const AuthContext = createContext<AuthContextType | null>(null);

// Usuarios hardcodeados
const HARDCODED_USERS: Array<User & { password: string }> = [
  {
    id: 'U001',
    email: 'gerente@fruteria.com',
    name: 'Juan Rodríguez',
    role: 'gerente',
    status: 'active',
    password: 'gerente123'
  },
  {
    id: 'U002',
    email: 'empleado@fruteria.com',
    name: 'María González',
    role: 'empleado',
    status: 'active',
    password: 'emp123'
  }
];

export const COMPANY_DATA = {
  name: 'INVERSIONES NELCAMP C.A.',
  location: 'Comunidad La Esperanza',
  phone: 'Tel: (555) 123-4567',
  owner: 'Juan Rodríguez',
  founded: 2020
};

function generateToken(): string {
  const random = Math.random().toString(36).substring(2, 10);
  return `fruteria_${Date.now()}_${random}`;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Verificar localStorage al cargar
    const savedToken = localStorage.getItem('fruteria_token');
    const savedUser = localStorage.getItem('fruteria_user');
    
    if (savedToken && savedUser) {
      try {
        setUser(JSON.parse(savedUser));
        setToken(savedToken);
      } catch {
        localStorage.removeItem('fruteria_token');
        localStorage.removeItem('fruteria_user');
      }
    }
    setIsLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<{ success: boolean; message?: string }> => {
    setIsLoading(true);
    // Simular latencia
    await new Promise(resolve => setTimeout(resolve, 400));
    
    const cleanEmail = email.trim().toLowerCase();
    const foundUser = HARDCODED_USERS.find(
      u => u.email.toLowerCase() === cleanEmail && u.password === password
    );
    
    if (!foundUser) {
      setIsLoading(false);
      return { success: false, message: 'Credenciales incorrectas. Verifique su email y contraseña.' };
    }
    
    if (foundUser.status !== 'active') {
      setIsLoading(false);
      return { success: false, message: 'Su cuenta está inactiva. Contacte al administrador.' };
    }
    
    const newToken = generateToken();
    const { password: _, ...userWithoutPassword } = foundUser;
    
    setUser(userWithoutPassword);
    setToken(newToken);
    
    localStorage.setItem('fruteria_token', newToken);
    localStorage.setItem('fruteria_user', JSON.stringify(userWithoutPassword));
    
    setIsLoading(false);
    return { success: true };
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('fruteria_token');
    localStorage.removeItem('fruteria_user');
  };

  const hasPermission = (requiredRole?: 'gerente' | 'empleado'): boolean => {
    if (!user) return false;
    if (!requiredRole) return true;
    if (requiredRole === 'gerente') return user.role === 'gerente';
    return user.role === 'empleado' || user.role === 'gerente';
  };

  return (
    <AuthContext.Provider value={{
      user,
      token,
      isAuthenticated: !!user && !!token,
      isLoading,
      login,
      logout,
      hasPermission
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de AuthProvider');
  }
  return context;
}
