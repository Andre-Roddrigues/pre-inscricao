import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { validarLead } from "@/lib/validation";
import type { Lead } from "@/lib/types";
import { backend, BackendError } from "@/lib/server/backend";

export const runtime = "nodejs";

function gerarReferencia() {
  const data = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `PRE-${data}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function POST(req: Request) {
  const corpo = (await req.json().catch(() => null)) as (Partial<Lead> & { origem?: Lead["origem"] }) | null;
  if (!corpo) return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });

  const erros = validarLead(corpo);
  if (Object.keys(erros).length) {
    return NextResponse.json({ error: Object.values(erros)[0], erros }, { status: 422 });
  }

  const referencia = gerarReferencia();

  try {
    // Contrato do backend: POST /marketing/leads (público). O cursoNome é lido na base de dados pelo cursoId.
    const resposta = await backend<{ success: boolean; message?: string }>("/marketing/leads", {
      method: "POST",
      body: JSON.stringify({
        nome: corpo.nome!.trim(),
        telefone: corpo.telefone!.trim(),
        provincia: corpo.provincia,
        instituicao: corpo.instituicao,
        modalidade: corpo.modalidade ?? null,
        cursoId: corpo.cursoId,
        consentimento: true,
        origem: corpo.origem ?? {},
      }),
    });
    // 201 = novo contacto; 200 = mesmo telefone já registado neste curso (nada duplicado).
    return NextResponse.json(
      { referencia, message: resposta.message ?? "Pré-inscrição registada." },
      { status: 201 },
    );
  } catch (err) {
    if (err instanceof BackendError) {
      const headers: Record<string, string> = {};
      if (err.retryAfter) headers["Retry-After"] = err.retryAfter;
      const status = err.status >= 400 && err.status < 500 ? err.status : 502;
      const mensagem =
        err.status === 502 || err.status >= 500
          ? "Não foi possível registar a pré-inscrição. Tente novamente."
          : err.message;
      console.error("[leads] backend recusou o registo", err.status, err.message);
      return NextResponse.json({ error: mensagem }, { status, headers });
    }
    console.error("[leads] erro inesperado", err);
    return NextResponse.json({ error: "Não foi possível registar a pré-inscrição. Tente novamente." }, { status: 502 });
  }
}
