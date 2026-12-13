import AsyncStorage from '@react-native-async-storage/async-storage';
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {authService, AuthUser, AuthPayload} from '../api/authService';
import {setAuthToken, setUnauthorizedHandler} from '../api/client';
import {clearSolvedCache} from '../game/levels';

const TOKEN_KEY = 'detective.auth.token';
const USER_KEY = 'detective.auth.user';
const ONBOARDING_KEY = 'detective.onboarding.seen';

interface AuthContextValue {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  onboardingSeen: boolean;
  login: (payload: AuthPayload) => Promise<void>;
  register: (payload: AuthPayload) => Promise<void>;
  logout: () => Promise<void>;
  deleteAccount: (password: string) => Promise<void>;
  completeOnboarding: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({children}: {children: React.ReactNode}) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [onboardingSeen, setOnboardingSeen] = useState(false);

  useEffect(() => {
    async function restore() {
      try {
        const [storedToken, storedUser, seen] = await Promise.all([
          AsyncStorage.getItem(TOKEN_KEY),
          AsyncStorage.getItem(USER_KEY),
          AsyncStorage.getItem(ONBOARDING_KEY),
        ]);
        if (storedToken && storedUser) {
          setAuthToken(storedToken);
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
        }
        setOnboardingSeen(seen === 'true');
      } finally {
        setLoading(false);
      }
    }
    restore();
  }, []);

  const persistAuth = useCallback(async (nextUser: AuthUser) => {
    setAuthToken(nextUser.token);
    setUser(nextUser);
    setToken(nextUser.token);
    await Promise.all([
      AsyncStorage.setItem(TOKEN_KEY, nextUser.token),
      AsyncStorage.setItem(USER_KEY, JSON.stringify(nextUser)),
    ]);
  }, []);

  const login = useCallback(
    async (payload: AuthPayload) => {
      const nextUser = await authService.login(payload);
      await persistAuth(nextUser);
    },
    [persistAuth],
  );

  const register = useCallback(
    async (payload: AuthPayload) => {
      const nextUser = await authService.register(payload);
      await persistAuth(nextUser);
    },
    [persistAuth],
  );

  const logout = useCallback(async () => {
    setAuthToken(null);
    setUser(null);
    setToken(null);
    await Promise.all([
      AsyncStorage.removeItem(TOKEN_KEY),
      AsyncStorage.removeItem(USER_KEY),
    ]);
  }, []);

  /**
   * Borra la cuenta en el servidor y deja el dispositivo limpio. Además del
   * token y el usuario hay que tirar la caché de progreso: si no, el siguiente
   * que se registre en este teléfono vería los casos resueltos del anterior.
   */
  const deleteAccount = useCallback(
    async (password: string) => {
      await authService.deleteAccount(password);
      await clearSolvedCache();
      await logout();
    },
    [logout],
  );

  // Un 401 en cualquier request significa que el token guardado ya no sirve:
  // cerramos sesión para que el navigator devuelva al usuario al login.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      logout();
    });
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const completeOnboarding = useCallback(async () => {
    setOnboardingSeen(true);
    await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      loading,
      onboardingSeen,
      login,
      register,
      logout,
      deleteAccount,
      completeOnboarding,
    }),
    [
      user,
      token,
      loading,
      onboardingSeen,
      login,
      register,
      logout,
      deleteAccount,
      completeOnboarding,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
