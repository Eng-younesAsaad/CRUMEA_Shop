"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { type z } from "zod";
import { ApiError, apiRequest, type FetchOptions } from "@/lib/api/client";
import {
  loginUser,
  logoutUser,
  refreshSession,
  registerUser,
} from "./auth.api";
import { type LoginFormData, type RegisterFormData } from "./auth.schema";
import { type AuthPayload, type AuthUser } from "./auth.types";

export interface AuthContextValue {
  user: AuthUser | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  login: (input: LoginFormData) => Promise<AuthUser>;
  register: (input: RegisterFormData) => Promise<AuthUser>;
  logout: () => Promise<void>;
  authenticatedRequest: <T>(
    path: string,
    schema: z.ZodType<T>,
    options?: FetchOptions
  ) => Promise<T>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}): React.ReactElement {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const tokenRef = useRef<string | null>(null);

  const applySession = useCallback((payload: AuthPayload | null) => {
    const nextToken = payload ? payload.accessToken : null;
    tokenRef.current = nextToken;
    setAccessToken(nextToken);
    setUser(payload ? payload.user : null);
  }, []);

  useEffect(() => {
    let active = true;
    refreshSession()
      .then((payload) => {
        if (active) applySession(payload);
      })
      .catch(() => {
        if (active) applySession(null);
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applySession]);

  const login = useCallback(
    async (input: LoginFormData): Promise<AuthUser> => {
      const payload = await loginUser(input);
      applySession(payload);
      return payload.user;
    },
    [applySession]
  );

  const register = useCallback(
    async (input: RegisterFormData): Promise<AuthUser> => {
      const payload = await registerUser(input);
      applySession(payload);
      return payload.user;
    },
    [applySession]
  );

  const logout = useCallback(async (): Promise<void> => {
    try {
      await logoutUser();
    } catch {
      // Always clear in-memory session even if network call fails
    } finally {
      applySession(null);
    }
  }, [applySession]);

  const authenticatedRequest = useCallback(
    async <T,>(
      path: string,
      schema: z.ZodType<T>,
      options?: FetchOptions
    ): Promise<T> => {
      const currentToken =
        options?.accessToken ?? tokenRef.current ?? undefined;
      try {
        return await apiRequest(path, schema, {
          ...options,
          accessToken: currentToken,
        });
      } catch (err) {
        if (err instanceof ApiError && err.statusCode === 401) {
          try {
            const refreshed = await refreshSession();
            applySession(refreshed);
            return await apiRequest(path, schema, {
              ...options,
              accessToken: refreshed.accessToken,
            });
          } catch {
            applySession(null);
            throw err;
          }
        }
        throw err;
      }
    },
    [applySession]
  );

  const value: AuthContextValue = {
    user,
    accessToken,
    isAuthenticated: user !== null && accessToken !== null,
    isAdmin: user?.role === "ADMIN",
    isLoading,
    login,
    register,
    logout,
    authenticatedRequest,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
