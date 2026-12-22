import Link from "next/link";
import { backendAdmin } from "@/lib/server/backend";
import { fetchCursos } from "@/lib/courses";
import {
  ESTADOS,
  formatarData,
  labelEstado,
  queryDe,
  type Filtros,
  type ListaResposta,
} from "@/lib/admin-types";
import { PROVINCIAS } from "@/lib/provincias";
import { EstadoQuickForm } from "@/components/admin/estado-quick-form";

export const dynamic = "force-dynamic";

const POR_PAGINA = 20;

const campo =
  "h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary";

/* Cores por estado (ajusta aos teus valores reais de ESTADOS) */
const ESTADO_STYLES: Record<string, string> = {
  novo: "bg-blue-100 text-blue-800 border-blue-200",
  contactado: "bg-amber-100 text-amber-800 border-amber-200",
  qualificado: "bg-violet-100 text-violet-800 border-violet-200",
  inscrito: "bg-emerald-100 text-emerald-800 border-emerald-200",
  perdido: "bg-rose-100 text-rose-800 border-rose-200",
};

function estadoBadge(estado: string) {
  const cls = ESTADO_STYLES[estado] ?? "bg-muted text-muted-foreground border-border";
  return `inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cls}`;
}

function iniciais(nome: string) {
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export default async function ContactosPage({
  searchParams,
}: {
  searchParams: Promise<Filtros>;
}) {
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

  /* Contadores por estado (para o resumo no topo) */
  const contagem = ESTADOS.map((e) => ({
    ...e,
    total: lista.data.filter((l) => l.estado === e.valor).length,
  }));

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-darkBlue">Contactos</h1>
          <p className="text-sm text-muted-foreground">
            {lista.total} resultado(s) · página {pagina} de {lista.totalPages || 1}
          </p>
        </div>
        <a
          href={`/api/admin/leads/export?${queryDe(sp)}`}
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-card px-4 text-sm font-semibold text-darkBlue hover:bg-accent"
        >
          <span aria-hidden>⬇</span> Exportar Excel / CSV
        </a>
      </div>

      {/* Resumo por estado (comunicativo) */}
      {/* <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        {contagem.map((e) => (
          <Link
            key={e.valor}
            href={`/admin/leads?${queryDe(sp, { estado: e.valor, page: 1 })}`}
            className={`rounded-xl border p-3 transition hover:shadow-sm ${estadoBadge(e.valor)}`}
          >
            <div className="text-xs font-medium opacity-80">{e.label}</div>
            <div className="text-2xl font-bold leading-tight">{e.total}</div>
          </Link>
        ))}
      </div> */}

      {/* Filtros */}
      <form className="surface-card grid gap-3 bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-1">
          <label htmlFor="search" className="text-xs font-semibold text-muted-foreground">
            Pesquisar por nome
          </label>
          <input id="search" name="search" defaultValue={sp.search} placeholder="Ex.: Ana Silva" className={campo} />
        </div>

        <div className="space-y-1">
          <label htmlFor="instituicao" className="text-xs font-semibold text-muted-foreground">
            Instituição
          </label>
          <select id="instituicao" name="instituicao" defaultValue={sp.instituicao ?? ""} className={campo}>
            <option value="">Todas</option>
            <option value="POLITEC">POLITEC</option>
            <option value="UNITEC">UNITEC</option>
          </select>
        </div>

        <div className="space-y-1">
          <label htmlFor="provincia" className="text-xs font-semibold text-muted-foreground">
            Província
          </label>
          <select id="provincia" name="provincia" defaultValue={sp.provincia ?? ""} className={campo}>
            <option value="">Todas</option>
            {PROVINCIAS.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label htmlFor="cursoId" className="text-xs font-semibold text-muted-foreground">
            Curso
          </label>
          <select id="cursoId" name="cursoId" defaultValue={sp.cursoId ?? ""} className={campo}>
            <option value="">Todos</option>
            {cursos.map((c) => (
              <option key={c.id} value={c.id}>{c.nome}</option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label htmlFor="estado" className="text-xs font-semibold text-muted-foreground">
            Estado
          </label>
          <select id="estado" name="estado" defaultValue={sp.estado ?? ""} className={campo}>
            <option value="">Todos</option>
            {ESTADOS.map((e) => (
              <option key={e.valor} value={e.valor}>{e.label}</option>
            ))}
          </select>
        </div>

        {/* <div className="space-y-1">
          <label htmlFor="utm_source" className="text-xs font-semibold text-muted-foreground">
            Fonte (utm_source)
          </label>
          <input id="utm_source" name="utm_source" defaultValue={sp.utm_source} placeholder="Ex.: instagram" className={campo} />
        </div>

        <div className="space-y-1">
          <label htmlFor="utm_campaign" className="text-xs font-semibold text-muted-foreground">
            Campanha (utm_campaign)
          </label>
          <input id="utm_campaign" name="utm_campaign" defaultValue={sp.utm_campaign} placeholder="Ex.: outubro-2025" className={campo} />
        </div> */}

        <div className="space-y-1">
          <span className="text-xs font-semibold text-muted-foreground">Período</span>
          <div className="grid grid-cols-2 gap-2">
            <input type="date" name="dataInicio" defaultValue={sp.dataInicio} aria-label="Data de início" className={campo} />
            <input type="date" name="dataFim" defaultValue={sp.dataFim} aria-label="Data de fim" className={campo} />
          </div>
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

      {/* ===== TABELA (desktop) ===== */}
      <div className="surface-card hidden overflow-hidden bg-card md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border bg-muted/50 text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-semibold">Contacto</th>
              <th className="px-4 py-3 font-semibold">Local / Instituição</th>
              <th className="px-4 py-3 font-semibold">Curso</th>
              <th className="px-4 py-3 font-semibold">Fonte</th>
              <th className="px-4 py-3 font-semibold">Estado</th>
              <th className="px-4 py-3 text-right font-semibold">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {lista.data.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted-foreground">
                  Nenhum contacto encontrado.
                </td>
              </tr>
            )}
            {lista.data.map((l) => (
              <tr key={l.id} className="hover:bg-muted/40">
                <td className="px-4 py-3">
                  <Link href={`/admin/leads/${l.id}`} className="flex items-center gap-3 group">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-primary text-xs font-bold text-primary-foreground">
                      {iniciais(l.nome)}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-darkBlue group-hover:text-primary">
                        {l.nome}
                      </span>
                      <span className="block text-xs text-muted-foreground">{l.telefone}</span>
                    </span>
                  </Link>
                </td>
                <td className="px-4 py-3">
                  <span className="block font-medium text-darkBlue">{l.provincia}</span>
                  <span className="block text-xs text-muted-foreground">{l.instituicao}</span>
                </td>
                <td className="px-4 py-3">
                  <span className="block max-w-[180px] truncate">{l.cursoNome}</span>
                  <span className="block text-xs text-muted-foreground">{l.modalidade ?? "—"}</span>
                </td>
                <td className="px-4 py-3">
                  <span className="block">{l.origem?.utm_source ?? "Acesso directo"}</span>
                  <span className="block text-xs text-muted-foreground">
                    {formatarData(l.createdAt)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <EstadoQuickForm
                    id={l.id}
                    estadoAtual={l.estado}
                    estadoLabel={labelEstado(l.estado)}
                    className={estadoBadge(l.estado)}
                  />
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/leads/${l.id}`}
                    className="inline-flex h-9 items-center rounded-lg border border-border px-3 text-xs font-semibold text-darkBlue hover:bg-accent"
                  >
                    Ver
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ===== CARTÕES (mobile) ===== */}
      <div className="space-y-3 md:hidden">
        {lista.data.length === 0 && (
          <div className="surface-card bg-card p-6 text-center text-sm text-muted-foreground">
            Nenhum contacto encontrado.
          </div>
        )}
        {lista.data.map((l) => (
          <article key={l.id} className="surface-card bg-card p-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-primary text-xs font-bold text-primary-foreground">
                {iniciais(l.nome)}
              </span>
              <div className="min-w-0 flex-1">
                <Link href={`/admin/leads/${l.id}`} className="block truncate font-semibold text-darkBlue">
                  {l.nome}
                </Link>
                <a href={`tel:${l.telefone}`} className="text-sm text-primary">
                  {l.telefone}
                </a>
              </div>
              <span className="shrink-0 text-xs text-muted-foreground">{formatarData(l.createdAt)}</span>
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Província</dt>
                <dd className="font-medium text-darkBlue">{l.provincia}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Instituição</dt>
                <dd className="font-medium text-darkBlue">{l.instituicao}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-muted-foreground">Curso</dt>
                <dd className="font-medium text-darkBlue">
                  {l.cursoNome}
                  {l.modalidade ? <span className="text-muted-foreground"> · {l.modalidade}</span> : null}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-muted-foreground">Fonte</dt>
                <dd className="font-medium text-darkBlue">{l.origem?.utm_source ?? "Acesso directo"}</dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <EstadoQuickForm
                id={l.id}
                estadoAtual={l.estado}
                estadoLabel={labelEstado(l.estado)}
                className={estadoBadge(l.estado)}
              />
              <Link
                href={`/admin/leads/${l.id}`}
                className="inline-flex h-9 items-center rounded-lg border border-border px-3 text-xs font-semibold text-darkBlue hover:bg-accent"
              >
                Ver detalhes →
              </Link>
            </div>
          </article>
        ))}
      </div>

      {/* Paginação */}
      {lista.totalPages > 1 && (
        <nav className="flex items-center justify-between gap-2 text-sm">
          {pagina > 1 ? (
            <Link href={linkPagina(pagina - 1)} className="rounded-xl border border-border bg-card px-4 py-2 font-semibold text-darkBlue hover:bg-accent">
              ← Anterior
            </Link>
          ) : (
            <span />
          )}
          <span className="text-muted-foreground">
            Página {pagina} de {lista.totalPages}
          </span>
          {pagina < lista.totalPages ? (
            <Link href={linkPagina(pagina + 1)} className="rounded-xl border border-border bg-card px-4 py-2 font-semibold text-darkBlue hover:bg-accent">
              Seguinte →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </div>
  );
}