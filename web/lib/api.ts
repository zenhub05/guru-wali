export class ApiError extends Error {
  status: number;
  detail: string;

  constructor(status: number, detail: string) {
    super(detail || `API error: ${status}`);
    this.name = "ApiError";
    this.status = status;
    this.detail = detail;
  }
}

export function buildUrl(
  path: string,
  params?: Record<string, string | number | boolean | undefined | null>
): string {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";
  const url = new URL(path, baseUrl);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

async function request<T>(
  method: string,
  path: string,
  options?: {
    params?: Record<string, string | number | boolean | undefined | null>;
    body?: unknown;
    headers?: Record<string, string>;
  }
): Promise<T> {
  const url = buildUrl(path, options?.params);
  const headers: Record<string, string> = {
    ...options?.headers,
  };

  let body: BodyInit | undefined = undefined;
  if (options?.body !== undefined) {
    if (options.body instanceof FormData) {
      body = options.body;
    } else {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(options.body);
    }
  }

  const res = await fetch(url, {
    method,
    headers,
    body,
    credentials: "include",
  });

  if (!res.ok) {
    let detail = "";
    try {
      const data = await res.json();
      detail = data.detail || (typeof data === "string" ? data : JSON.stringify(data));
    } catch {
      detail = res.statusText;
    }
    throw new ApiError(res.status, detail);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return res.json() as Promise<T>;
  }

  return res.blob() as unknown as Promise<T>;
}

export const api = {
  get: <T>(path: string, params?: Record<string, string | number | boolean | undefined | null>) =>
    request<T>("GET", path, { params }),
  post: <T>(path: string, body?: unknown, params?: Record<string, string | number | boolean | undefined | null>) =>
    request<T>("POST", path, { body, params }),
  put: <T>(path: string, body?: unknown, params?: Record<string, string | number | boolean | undefined | null>) =>
    request<T>("PUT", path, { body, params }),
  patch: <T>(path: string, body?: unknown, params?: Record<string, string | number | boolean | undefined | null>) =>
    request<T>("PATCH", path, { body, params }),
  del: <T>(path: string, params?: Record<string, string | number | boolean | undefined | null>) =>
    request<T>("DELETE", path, { params }),
};

