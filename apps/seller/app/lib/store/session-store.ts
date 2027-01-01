import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { apiStartSampleSession } from '@/api/api-session';

type SessionState = {
  /** null when signed out. Replaced by the access token in M2. */
  account: 'owner' | 'newcomer' | null;
  signIn: (account: 'owner' | 'newcomer') => void;
  signOut: () => void;
};

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      account: null,
      signIn: (account) => {
        apiStartSampleSession(account === 'owner');
        set({ account });
      },
      signOut: () => set({ account: null }),
    }),
    {
      name: 'shoplite-seller-session',
      storage: createJSONStorage(() => sessionStorage),
      // The sample data lives in memory, so it has to be loaded again after a page reload.
      onRehydrateStorage: () => (state) => {
        if (state?.account) {
          apiStartSampleSession(state.account === 'owner');
        }
      },
    },
  ),
);
