import React, { createContext, useContext, useState, ReactNode } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { User } from '../types';
import { hashPassword } from '../services/cryptoService';

interface AuthContextType {
  currentUser: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useLocalStorage<User | null>('currentUser', null);
  const [users, setUsers] = useLocalStorage<Record<string, { passwordHash: string }>>('users', {});

  const login = async (email: string, password: string): Promise<void> => {
    const userRecord = users[email];
    if (!userRecord) {
      throw new Error('Пользователь не найден.');
    }
    const passwordHash = await hashPassword(password);
    if (userRecord.passwordHash !== passwordHash) {
      throw new Error('Неверный пароль.');
    }
    setCurrentUser({ email });
  };

  const register = async (email: string, password: string): Promise<void> => {
    if (users[email]) {
      throw new Error('Пользователь уже существует.');
    }
    const passwordHash = await hashPassword(password);
    setUsers(prev => ({ ...prev, [email]: { passwordHash } }));
    setCurrentUser({ email });
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const value = { currentUser, login, register, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};