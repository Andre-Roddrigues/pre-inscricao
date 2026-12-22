import type { Instituicao } from "@/config/routes";

/** Páginas de registo onde o candidato cria a conta. */
export const REGISTO_URL: Record<Instituicao, string> = {
  POLITEC: "https://politec.unitec.ac.mz/registro",
  UNITEC: "https://unitec.ac.mz/registro",
};

/** Os sites de registo mostram as províncias sem parênteses (ex.: "Maputo Cidade"). */
export function provinciaParaRegisto(provincia: string) {
  return provincia.replace(/[()]/g, "").replace(/\s+/g, " ").trim();
}

/** Números moçambicanos sem indicativo, só dígitos (ex.: 876404324). */
export function telefoneParaRegisto(telefone: string) {
  let digitos = telefone.replace(/\D/g, "");
  if (digitos.length === 12 && digitos.startsWith("258")) digitos = digitos.slice(3);
  return digitos;
}

/**
 * Link para a página de registo com os dados já preenchidos.
 * A página de registo lê estes parâmetros (nome, apelido, contacto e, no POLITEC, provincia)
 * e preenche os campos; o candidato só escolhe email e palavra-passe.
 */
export function urlRegisto(
  instituicao: Instituicao,
  dados: { nome: string; apelido: string; telefone: string; provincia: string },
) {
  const url = new URL(REGISTO_URL[instituicao]);
  url.searchParams.set("nome", dados.nome.trim());
  url.searchParams.set("apelido", dados.apelido.trim());
  url.searchParams.set("contacto", telefoneParaRegisto(dados.telefone));
  if (instituicao === "POLITEC") {
    url.searchParams.set("provincia", provinciaParaRegisto(dados.provincia));
  }
  return url.toString();
}
