import { create } from 'zustand';
import Cookies from 'js-cookie';

interface AuthUser { id: string; name: string; email: string; role: string; }
interface AuthState {
  token: string | null;
  user: AuthUser | null;
  setAuth: (token: string, user: AuthUser) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: typeof window !== 'undefined' ? Cookies.get('malahi_token') || null : null,
  user: null,
  setAuth: (token, user) => { Cookies.set('malahi_token', token, { expires: 1 }); set({ token, user }); },
  logout: () => { Cookies.remove('malahi_token'); set({ token: null, user: null }); },
}));
