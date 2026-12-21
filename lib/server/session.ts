import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

export const SESSION_COOKIE = "adm_session";
const DURACAO_MS = 12 * 60 * 60 * 1000; // 12 horas

function segredo() {
  const s = process.env.SESSION_SECRET;
  if (!s) throw new Error("SESSION_SECRET não está configurado.");
  return s;
}

function assinar(exp: number) {
  return createHmac("sha256", segredo()).update(`admin.${exp}`).digest("hex");
}

function sha(valor: string) {
  return createHash("sha256").update(valor).digest("hex");
}

function iguais(a: string, b: string) {
  const A = Buffer.from(a);
  const B = Buffer.from(b);
  return A.length === B.length && timingSafeEqual(A, B);
}

/** Confere email e palavra-passe com ADMIN_EMAIL e ADMIN_PASSWORD do .env. */
export function credenciaisValidas(email: string, password: string) {
  const emailEnv = process.env.ADMIN_EMAIL ?? "";
  const passEnv = process.env.ADMIN_PASSWORD ?? "";
  if (!emailEnv || !passEnv) return false;
  const emailOk = iguais(sha(email.trim().toLowerCase()), sha(emailEnv.trim().toLowerCase()));
  const passOk = iguais(sha(password), sha(passEnv));
  return emailOk && passOk;
}

export function criarSessao() {
  const exp = Date.now() + DURACAO_MS;
  return `${exp}.${assinar(exp)}`;
}

export function sessaoValida(token?: string) {
  if (!token) return false;
  const [expTxt, assinatura] = token.split(".");
  const exp = Number(expTxt);
  if (!exp || !assinatura || exp < Date.now()) return false;
  return iguais(assinatura, assinar(exp));
}

export function opcoesCookie() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DURACAO_MS / 1000,
  };
}

/** Usar em server components e route handlers para saber se há sessão de administrador. */
export async function adminAutenticado() {
  const store = await cookies();
  return sessaoValida(store.get(SESSION_COOKIE)?.value);
}
