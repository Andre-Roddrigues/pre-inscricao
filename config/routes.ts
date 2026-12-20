/**
 * Configuração central de rotas, APIs e contactos.
 * Os valores vêm de .env.local — para mudar um número ou URL, edite só o ficheiro .env.
 */

export type Instituicao = "POLITEC" | "UNITEC";
export type Modalidade = "Presencial" | "Online";

export const ROUTES = {
  api: {
    /** Lista de cursos do POLITEC (GET) */
    cursosPolitec: process.env.NEXT_PUBLIC_POLITEC_CURSOS_URL ?? "https://backend-politec.unitec.ac.mz/cursos",
    /** Lista de cursos da UNITEC (GET) — vazio = ainda não disponível */
    cursosUnitec: process.env.NEXT_PUBLIC_UNITEC_CURSOS_URL ?? "",
    /** Endpoint interno do Next.js que recebe a pré-inscrição (POST) */
    leads: "/api/leads",
  },
  whatsapp: {
    POLITEC: process.env.NEXT_PUBLIC_WHATSAPP_POLITEC ?? "",
    UNITEC: process.env.NEXT_PUBLIC_WHATSAPP_UNITEC ?? "",
  } satisfies Record<Instituicao, string>,
} as const;

export const CURSOS_URL_BY_INSTITUICAO: Record<Instituicao, string> = {
  POLITEC: ROUTES.api.cursosPolitec,
  UNITEC: ROUTES.api.cursosUnitec,
};
