import { randomBytes } from "crypto";
import { NextResponse } from "next/server";
import { validarLead } from "@/lib/validation";
import type { Lead } from "@/lib/types";

export const runtime = "nodejs";

function gerarReferencia() {
  const data = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `PRE-${data}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export async function POST(req: Request) {
  const corpo = (await req.json().catch(() => null)) as Partial<Lead> & { origem?: Lead["origem"] } | null;
  if (!corpo) return NextResponse.json({ error: "Pedido inválido." }, { status: 400 });

  const erros = validarLead(corpo);
  if (Object.keys(erros).length) {
    return NextResponse.json({ error: Object.values(erros)[0], erros }, { status: 422 });
  }

  const registo = {
    referencia: gerarReferencia(),
    criadoEm: new Date().toISOString(),
    estado: "Novo",
    nome: corpo.nome!.trim(),
    telefone: corpo.telefone!.trim(),
    provincia: corpo.provincia,
    instituicao: corpo.instituicao,
    modalidade: corpo.modalidade ?? null,
    cursoId: corpo.cursoId,
    cursoNome: corpo.cursoNome,
    consentimento: true,
    origem: corpo.origem ?? {},
    userAgent: req.headers.get("user-agent") ?? "",
  };

  // TODO (fase 1): gravar na base de dados centralizada.
  // Por enquanto, se LEADS_FORWARD_URL estiver definido, o registo é enviado para esse backend.
  const forwardUrl = process.env.LEADS_FORWARD_URL;
  if (forwardUrl) {
    try {
      const res = await fetch(forwardUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(registo),
      });
      if (!res.ok) throw new Error(`Backend respondeu ${res.status}`);
    } catch (err) {
      console.error("[leads] falha ao encaminhar registo", registo.referencia, err);
      return NextResponse.json(
        { error: "Não foi possível guardar o registo. Tente novamente." },
        { status: 502 },
      );
    }
  } else {
    console.info("[leads] registo recebido (sem backend configurado)", registo);
  }

  return NextResponse.json({ referencia: registo.referencia }, { status: 201 });
}
