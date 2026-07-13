"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

type User = {
  userId: string;
  name: string;
  email: string;
};

type AuthContextType = {
  user: User | null;
  loading: boolean;
  login: (user: User) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: () => {},
  logout: () => {},
});

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("carygo_user");
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem("carygo_user");
      }
    }
    setLoading(false);
  }, []);

  function loginUser(u: User) {
    localStorage.setItem("carygo_user", JSON.stringify(u));
    setUser(u);
  }

  function logout() {
    localStorage.removeItem("carygo_user");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login: loginUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
