import type { Lead } from "@/lib/types";
import { PROVINCIAS } from "@/lib/provincias";

/** Remove espaços, traços e parênteses. */
export function normalizarTelefone(valor: string) {
  return valor.replace(/[\s\-()]/g, "");
}

/**
 * Aceita números moçambicanos (9 dígitos, ex.: 84 123 4567) e números com
 * indicativo internacional (+258..., +27..., etc.).
 */
export function telefoneValido(valor: string) {
  const limpo = normalizarTelefone(valor);
  return /^\+?\d{9,15}$/.test(limpo);
}

export type ErrosLead = Partial<Record<keyof Lead | "geral", string>>;

export function validarLead(dados: Partial<Lead>): ErrosLead {
  const erros: ErrosLead = {};
  if (!dados.nome || dados.nome.trim().split(/\s+/).length < 2) {
    erros.nome = "Indique o nome completo (nome e apelido).";
  }
  if (!dados.telefone || !telefoneValido(dados.telefone)) {
    erros.telefone = "Introduza um número válido (ex.: 84 123 4567 ou +258 84 123 4567).";
  }
  if (!dados.provincia || !(PROVINCIAS as readonly string[]).includes(dados.provincia)) {
    erros.provincia = "Seleccione a província.";
  }
  if (!dados.instituicao) erros.instituicao = "Seleccione a instituição.";
  if (dados.instituicao === "UNITEC" && !dados.modalidade) {
    erros.modalidade = "Seleccione a modalidade (Presencial ou Online).";
  }
  if (!dados.cursoId || !dados.cursoNome) erros.cursoId = "Seleccione um curso.";
  if (dados.consentimento !== true) {
    erros.consentimento = "É necessário autorizar o contacto para continuar.";
  }
  return erros;
}
