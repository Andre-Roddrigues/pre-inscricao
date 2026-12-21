import Link from "next/link";
import { backendAdmin } from "@/lib/server/backend";
import { fetchAllLeads } from "@/lib/server/admin-data";
import type { ListaResposta } from "@/lib/admin-types";
import { dataLocal, formatarData, labelEstado } from "@/lib/admin-types";

export const dynamic = "force-dynamic";

async function contar(filtros: string) {
  const r = await backendAdmin<ListaResposta>(`/marketing/leads?limit=1&${filtros}`);
  return r.total;
}

export default async function AdminDashboard() {
  const agora = new Date();
  const hoje = dataLocal(agora);
  const seteDias = dataLocal(new Date(agora.getTime() - 6 * 86400000));

  const [total, politec, unitec, deHoje, ultimos7, todos] = await Promise.all([
    contar(""),
    contar("instituicao=POLITEC"),
    contar("instituicao=UNITEC"),
    contar(`dataInicio=${hoje}`),
    contar(`dataInicio=${seteDias}`),
    fetchAllLeads("", 20), // até 2.000 contactos para contar modalidades e mostrar os recentes
  ]);

  const presencial = todos.filter((l) => l.modalidade === "Presencial").length;
  const online = todos.filter((l) => l.modalidade === "Online").length;
  const recentes = todos.slice(0, 6);

  const cartoes: { titulo: string; valor: number; href?: string }[] = [
    { titulo: "Total de contactos", valor: total, href: "/admin/leads" },
    { titulo: "POLITEC", valor: politec, href: "/admin/leads?instituicao=POLITEC" },
    { titulo: "UNITEC", valor: unitec, href: "/admin/leads?instituicao=UNITEC" },
    { titulo: "UNITEC · Presencial", valor: presencial },
    { titulo: "UNITEC · Online", valor: online },
    { titulo: "Recebidos hoje", valor: deHoje, href: `/admin/leads?dataInicio=${hoje}` },
    { titulo: "Últimos 7 dias", valor: ultimos7, href: `/admin/leads?dataInicio=${seteDias}` },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-darkBlue">Painel</h1>
        <p className="text-sm text-muted-foreground">Resumo das pré-inscrições recebidas.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cartoes.map((c) => {
          const conteudo = (
            <>
              <p className="text-sm text-muted-foreground">{c.titulo}</p>
              <p className="mt-2 font-display text-3xl font-bold text-darkBlue">{c.valor}</p>
            </>
          );
          return c.href ? (
            <Link key={c.titulo} href={c.href} className="surface-card bg-card p-5 transition hover:-translate-y-0.5">
              {conteudo}
            </Link>
          ) : (
            <div key={c.titulo} className="surface-card bg-card p-5">
              {conteudo}
            </div>
          );
        })}
      </div>

      <section className="surface-card overflow-hidden bg-card">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <h2 className="font-display text-lg font-bold text-darkBlue">Últimas pré-inscrições</h2>
          <Link href="/admin/leads" className="text-sm font-semibold text-primary hover:underline">Ver todas</Link>
        </div>
        {recentes.length === 0 ? (
          <p className="p-6 text-sm text-muted-foreground">Ainda não há pré-inscrições.</p>
        ) : (
          <ul className="divide-y divide-border">
            {recentes.map((l) => (
              <li key={l.id}>
                <Link href={`/admin/leads/${l.id}`} className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-muted/50">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-darkBlue">{l.nome}</span>
                    <span className="block truncate text-sm text-muted-foreground">
                      {l.cursoNome} · {l.instituicao}
                    </span>
                  </span>
                  <span className="shrink-0 text-right text-xs text-muted-foreground">
                    <span className="block">{formatarData(l.createdAt)}</span>
                    <span className="block font-medium">{labelEstado(l.estado)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
