"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save, Trash2 } from "lucide-react";
import { ESTADOS } from "@/lib/admin-types";

type Props = { id: string; nome: string; estadoInicial: string; notasIniciais: string };

export function LeadEditor({ id, nome, estadoInicial, notasIniciais }: Props) {
  const router = useRouter();
  const [estado, setEstado] = useState(estadoInicial);
  const [notas, setNotas] = useState(notasIniciais);
  const [aGuardar, setAGuardar] = useState(false);
  const [msg, setMsg] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);

  const campo =
    "w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm outline-none focus:border-primary";

  async function guardar(e: FormEvent) {
    e.preventDefault();
    setAGuardar(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/leads/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ estado, notas }),
      });
      const d = (await res.json().catch(() => ({}))) as { message?: string };
      if (!res.ok) throw new Error(d.message ?? "Não foi possível guardar.");
      setMsg({ tipo: "ok", texto: "Alterações guardadas." });
      router.refresh();
    } catch (err) {
      setMsg({ tipo: "erro", texto: err instanceof Error ? err.message : "Erro ao guardar." });
    } finally {
      setAGuardar(false);
    }
  }

  async function apagar() {
    if (!confirm(`Apagar a pré-inscrição de ${nome}? Esta ação não pode ser desfeita.`)) return;
    const res = await fetch(`/api/admin/leads/${id}`, { method: "DELETE" });
    if (res.ok) router.push("/admin/leads");
    else setMsg({ tipo: "erro", texto: "Não foi possível apagar o contacto." });
  }

  return (
    <section className="surface-card h-fit bg-card p-5 sm:p-6">
      <h2 className="mb-4 font-display text-lg font-bold text-darkBlue">Acompanhamento</h2>
      <form onSubmit={guardar} className="space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-darkBlue">Estado</span>
          <select className={campo} value={estado} onChange={(e) => setEstado(e.target.value)}>
            {ESTADOS.map((s) => (
              <option key={s.valor} value={s.valor}>{s.label}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-darkBlue">Observações internas</span>
          <textarea rows={5} className={campo} value={notas} onChange={(e) => setNotas(e.target.value)} />
        </label>

        {msg && (
          <p role="status" className={`rounded-xl px-3 py-2 text-sm ${msg.tipo === "ok" ? "bg-success/15 text-foreground" : "bg-destructive/10 text-destructive"}`}>
            {msg.texto}
          </p>
        )}

        <button
          type="submit"
          disabled={aGuardar}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-primary font-semibold text-primary-foreground disabled:opacity-60"
        >
          {aGuardar ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Guardar alterações
        </button>
      </form>

      <button
        type="button"
        onClick={apagar}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-destructive/40 px-4 py-2.5 text-sm font-semibold text-destructive hover:bg-destructive/10"
      >
        <Trash2 className="h-4 w-4" /> Apagar contacto
      </button>
    </section>
  );
}
