import { backendAdmin } from "@/lib/server/backend";
import type { LeadAdmin, ListaResposta } from "@/lib/admin-types";

/** Lê todas as páginas de contactos que correspondem aos filtros (máx. maxPaginas × 100). */
export async function fetchAllLeads(filtros: string, maxPaginas = 50): Promise<LeadAdmin[]> {
  const todos: LeadAdmin[] = [];
  for (let page = 1; page <= maxPaginas; page++) {
    const q = new URLSearchParams(filtros);
    q.set("page", String(page));
    q.set("limit", "100");
    const r = await backendAdmin<ListaResposta>(`/marketing/leads?${q.toString()}`);
    todos.push(...r.data);
    if (page >= r.totalPages) break;
  }
  return todos;
}
