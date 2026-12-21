import Link from "next/link";
import { backendAdmin } from "@/lib/server/backend";
import { fetchCursos } from "@/lib/courses";
import { ESTADOS, formatarData, labelEstado, queryDe, type Filtros, type ListaResposta } from "@/lib/admin-types";
import { PROVINCIAS } from "@/lib/provincias";

export const dynamic = "force-dynamic";

const POR_PAGINA = 20;

const campo = "h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary";

export default async function ContactosPage({ searchParams }: { searchParams: Promise<Filtros> }) {
  const sp = await searchParams;
  const pagina = Math.max(1, Number(sp.page) || 1);
  const query = queryDe(sp, { page: pagina, limit: POR_PAGINA });

  const [lista, cursosPolitec, cursosUnitec] = await Promise.all([
    backendAdmin<ListaResposta>(`/marketing/leads?${query}`),
    fetchCursos("POLITEC").catch(() => []),
    fetchCursos("UNITEC").catch(() => []),
  ]);
  const cursos = [...cursosPolitec, ...cursosUnitec];

  const linkPagina = (n: number) => `/admin/leads?${queryDe(sp, { page: n })}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-darkBlue">Contactos</h1>
          <p className="text-sm text-muted-foreground">{lista.total} resultado(s)</p>
        </div>
        <a
          href={`/api/admin/leads/export?${queryDe(sp)}`}
          className="inline-flex h-11 items-center rounded-xl border border-border bg-card px-4 text-sm font-semibold text-darkBlue hover:bg-accent"
        >
          Exportar Excel / CSV
        </a>
      </div>

      <form className="surface-card grid gap-3 bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">
        <input name="search" defaultValue={sp.search} placeholder="Pesquisar por nome" className={campo} />
        <select name="instituicao" defaultValue={sp.instituicao ?? ""} className={campo}>
          <option value="">Todas as instituições</option>
          <option value="POLITEC">POLITEC</option>
          <option value="UNITEC">UNITEC</option>
        </select>
        <select name="provincia" defaultValue={sp.provincia ?? ""} className={campo}>
          <option value="">Todas as províncias</option>
          {PROVINCIAS.map((p) => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
        <select name="cursoId" defaultValue={sp.cursoId ?? ""} className={campo}>
          <option value="">Todos os cursos</option>
          {cursos.map((c) => (
            <option key={c.id} value={c.id}>{c.nome}</option>
          ))}
        </select>
        <select name="estado" defaultValue={sp.estado ?? ""} className={campo}>
          <option value="">Todos os estados</option>
          {ESTADOS.map((e) => (
            <option key={e.valor} value={e.valor}>{e.label}</option>
          ))}
        </select>
        <input name="utm_source" defaultValue={sp.utm_source} placeholder="Fonte (ex.: instagram)" className={campo} />
        <input name="utm_campaign" defaultValue={sp.utm_campaign} placeholder="Campanha" className={campo} />
        <div className="grid grid-cols-2 gap-2">
          <input type="date" name="dataInicio" defaultValue={sp.dataInicio} aria-label="Data de início" className={campo} />
          <input type="date" name="dataFim" defaultValue={sp.dataFim} aria-label="Data de fim" className={campo} />
        </div>
        <div className="flex gap-2 sm:col-span-2 lg:col-span-4">
          <button type="submit" className="h-11 flex-1 rounded-xl bg-gradient-primary px-4 text-sm font-semibold text-primary-foreground">
            Filtrar
          </button>
          <Link href="/admin/leads" className="inline-flex h-11 items-center rounded-xl border border-border px-4 text-sm font-semibold text-darkBlue hover:bg-accent">
            Limpar
          </Link>
        </div>
      </form>

      <div className="surface-card overflow-x-auto bg-card">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="border-b border-border bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-semibold">Data</th>
              <th className="px-4 py-3 font-semibold">Nome</th>
              <th className="px-4 py-3 font-semibold">Contacto</th>
              <th className="px-4 py-3 font-semibold">Província</th>
              <th className="px-4 py-3 font-semibold">Instituição</th>
              <th className="px-4 py-3 font-semibold">Modalidade</th>
              <th className="px-4 py-3 font-semibold">Curso</th>
              <th className="px-4 py-3 font-semibold">Fonte</th>
              <th className="px-4 py-3 font-semibold">Estado</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {lista.data.length === 0 && (
              <tr>
                <td colSpan={9} className="px-4 py-10 text-center text-muted-foreground">Nenhum contacto encontrado.</td>
              </tr>
            )}
            {lista.data.map((l) => (
              <tr key={l.id} className="hover:bg-muted/40">
                <td className="whitespace-nowrap px-4 py-3">
                  <Link href={`/admin/leads/${l.id}`} className="text-primary hover:underline">{formatarData(l.createdAt)}</Link>
                </td>
                <td className="px-4 py-3 font-semibold text-darkBlue">{l.nome}</td>
                <td className="whitespace-nowrap px-4 py-3">{l.telefone}</td>
                <td className="px-4 py-3">{l.provincia}</td>
                <td className="px-4 py-3">{l.instituicao}</td>
                <td className="px-4 py-3">{l.modalidade ?? "—"}</td>
                <td className="px-4 py-3">{l.cursoNome}</td>
                <td className="px-4 py-3">{l.origem?.utm_source ?? "Acesso directo"}</td>
                <td className="px-4 py-3">{labelEstado(l.estado)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {lista.totalPages > 1 && (
        <nav className="flex items-center justify-between text-sm">
          {pagina > 1 ? (
            <Link href={linkPagina(pagina - 1)} className="rounded-xl border border-border bg-card px-4 py-2 font-semibold text-darkBlue">← Anterior</Link>
          ) : <span />}
          <span className="text-muted-foreground">Página {pagina} de {lista.totalPages}</span>
          {pagina < lista.totalPages ? (
            <Link href={linkPagina(pagina + 1)} className="rounded-xl border border-border bg-card px-4 py-2 font-semibold text-darkBlue">Seguinte →</Link>
          ) : <span />}
        </nav>
      )}
    </div>
  );
}
