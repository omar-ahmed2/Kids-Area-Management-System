import React, { createContext, useContext } from 'react';
import { User } from '../types/user.types';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useAppContext } from './AppContext';

interface AuthContextType {
  currentUser: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { data } = useAppContext();
  const [currentUser, setCurrentUser] = useLocalStorage<User | null>('kidsarea_user', null);

  const login = async (email: string, password: string): Promise<boolean> => {
    // Search in the latest data from AppContext
    const user = data.users.find(u => u.email === email && u.password === password && u.isActive);
    if (user) {
      setCurrentUser(user);
      return true;
    }
    return false;
  };

  const logout = () => {
    setCurrentUser(null);
  };

  return (
    <AuthContext.Provider value={{ currentUser, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
