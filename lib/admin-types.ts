// Tipos e utilitários seguros para cliente e servidor (sem imports de servidor).

export const ESTADOS = [
  { valor: "novo", label: "Novo" },
  { valor: "contactado", label: "Contactado" },
  { valor: "interessado", label: "Interessado" },
  { valor: "convertido", label: "Convertido" },
  { valor: "descartado", label: "Descartado" },
] as const;

export type EstadoLead = (typeof ESTADOS)[number]["valor"];

export type Origem = {
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  utm_content?: string | null;
  utm_term?: string | null;
};

export type LeadAdmin = {
  id: string;
  nome: string;
  telefone: string;
  provincia: string;
  instituicao: "POLITEC" | "UNITEC";
  modalidade: "Presencial" | "Online" | null;
  cursoId: string;
  cursoNome: string;
  consentimento: boolean;
  consentimentoEm?: string;
  origem?: Origem;
  estado: string;
  notas?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type ListaResposta = {
  success: boolean;
  data: LeadAdmin[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export const FILTROS = [
  "search",
  "instituicao",
  "provincia",
  "cursoId",
  "estado",
  "utm_source",
  "utm_campaign",
  "dataInicio",
  "dataFim",
] as const;

export type Filtros = Partial<Record<(typeof FILTROS)[number] | "page", string>>;

export function queryDe(sp: Filtros, extra: Record<string, string | number> = {}) {
  const p = new URLSearchParams();
  for (const k of FILTROS) {
    const v = sp[k];
    if (v) p.set(k, v);
  }
  for (const [k, v] of Object.entries(extra)) p.set(k, String(v));
  return p.toString();
}

export const labelEstado = (valor: string) => ESTADOS.find((e) => e.valor === valor)?.label ?? valor;

/** Data no fuso de Moçambique, formato AAAA-MM-DD (usado nos filtros). */
export function dataLocal(d: Date) {
  return d.toLocaleDateString("sv-SE", { timeZone: "Africa/Maputo" });
}

export function formatarData(iso: string) {
  return new Date(iso).toLocaleString("pt-PT", {
    timeZone: "Africa/Maputo",
    dateStyle: "short",
    timeStyle: "short",
  });
}

/** Link directo para WhatsApp a partir do número guardado. */
export function linkWhatsAppCandidato(telefone: string) {
  let digitos = telefone.replace(/\D/g, "");
  if (digitos.length === 9) digitos = `258${digitos}`;
  return `https://wa.me/${digitos}`;
}
