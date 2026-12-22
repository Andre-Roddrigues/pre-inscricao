"use client";

import { useTransition } from "react";
import { ESTADOS } from "@/lib/admin-types";
import { mudarEstadoLead } from "../actions";

type Props = {
  id: string;
  estadoAtual: string;
  estadoLabel: string;
  className?: string;
};

export function EstadoQuickForm({ id, estadoAtual, estadoLabel, className }: Props) {
  const [pending, startTransition] = useTransition();

  return (
    <form
      action={(formData) => {
        startTransition(async () => {
          await mudarEstadoLead(id, String(formData.get("estado") ?? estadoAtual));
        });
      }}
      className="inline-flex items-center gap-1"
    >
      <label htmlFor={`estado-${id}`} className="sr-only">
        Mudar estado
      </label>
      <select
        id={`estado-${id}`}
        name="estado"
        defaultValue={estadoAtual}
        disabled={pending}
        onChange={(e) => e.currentTarget.form?.requestSubmit()}
        className={`cursor-pointer appearance-none rounded-full border px-2.5 py-0.5 text-xs font-semibold outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-60 ${className ?? ""}`}
        aria-label={`Estado actual: ${estadoLabel}. Mudar estado`}
      >
        {ESTADOS.map((e) => (
          <option key={e.valor} value={e.valor}>
            {e.label}
          </option>
        ))}
      </select>
    </form>
  );
}