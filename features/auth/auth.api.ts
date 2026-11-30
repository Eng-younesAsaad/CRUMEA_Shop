import { apiRequest } from "@/lib/api/client";
import { type AuthPayload, type AuthUser } from "./auth.types";
import {
  authResponseSchema,
  logoutResponseSchema,
  meResponseSchema,
  type LoginFormData,
  type RegisterFormData,
} from "./auth.schema";

export async function registerUser(
  input: RegisterFormData
): Promise<AuthPayload> {
  return apiRequest("/api/auth/register", authResponseSchema, {
    method: "POST",
    body: JSON.stringify({
      fullName: input.fullName.trim(),
      email: input.email.trim().toLowerCase(),
      password: input.password,
    }),
  });
}

export async function loginUser(input: LoginFormData): Promise<AuthPayload> {
  return apiRequest("/api/auth/login", authResponseSchema, {
    method: "POST",
    body: JSON.stringify({
      email: input.email.trim().toLowerCase(),
      password: input.password,
    }),
  });
}

export async function refreshSession(): Promise<AuthPayload> {
  return apiRequest("/api/auth/refresh", authResponseSchema, {
    method: "POST",
  });
}

export async function logoutUser(): Promise<{ loggedOut: boolean }> {
  return apiRequest("/api/auth/logout", logoutResponseSchema, {
    method: "POST",
  });
}

export async function getCurrentUser(
  accessToken: string
): Promise<{ user: AuthUser }> {
  return apiRequest("/api/auth/me", meResponseSchema, {
    method: "GET",
    accessToken,
  });
}
