import { api } from "./api";
import type { AuthResponse, User } from "../types/auth";

// Service object pattern
export const authService = {
  signup: async (name: string, email: string, password: string) => {
    const { data } = await api.post<AuthResponse>("/auth/signup", {
      name,
      email,
      password,
    });

    return data;
  },

  signin: async (email: string, password: string) => {
    const { data } = await api.post<AuthResponse>("/auth/signin", {
      email,
      password,
    });

    return data;
  },

  getMe: async () => {
    const { data } = await api.get<{ user: User }>("/users/me");

    return data.user;
  },
};
