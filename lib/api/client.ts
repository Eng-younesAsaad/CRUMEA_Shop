import { z } from "zod";
import { getClientApiBaseUrl, getServerApiBaseUrl } from "./env";

export const API_BASE_URL =
  typeof window === "undefined" ? getServerApiBaseUrl() : getClientApiBaseUrl();

export type ApiDiagnosticMode = "normal" | "delay" | "fail" | "empty";

export class ApiError extends Error {
  readonly statusCode: number;
  readonly statusText: string;
  readonly details: unknown;

  constructor(
    message: string,
    statusCode: number,
    statusText: string,
    details?: unknown
  ) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.statusText = statusText;
    this.details = details;
  }
}

export interface FetchOptions extends RequestInit {
  modeOverride?: ApiDiagnosticMode;
  accessToken?: string;
  next?: { revalidate?: number | false; tags?: string[] };
}

const apiErrorEnvelopeSchema = z.object({
  success: z.literal(false),
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.unknown().optional(),
  }),
});

const apiSuccessEnvelopeSchema = z.object({
  success: z.literal(true),
  data: z.unknown(),
  meta: z.record(z.string(), z.unknown()).optional(),
});

export function resolveEndpointUrl(
  path: string,
  mode: ApiDiagnosticMode = "normal"
): string {
  const baseUrl =
    typeof window === "undefined"
      ? getServerApiBaseUrl()
      : getClientApiBaseUrl();
  const cleanPath = path.startsWith("/") ? path : `/${path}`;
  return mode === "normal"
    ? `${baseUrl}${cleanPath}`
    : `${baseUrl}${cleanPath}`;
}

export function detectModeFromSearchParams(
  params?: Record<string, string | string[] | undefined>
): ApiDiagnosticMode {
  if (!params) return "normal";
  const modeVal =
    typeof params["mode"] === "string" ? params["mode"] : undefined;
  if (modeVal === "delay" || modeVal === "fail" || modeVal === "empty")
    return modeVal;
  if (params["delay"] !== undefined) return "delay";
  if (params["fail"] !== undefined) return "fail";
  if (params["empty"] !== undefined) return "empty";
  return "normal";
}

async function applyDiagnosticMode(mode: ApiDiagnosticMode): Promise<void> {
  if (mode === "delay")
    await new Promise((resolve) => setTimeout(resolve, 3000));
  if (mode === "fail") {
    throw new ApiError(
      "Simulated 500 server failure",
      500,
      "Internal Server Error"
    );
  }
}

function buildHeaders(options?: FetchOptions): Headers {
  const headers = new Headers(options?.headers);
  if (!headers.has("Content-Type"))
    headers.set("Content-Type", "application/json");
  if (options?.accessToken)
    headers.set("Authorization", `Bearer ${options.accessToken}`);
  return headers;
}

export async function apiRequest<T>(
  path: string,
  schema: z.ZodType<T>,
  options?: FetchOptions
): Promise<T> {
  const mode = options?.modeOverride ?? "normal";
  await applyDiagnosticMode(mode);
  if (mode === "empty") {
    const emptyParsed = schema.safeParse([]);
    if (emptyParsed.success) return emptyParsed.data;
  }

  const finalUrl = path.startsWith("http")
    ? path
    : resolveEndpointUrl(path, mode);
  const isGet = !options?.method || options.method === "GET";
  const fetchInit: RequestInit & {
    next?: { revalidate?: number | false; tags?: string[] };
  } = {
    ...options,
    credentials: options?.credentials ?? "include",
    headers: buildHeaders(options),
  };
  if (mode === "normal" && !options?.cache && isGet) {
    fetchInit.next = options?.next ?? { revalidate: 60 };
  } else if (!options?.next) {
    fetchInit.cache = options?.cache ?? "no-store";
  }

  const response = await fetch(finalUrl, fetchInit);
  const rawBody: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const parsedErr = apiErrorEnvelopeSchema.safeParse(rawBody);
    const errMsg = parsedErr.success
      ? parsedErr.data.error.message
      : `API Request Failed [${response.status} ${response.statusText}]`;
    const errDetails = parsedErr.success
      ? parsedErr.data.error.details
      : rawBody;
    throw new ApiError(
      errMsg,
      response.status,
      response.statusText,
      errDetails
    );
  }

  const envelope = apiSuccessEnvelopeSchema.safeParse(rawBody);
  const payload = envelope.success ? envelope.data.data : rawBody;
  const parsed = schema.safeParse(payload);
  if (!parsed.success) {
    throw new ApiError(
      "API response failed schema validation",
      response.status,
      response.statusText,
      parsed.error.issues
    );
  }
  return parsed.data;
}

export async function fetchJson<T>(
  url: string,
  validator: (data: unknown) => data is T,
  options?: FetchOptions
): Promise<T> {
  return apiRequest(url, z.custom<T>(validator), options);
}
