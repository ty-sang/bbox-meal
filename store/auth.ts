import { create } from 'zustand';
import { clearToken, setToken } from '../lib/api';
import { loginIntercomUser, logoutIntercomUser } from '../lib/intercom';

interface AuthState {
  token: string | null;
  phone: string | null;
  isAuthenticated: boolean;
  login: (token: string, phone: string) => Promise<void>;
  logout: () => Promise<void>;
  setPhone: (phone: string) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  phone: null,
  isAuthenticated: false,

  login: async (token, phone) => {
    await setToken(token);
    loginIntercomUser(token, phone); // non-blocking
    set({ token, phone, isAuthenticated: true });
  },

  logout: async () => {
    await clearToken();
    logoutIntercomUser(); // non-blocking
    set({ token: null, phone: null, isAuthenticated: false });
  },

  setPhone: (phone) => set({ phone }),
}));
