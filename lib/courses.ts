import { CURSOS_URL_BY_INSTITUICAO, type Instituicao } from "@/config/routes";
import type { Curso } from "@/lib/types";

/**
 * Devolve os cursos de uma instituição. Se a URL não estiver configurada
 * (ex.: UNITEC ainda sem backend) devolve lista vazia.
 */
export async function fetchCursos(instituicao: Instituicao): Promise<Curso[]> {
  const url = CURSOS_URL_BY_INSTITUICAO[instituicao];
  if (!url) return [];

  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`Erro ao carregar cursos (${res.status})`);
  const data: unknown = await res.json();
  return Array.isArray(data) ? (data as Curso[]) : [];
}
