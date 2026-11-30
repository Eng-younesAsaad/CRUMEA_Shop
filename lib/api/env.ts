import { z } from "zod";

const DEFAULT_API_BASE_URL = "http://localhost:4000";

const apiUrlSchema = z.string().url();

function normalizeBaseUrl(rawUrl: string | undefined): string {
  const candidate = rawUrl?.trim() || DEFAULT_API_BASE_URL;
  const parsed = apiUrlSchema.safeParse(candidate);
  const validUrl = parsed.success ? parsed.data : DEFAULT_API_BASE_URL;
  return validUrl.replace(/\/+$/, "");
}

export function getServerApiBaseUrl(): string {
  return normalizeBaseUrl(
    process.env.API_URL ??
      process.env.NEXT_PUBLIC_API_URL ??
      DEFAULT_API_BASE_URL
  );
}

export function getClientApiBaseUrl(): string {
  return normalizeBaseUrl(
    process.env.NEXT_PUBLIC_API_URL ?? DEFAULT_API_BASE_URL
  );
}
