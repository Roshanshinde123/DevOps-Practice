import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AuthSession, DemoUser } from '@/types';
import {
  FacultySignupInput,
  LoginResult,
  mockAuthService,
  StudentSignupInput,
} from '@/services/mockAuthService';

interface AuthContextValue {
  session: AuthSession | null;
  currentUser: DemoUser | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, rememberMe?: boolean) => LoginResult;
  registerStudent: (input: StudentSignupInput) => LoginResult;
  registerFaculty: (input: FacultySignupInput) => LoginResult;
  logout: () => void;
  refreshAuth: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<AuthSession | null>(() =>
    mockAuthService.getCurrentSession()
  );
  const [currentUser, setCurrentUser] = useState<DemoUser | null>(() =>
    mockAuthService.getCurrentUser()
  );

  const refreshAuth = useCallback(() => {
    setSession(mockAuthService.getCurrentSession());
    setCurrentUser(mockAuthService.getCurrentUser());
  }, []);

  useEffect(() => {
    const onStorage = () => refreshAuth();
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [refreshAuth]);

  const login = useCallback((email: string, password: string, rememberMe = true): LoginResult => {
    const res = mockAuthService.login(email, password, rememberMe);
    if (res.success && res.session && res.user) {
      setSession(res.session);
      setCurrentUser(res.user);
    }
    return res;
  }, []);

  const registerStudent = useCallback((input: StudentSignupInput): LoginResult => {
    const res = mockAuthService.registerStudent(input);
    if (res.success && res.session && res.user) {
      setSession(res.session);
      setCurrentUser(res.user);
    }
    return res;
  }, []);

  const registerFaculty = useCallback((input: FacultySignupInput): LoginResult => {
    const res = mockAuthService.registerFaculty(input);
    if (res.success && res.session && res.user) {
      setSession(res.session);
      setCurrentUser(res.user);
    }
    return res;
  }, []);

  const logout = useCallback(() => {
    mockAuthService.logout();
    setSession(null);
    setCurrentUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        currentUser,
        isAuthenticated: Boolean(session && currentUser),
        login,
        registerStudent,
        registerFaculty,
        logout,
        refreshAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
