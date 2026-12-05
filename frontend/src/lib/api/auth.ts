import { ApiError, api } from "./client";
import type { Session } from "./types";

export async function fetchSession(): Promise<Session | null> {
  try {
    return await api.get<Session>("/api/auth/me");
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

export async function loginTeacher(email: string, password: string): Promise<Session> {
  return api.post<Session>("/api/auth/login", { email, password });
}

export async function registerTeacher(
  email: string,
  password: string
): Promise<Session> {
  return api.post<Session>("/api/auth/register", { email, password });
}

export async function logoutTeacher(): Promise<void> {
  await api.post<{ ok: boolean }>("/api/auth/logout");
}
