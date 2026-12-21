import { NextResponse } from "next/server";
import { adminAutenticado } from "@/lib/server/session";
import { backendAdmin, BackendError } from "@/lib/server/backend";

type Ctx = { params: Promise<{ id: string }> };

function erro(e: unknown) {
  if (e instanceof BackendError) return NextResponse.json({ success: false, message: e.message }, { status: e.status });
  return NextResponse.json({ success: false, message: "Erro inesperado." }, { status: 500 });
}

export async function PUT(req: Request, { params }: Ctx) {
  if (!(await adminAutenticado())) return NextResponse.json({ success: false, message: "Não autorizado." }, { status: 401 });
  const { id } = await params;
  const corpo = (await req.json().catch(() => ({}))) as { estado?: string; notas?: string };
  const payload: Record<string, string> = {};
  if (corpo.estado) payload.estado = corpo.estado;
  if (typeof corpo.notas === "string") payload.notas = corpo.notas;
  try {
    const data = await backendAdmin(`/marketing/leads/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return NextResponse.json(data);
  } catch (e) {
    return erro(e);
  }
}

export async function DELETE(_req: Request, { params }: Ctx) {
  if (!(await adminAutenticado())) return NextResponse.json({ success: false, message: "Não autorizado." }, { status: 401 });
  const { id } = await params;
  try {
    const data = await backendAdmin(`/marketing/leads/${encodeURIComponent(id)}`, { method: "DELETE" });
    return NextResponse.json(data);
  } catch (e) {
    return erro(e);
  }
}
