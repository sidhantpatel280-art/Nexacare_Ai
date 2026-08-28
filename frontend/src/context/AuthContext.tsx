import React, { createContext, useContext, useEffect, useState } from "react";

import api from "../api/client";
import type { User } from "../types";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{
  children: React.ReactNode;
}> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // ============================================================
  // FETCH CURRENT USER
  // ============================================================

  const fetchMe = async () => {
    try {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        setUser(null);
        return;
      }

      const { data } = await api.get("/auth/me");

      console.log("CURRENT AUTH USER:", data.user);

      setUser(data.user);
    } catch (error) {
      console.error("AUTH ME ERROR:", error);

      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");

      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  // ============================================================
  // INITIAL SESSION
  // ============================================================

  useEffect(() => {
    fetchMe();
  }, []);

  // ============================================================
  // SAVE SESSION
  // ============================================================

  const persistSession = (data: any) => {
    if (!data?.accessToken || !data?.user) {
      throw new Error("Invalid login response");
    }

    localStorage.setItem("accessToken", data.accessToken);

    if (data.refreshToken) {
      localStorage.setItem("refreshToken", data.refreshToken);
    }

    console.log("LOGIN USER:", data.user);
    console.log("LOGIN ROLE:", data.user.role);

    setUser(data.user);
  };

  // ============================================================
  // LOGIN
  // ============================================================

  const login = async (email: string, password: string) => {
    // Remove old session before creating a new one.
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");

    setUser(null);

    const { data } = await api.post("/auth/login", {
      email,
      password,
    });

    persistSession(data);

    // Verify the newly created session from backend.
    try {
      const meResponse = await api.get("/auth/me");

      console.log("VERIFIED LOGIN USER:", meResponse.data.user);

      setUser(meResponse.data.user);
    } catch (error) {
      console.error("LOGIN SESSION VERIFICATION FAILED:", error);

      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");

      setUser(null);

      throw error;
    }
  };

  // ============================================================
  // REGISTER
  // ============================================================

  const register = async (name: string, email: string, password: string) => {
    const { data } = await api.post("/auth/register", {
      name,
      email,
      password,
    });

    persistSession(data);
  };

  // ============================================================
  // LOGOUT
  // ============================================================

  const logout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");

    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// ============================================================
// USE AUTH
// ============================================================

export const useAuth = () => {
  const ctx = useContext(AuthContext);

  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return ctx;
};
