import { NextResponse } from "next/server";
import { SESSION_COOKIE, credenciaisValidas, criarSessao, opcoesCookie } from "@/lib/server/session";

export async function POST(req: Request) {
  const corpo = (await req.json().catch(() => null)) as { email?: string; password?: string } | null;
  if (!corpo?.email || !corpo?.password || !credenciaisValidas(corpo.email, corpo.password)) {
    return NextResponse.json({ success: false, message: "Email ou palavra-passe incorrectos." }, { status: 401 });
  }
  const res = NextResponse.json({ success: true });
  res.cookies.set(SESSION_COOKIE, criarSessao(), opcoesCookie());
  return res;
}
