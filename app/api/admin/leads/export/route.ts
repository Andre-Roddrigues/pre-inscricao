import { adminAutenticado } from "@/lib/server/session";
import { fetchAllLeads } from "@/lib/server/admin-data";
import { dataLocal, formatarData, labelEstado, queryDe, type Filtros } from "@/lib/admin-types";

export const runtime = "nodejs";

const celula = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;

export async function GET(req: Request) {
  if (!(await adminAutenticado())) return new Response("Não autorizado.", { status: 401 });

  const sp = Object.fromEntries(new URL(req.url).searchParams) as Filtros;
  const leads = await fetchAllLeads(queryDe(sp), 500);

  const cabecalho = [
    "Data", "ID", "Nome", "Contacto", "Província", "Instituição", "Modalidade",
    "Curso", "Estado", "Fonte", "Meio", "Campanha", "Conteúdo", "Notas",
  ];
  const linhas = leads.map((l) => [
    formatarData(l.createdAt), l.id, l.nome, l.telefone, l.provincia, l.instituicao,
    l.modalidade ?? "", l.cursoNome, labelEstado(l.estado),
    l.origem?.utm_source ?? "", l.origem?.utm_medium ?? "", l.origem?.utm_campaign ?? "",
    l.origem?.utm_content ?? "", l.notas ?? "",
  ]);
  // Ponto e vírgula + BOM para o Excel em português abrir com as colunas certas.
  const csv = [cabecalho, ...linhas].map((linha) => linha.map(celula).join(";")).join("\r\n");

  return new Response("\uFEFF" + csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="contactos-${dataLocal(new Date())}.csv"`,
    },
  });
}
