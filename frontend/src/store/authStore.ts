import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: number;
  name: string;
  email: string;
  companies: Array<{
    id: number;
    uuid: string;
    name: string;
  }>;
}

interface AuthState {
  user: User | null;
  access_token: string | null;
  refresh_token: string | null;
  company_uuid: string | null;
  setAuth: (user: User, access_token: string, refresh_token: string) => void;
  setCompany: (uuid: string) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      access_token: null,
      refresh_token: null,
      company_uuid: null,
      
      setAuth: (user, access_token, refresh_token) => {
        set({ user, access_token, refresh_token });
      },
      
      setCompany: (company_uuid) => {
        set({ company_uuid });
      },
      
      logout: () => {
        set({ user: null, access_token: null, refresh_token: null, company_uuid: null });
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);
