import { ROUTES, type Instituicao, type Modalidade } from "@/config/routes";

type Params = {
  referencia: string;
  nome: string;
  telefone: string;
  cidade: string;
  instituicao: Instituicao;
  modalidade: Modalidade | null;
  cursoNome: string;
};

export function mensagemPreenchida(p: Params) {
  return [
    "Olá! Acabei de preencher o formulário de pré-inscrição.",
    "",
    `Nome: ${p.nome}`,
    `Contacto: ${p.telefone}`,
    `Província: ${p.cidade}`,
    `Instituição: ${p.instituicao}`,
    ...(p.modalidade ? [`Modalidade: ${p.modalidade}`] : []),
    `Curso: ${p.cursoNome}`,
    `Referência: ${p.referencia}`,
    "",
    "Gostaria de obter mais informações sobre o processo de inscrição.",
  ].join("\n");
}

export function linkWhatsApp(p: Params) {
  const numero = ROUTES.whatsapp[p.instituicao];
  const texto = encodeURIComponent(mensagemPreenchida(p));
  return `https://wa.me/${numero}?text=${texto}`;
}
