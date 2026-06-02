import { create } from 'zustand';
import { toast } from 'sonner';
import { apiUrl } from '@/lib/api';
import type { LeaveRequest, LeaveType, PtoBalance } from '@/types/leave';

interface LeaveStore {
  requests: LeaveRequest[];
  balance: PtoBalance;
  loading: boolean;
  error: string | null;
  loaded: boolean;
  fetchLeaves: () => Promise<void>;
  addRequest: (payload: Omit<LeaveRequest, 'id' | 'status' | 'createdAt'>) => Promise<void>;
  cancelRequest: (id: string) => Promise<void>;
  getRemainingDays: () => number;
}

export const useLeaveStore = create<LeaveStore>()(
  (set, get) => ({
    requests: [],
    balance: {
      totalDays: 20,
      usedDays: 0,
    },
    loading: false,
    error: null,
    loaded: false,

    fetchLeaves: async () => {
      if (get().loading || get().loaded) return;
      set({ loading: true, error: null });
      try {
        const res = await fetch(apiUrl('/api/leaves'));
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        const requests = Array.isArray(data.requests) ? data.requests : Array.isArray(data) ? data : [];
        const balance = data.balance ?? get().balance;
        set({ requests, balance, loading: false, loaded: true });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load leaves';
        set({ loading: false, error: message });
        toast.error(message);
      }
    },

    addRequest: async (payload) => {
      try {
        const res = await fetch(apiUrl('/api/leaves'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const newRequest: LeaveRequest = await res.json();
        set((state) => ({
          requests: [newRequest, ...state.requests],
          balance: {
            ...state.balance,
            usedDays: state.balance.usedDays + (newRequest.daysCount ?? payload.daysCount),
          },
        }));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to add leave request';
        set({ error: message });
        toast.error(message);
      }
    },

    cancelRequest: async (id) => {
      const { requests, balance } = get();
      const req = requests.find((r) => r.id === id);
      if (!req) return;
      const previousRequests = requests;
      const previousBalance = balance;
      set({
        requests: requests.filter((r) => r.id !== id),
        balance: {
          ...balance,
          usedDays: Math.max(0, balance.usedDays - req.daysCount),
        },
      });
      try {
        const res = await fetch(apiUrl(`/api/leaves/${id}`), { method: 'DELETE' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } catch (err) {
        set({ requests: previousRequests, balance: previousBalance });
        const message = err instanceof Error ? err.message : 'Could not cancel leave request — restoring it';
        set({ error: message });
        toast.error('Could not cancel leave request — restoring it');
      }
    },

    getRemainingDays: () => {
      const { balance } = get();
      return Math.max(0, balance.totalDays - balance.usedDays);
    },
  })
);