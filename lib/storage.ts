// Dados pessoais guardados neste navegador (localStorage). Nunca lançar erro: se o navegador bloquear, o formulário continua a funcionar.

const CHAVE = "preinscricao:dados-pessoais";

export type DadosPessoais = {
  nome: string;
  apelido: string;
  telefone: string;
  provincia: string;
  referencia?: string;
};

export function guardarDadosPessoais(dados: DadosPessoais) {
  try {
    localStorage.setItem(CHAVE, JSON.stringify({ ...dados, guardadoEm: new Date().toISOString() }));
  } catch {
    /* modo privado ou armazenamento bloqueado */
  }
}

export function lerDadosPessoais(): DadosPessoais | null {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (!bruto) return null;
    const d = JSON.parse(bruto) as Partial<DadosPessoais>;
    if (typeof d.nome !== "string" || typeof d.telefone !== "string") return null;
    return {
      nome: d.nome,
      apelido: d.apelido ?? "",
      telefone: d.telefone,
      provincia: d.provincia ?? "",
      referencia: d.referencia,
    };
  } catch {
    return null;
  }
}
