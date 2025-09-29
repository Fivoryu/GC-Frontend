import { createContext, useContext, useState, ReactNode } from 'react';
import api from '../services/api';

export type UserRole = 'ADMINISTRADOR' | 'RESIDENTE' | 'SEGURIDAD' | 'MANTENIMIENTO' | 'INQUILINO';

export interface User {
  id: number;
  username: string;
  first_name: string;
  last_name: string;
  email: string;
  role: UserRole;
  rol?: {
    id: number;
    nombre: string;
    descripcion: string;
  };
  telefono?: string;
  direccion?: string;
  fecha_nacimiento?: string;
  avatar?: string;
  is_active: boolean;
}

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  isAuthenticated: boolean;
  hasRole: (roles: UserRole[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  // Estado inicial - verificar si hay sesión guardada
  const [user, setUser] = useState<User | null>(() => {
    try {
      const savedUser = localStorage.getItem('user');
      const savedToken = localStorage.getItem('token');

      // Solo restaurar sesión si hay usuario Y token válido
      if (savedUser && savedToken) {
        const parsedUser = JSON.parse(savedUser);
        // Normalize role if stored in a variant form
        if (parsedUser && parsedUser.role) {
          const r = parsedUser.role.toString().trim().toUpperCase();
          const allowed = ['ADMINISTRADOR', 'RESIDENTE', 'SEGURIDAD', 'MANTENIMIENTO', 'INQUILINO'];
          if (!allowed.includes(r)) {
            // Heuristics to map common variants
            if (r.includes('ADMIN')) parsedUser.role = 'ADMINISTRADOR';
            else if (r.includes('RESID')) parsedUser.role = 'RESIDENTE';
            else if (r.includes('SEGUR')) parsedUser.role = 'SEGURIDAD';
            else if (r.includes('MANT')) parsedUser.role = 'MANTENIMIENTO';
            else if (r.includes('INQUIL')) parsedUser.role = 'INQUILINO';
            else parsedUser.role = 'RESIDENTE';
          } else {
            parsedUser.role = r;
          }
        }
        return parsedUser;
      }
    } catch (error) {
      console.error('Error al restaurar sesión:', error);
      // Limpiar datos corruptos
      localStorage.removeItem('user');
      localStorage.removeItem('demoRole');
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
    }
    return null;
  });

  const login = async (email: string, password: string) => {
    try {
      // Limpiar cualquier sesión anterior antes de intentar login
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      localStorage.removeItem('demoRole');
      setUser(null); // Limpiar estado inmediatamente

      // Para las credenciales de demo, mapear email a username
      let username = email;
      if (email === 'admin@gc.com') username = 'admin';
      else if (email === 'residente@gc.com') username = 'residente';
      else if (email === 'seguridad@gc.com') username = 'seguridad';
      else if (email === 'mantenimiento@gc.com') username = 'mantenimiento';
      else if (email === 'vigilante@gc.com') username = 'vigilante';
      else username = email; // Para otros emails, usar el email como username

      const response = await api.post('/auth/token/', {
        username: username,
        password: password,
      });

      const { access, refresh, user } = response.data;

      // Guardar tokens
      localStorage.setItem('token', access);
      localStorage.setItem('refreshToken', refresh);

      // Crear objeto de usuario
      // Normalize role coming from backend to our frontend enum values
      const rawRole = (user.rol || user.role || '').toString();
      const normalizeRole = (r: string) => {
        const up = r.trim().toUpperCase();
        const allowed = ['ADMINISTRADOR', 'RESIDENTE', 'SEGURIDAD', 'MANTENIMIENTO', 'INQUILINO'];
        if (allowed.includes(up)) return up as UserRole;
        // Fallback heuristics for common variants
        if (up.includes('ADMIN')) return 'ADMINISTRADOR';
        if (up.includes('RESID')) return 'RESIDENTE';
        if (up.includes('SEGUR')) return 'SEGURIDAD';
        if (up.includes('MANT')) return 'MANTENIMIENTO';
        if (up.includes('INQUIL')) return 'INQUILINO';
        return 'RESIDENTE';
      };

      const userData: User = {
        id: user.id,
        username: user.username || '',
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email,
        role: normalizeRole(rawRole),
        rol: user.rol,
        telefono: user.telefono,
        direccion: user.direccion,
        fecha_nacimiento: user.fecha_nacimiento,
        avatar: user.avatar,
        is_active: user.is_active !== false,
      };

      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      localStorage.setItem('demoRole', userData.role);

    } catch (error: any) {
      // Asegurarse de que el estado esté limpio en caso de error
      setUser(null);
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      localStorage.removeItem('user');
      localStorage.removeItem('demoRole');

      throw new Error(error.response?.data?.detail || error.response?.data?.message || 'Error de autenticación');
    }
  };

  const logout = () => {
    setUser(null);
    // Limpiar completamente localStorage
    localStorage.removeItem('user');
    localStorage.removeItem('demoRole');
    localStorage.removeItem('token');
    localStorage.removeItem('refreshToken');
  };

  const refreshUser = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;

      const response = await api.get('/accounts/profile/');
      const userData = response.data;
      
      // Mantener el rol actual para evitar cambios inesperados
      const currentUser = user;
      let userRole = currentUser?.role || 'RESIDENTE';
      
      // Solo cambiar el rol si viene información clara del servidor
      if (userData.rol?.nombre) {
        const serverRole = userData.rol.nombre.toUpperCase();
        const normalizeRole = (role: string): UserRole => {
          const allowed = ['ADMINISTRADOR', 'RESIDENTE', 'SEGURIDAD', 'MANTENIMIENTO', 'INQUILINO'];
          if (allowed.includes(role)) return role as UserRole;
          if (role.includes('ADMIN')) return 'ADMINISTRADOR';
          if (role.includes('RESID')) return 'RESIDENTE';
          if (role.includes('SEGUR')) return 'SEGURIDAD';
          if (role.includes('MANT')) return 'MANTENIMIENTO';
          if (role.includes('INQUIL')) return 'INQUILINO';
          return 'RESIDENTE';
        };
        userRole = normalizeRole(serverRole);
      }

      const updatedUser: User = {
        id: userData.id,
        username: userData.username || '',
        first_name: userData.first_name || '',
        last_name: userData.last_name || '',
        email: userData.email,
        role: userRole, // Usar el rol preservado o actualizado correctamente
        rol: userData.rol,
        telefono: userData.telefono,
        direccion: userData.direccion,
        fecha_nacimiento: userData.fecha_nacimiento,
        avatar: userData.avatar,
        is_active: userData.is_active !== false,
      };

      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
    } catch (error) {
      console.error('Error refreshing user data:', error);
    }
  };

  const isAuthenticated = user !== null;

  const hasRole = (roles: UserRole[]) => {
    return user ? roles.includes(user.role) : false;
  };

  const value: AuthContextType = {
    user,
    login,
    logout,
    refreshUser,
    isAuthenticated,
    hasRole,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};