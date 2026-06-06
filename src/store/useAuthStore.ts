import { create } from "zustand";
import { persist } from "zustand/middleware";

// ================= INTERFACE TYPES =================
interface CategoryItem {
  id: string;
  name: string;
}

interface SpeakerItem {
  id: string;
  name: string;
  job: string;
}

interface EventItem {
  id: string;
  name: string;
  dateEvent: string;
  location?: string;
  description?: string;
  categoryId: string;
  speakerId: string;
  category?: { name: string };
  speaker?: { name: string };
}

interface UserItem {
  id: number;
  Username: string;
  foto: string;
  createdAt: string;
}

interface AuthState {
  isAuthenticated: boolean;
  user: string | null;
  token: string | null;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;

  categories: CategoryItem[];
  speakers: SpeakerItem[];
  events: EventItem[];
  users: UserItem[];
  isLoading: boolean;

  fetchCategories: () => Promise<void>;
  createCategory: (name: string) => Promise<boolean>;
  updateCategory: (id: string, name: string) => Promise<boolean>;
  deleteCategory: (id: string) => Promise<boolean>;

  fetchSpeakers: () => Promise<void>;
  createSpeaker: (data: Omit<SpeakerItem, "id">) => Promise<boolean>;
  updateSpeaker: (id: string, data: Omit<SpeakerItem, "id">) => Promise<boolean>;
  deleteSpeaker: (id: string) => Promise<boolean>;

  fetchEvents: () => Promise<void>;
  createEvent: (data: Omit<EventItem, "id">) => Promise<boolean>;
  updateEvent: (id: string, data: Omit<EventItem, "id">) => Promise<boolean>;
  deleteEvent: (id: string) => Promise<boolean>;

  fetchUsers: () => Promise<void>;
  deleteUser: (id: number) => Promise<boolean>;
}

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      user: null,
      token: null,
      categories: [],
      speakers: [],
      events: [],
      users: [],
      isLoading: false,

      // ================= LOGIN & LOGOUT =================
      login: async (username, password) => {
        try {
          const response = await fetch(`${API_URL}/auth`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ username, password }),
          });
          if (response.ok) {
            const data = await response.json();
            set({
              isAuthenticated: true,
              user: data.data.user.username,
              token: data.data.token,
            });
            return true;
          }
          return false;
        } catch (error) {
          console.error("Error login:", error);
          return false;
        }
      },

      logout: () => set({ isAuthenticated: false, user: null, token: null }),

      // ================= CATEGORY =================
      fetchCategories: async () => {
        try {
          const response = await fetch(`${API_URL}/categories`);
          if (response.ok) {
            const data = await response.json();
            set({ categories: data });
          }
        } catch (error) {
          console.error("Error fetch kategori:", error);
        }
      },

      createCategory: async (name) => {
        try {
          const response = await fetch(`${API_URL}/categories`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name }),
          });
          if (response.ok) { await get().fetchCategories(); return true; }
          return false;
        } catch { return false; }
      },

      updateCategory: async (id, name) => {
        try {
          const response = await fetch(`${API_URL}/categories/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name }),
          });
          if (response.ok) { await get().fetchCategories(); return true; }
          return false;
        } catch { return false; }
      },

      deleteCategory: async (id) => {
        try {
          const response = await fetch(`${API_URL}/categories/${id}`, { method: "DELETE" });
          if (response.ok) { await get().fetchCategories(); return true; }
          return false;
        } catch { return false; }
      },

      // ================= PEMBICARA =================
      fetchSpeakers: async () => {
        try {
          const response = await fetch(`${API_URL}/pembicara`);
          if (response.ok) {
            const data = await response.json();
            set({ speakers: data });
          }
        } catch (error) {
          console.error("Error fetch pembicara:", error);
        }
      },

      createSpeaker: async (data) => {
        try {
          const response = await fetch(`${API_URL}/pembicara`, {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${get().token}` },
            body: JSON.stringify(data),
          });
          if (response.ok) { await get().fetchSpeakers(); return true; }
          return false;
        } catch { return false; }
      },

      updateSpeaker: async (id, data) => {
        try {
          const response = await fetch(`${API_URL}/pembicara/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${get().token}` },
            body: JSON.stringify(data),
          });
          if (response.ok) { await get().fetchSpeakers(); return true; }
          return false;
        } catch { return false; }
      },

      deleteSpeaker: async (id) => {
        try {
          const response = await fetch(`${API_URL}/pembicara/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${get().token}` },
          });
          if (response.ok) { await get().fetchSpeakers(); return true; }
          return false;
        } catch { return false; }
      },

      // ================= EVENT =================
      fetchEvents: async () => {
        set({ isLoading: true });
        try {
          const response = await fetch(`${API_URL}/events`);
          if (response.ok) {
            const data = await response.json();
            set({ events: data, isLoading: false });
          } else {
            set({ isLoading: false });
          }
        } catch (error) {
          console.error("Error fetch event:", error);
          set({ isLoading: false });
        }
      },

      createEvent: async (data) => {
        try {
          const response = await fetch(`${API_URL}/events`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          });
          if (response.ok) { await get().fetchEvents(); return true; }
          return false;
        } catch (error) {
          console.error("Error create event:", error);
          return false;
        }
      },

      updateEvent: async (id, data) => {
        try {
          const response = await fetch(`${API_URL}/events/${id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          });
          if (response.ok) { await get().fetchEvents(); return true; }
          return false;
        } catch { return false; }
      },

      deleteEvent: async (id) => {
        try {
          const response = await fetch(`${API_URL}/events/${id}`, { method: "DELETE" });
          if (response.ok) { await get().fetchEvents(); return true; }
          return false;
        } catch { return false; }
      },

      // ================= USER =================
      fetchUsers: async () => {
        try {
          const response = await fetch(`${API_URL}/users`);
          if (response.ok) {
            const data = await response.json();
            set({ users: data });
          }
        } catch (error) {
          console.error("Error fetch users:", error);
        }
      },

      deleteUser: async (id) => {
        try {
          const response = await fetch(`${API_URL}/users/${id}`, { method: "DELETE" });
          if (response.ok) { await get().fetchUsers(); return true; }
          return false;
        } catch { return false; }
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        user: state.user,
        token: state.token,
      }),
    }
  )
);