import { useEffect, useState, type ReactNode } from "react";
import { authService } from "../services/auth.service";
import { AuthContext } from "./AuthContext";
import type { User } from "../types/auth";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(() => {
    return !!localStorage.getItem("sweety_token");
  });

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem("sweety_token");

      if (!token) return;

      try {
        const user = await authService.getMe();

        setUser(user);
      } catch {
        localStorage.removeItem("sweety_token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    };
    checkAuth();
  }, []);

  const signin = async (email: string, password: string) => {
    const { user, token } = await authService.signin(email, password);

    localStorage.setItem("sweety_token", token);

    setUser(user);
  };

  const signup = async (name: string, email: string, password: string) => {
    const { user, token } = await authService.signup(name, email, password);

    localStorage.setItem("sweety_token", token);
    setUser(user);
  };

  const logout = () => {
    localStorage.removeItem("sweety_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, signin, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
