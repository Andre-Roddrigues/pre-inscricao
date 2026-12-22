import type { Instituicao, Modalidade } from "@/config/routes";

/** Formato devolvido por GET /cursos (POLITEC). A UNITEC deve seguir o mesmo formato. */
export type Curso = {
  id: string;
  nome: string;
  duracao?: string;
  mensalidade?: string;
  descricao?: string;
  preco?: number;
};

export type Lead = {
  nome: string;
  apelido?: string;
  telefone: string;
  provincia: string;
  instituicao: Instituicao;
  modalidade: Modalidade | null;
  cursoId: string;
  cursoNome: string;
  consentimento: boolean;
  origem?: {
    utm_source?: string;
    utm_medium?: string;
    utm_campaign?: string;
    utm_content?: string;
    utm_term?: string;
  };
};
