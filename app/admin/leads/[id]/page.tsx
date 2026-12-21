import Link from "next/link";
import { notFound } from "next/navigation";
import { backendAdmin, BackendError } from "@/lib/server/backend";
import { formatarData, linkWhatsAppCandidato, type LeadAdmin } from "@/lib/admin-types";
import { LeadEditor } from "@/components/admin/lead-editor";

export const dynamic = "force-dynamic";

export default async function DetalheContacto({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let lead: LeadAdmin;
  try {
    const r = await backendAdmin<{ success: boolean; lead: LeadAdmin }>(`/marketing/leads/${encodeURIComponent(id)}`);
    lead = r.lead;
  } catch (e) {
    if (e instanceof BackendError && e.status === 404) notFound();
    throw e;
  }

  const linhas: [string, string | null | undefined][] = [
    ["Nome", lead.nome],
    ["Contacto", lead.telefone],
    ["Província", lead.provincia],
    ["Instituição", lead.instituicao],
    ["Modalidade", lead.modalidade ?? "—"],
    ["Curso", lead.cursoNome],
    ["Registado em", formatarData(lead.createdAt)],
    ["Consentimento", lead.consentimento ? `Sim${lead.consentimentoEm ? ` · ${formatarData(lead.consentimentoEm)}` : ""}` : "Não"],
    ["Fonte", lead.origem?.utm_source],
    ["Meio", lead.origem?.utm_medium],
    ["Campanha", lead.origem?.utm_campaign],
    ["Conteúdo / anúncio", lead.origem?.utm_content],
    ["Termo (UTM)", lead.origem?.utm_term],
    ["Referência", lead.id],
  ];

  return (
    <div className="space-y-6">
      <Link href="/admin/leads" className="text-sm font-semibold text-primary hover:underline">← Voltar aos contactos</Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold text-darkBlue">{lead.nome}</h1>
        <a
          href={linkWhatsAppCandidato(lead.telefone)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex h-11 items-center rounded-xl bg-[#25D366] px-5 text-sm font-semibold text-white"
        >
          Conversar no WhatsApp
        </a>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <section className="surface-card bg-card p-5 sm:p-6">
          <h2 className="mb-4 font-display text-lg font-bold text-darkBlue">Dados da pré-inscrição</h2>
          <dl className="divide-y divide-border">
            {linhas.map(([k, v]) => (
              <div key={k} className="flex flex-wrap justify-between gap-2 py-3">
                <dt className="text-sm text-muted-foreground">{k}</dt>
                <dd className="break-all text-right text-sm font-semibold text-darkBlue">{v || "—"}</dd>
              </div>
            ))}
          </dl>
        </section>

        <LeadEditor
          id={lead.id}
          nome={lead.nome}
          estadoInicial={lead.estado}
          notasIniciais={lead.notas ?? ""}
        />
      </div>
    </div>
  );
}
