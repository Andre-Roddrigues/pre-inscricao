// Chamadas ao backend. Só para uso no servidor (route handlers e server components).

export class BackendError extends Error {
  status: number;
  retryAfter: string | null;
  constructor(status: number, message: string, retryAfter: string | null = null) {
    super(message);
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

type Opcoes = RequestInit & { admin?: boolean };

export async function backend<T>(path: string, { admin = false, ...init }: Opcoes = {}): Promise<T> {
  const base = process.env.BACKEND_API_URL;
  if (!base) throw new BackendError(500, "BACKEND_API_URL não está configurado.");

  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");
  if (init.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  if (admin && process.env.BACKEND_ADMIN_TOKEN) {
    headers.set("Authorization", `Bearer ${process.env.BACKEND_ADMIN_TOKEN}`);
  }

  let res: Response;
  try {
    res = await fetch(`${base}${path}`, { ...init, headers, cache: "no-store" });
  } catch {
    throw new BackendError(502, "Não foi possível contactar o servidor.");
  }

  const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
  if (!res.ok) {
    throw new BackendError(res.status, data.message ?? data.error ?? `Erro ${res.status}`, res.headers.get("Retry-After"));
  }
  return data as T;
}

export const backendAdmin = <T>(path: string, init: RequestInit = {}) => backend<T>(path, { ...init, admin: true });
