"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Loader2, Lock } from "lucide-react";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [a_entrar, setAEntrar] = useState(false);

  async function entrar(e: FormEvent) {
    e.preventDefault();
    setAEntrar(true);
    setErro(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        const d = (await res.json().catch(() => ({}))) as { message?: string };
        setErro(d.message ?? "Não foi possível entrar.");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setErro("Sem ligação. Verifique a internet e tente de novo.");
    } finally {
      setAEntrar(false);
    }
  }

  const input =
    "h-14 w-full rounded-xl border border-input bg-background px-4 text-base outline-none transition focus:border-primary focus:ring-4 focus:ring-ring/25";

  return (
    <div className="w-full max-w-md rounded-3xl bg-card p-6 shadow-elevated sm:p-8">
      <div className="mb-6 flex flex-col items-center text-center">
        <div className="relative mb-4 h-16 w-16 overflow-hidden rounded-full">
          <Image src="/logo.png" alt="Logótipo UNITEC" fill sizes="64px" className="object-cover" priority />
        </div>
        <h1 className="font-display text-2xl font-bold text-darkBlue">Área reservada</h1>
        <p className="mt-1 text-sm text-muted-foreground">Acesso para a equipa de pré-inscrições.</p>
      </div>

      <form onSubmit={entrar} className="space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-darkBlue">Email</span>
          <input
            type="email"
            autoComplete="username"
            required
            className={input}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm font-semibold text-darkBlue">Palavra-passe</span>
          <input
            type="password"
            autoComplete="current-password"
            required
            className={input}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        {erro && (
          <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {erro}
          </p>
        )}

        <button
          type="submit"
          disabled={a_entrar}
          className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-gradient-primary font-semibold text-primary-foreground shadow-glow transition hover:brightness-110 disabled:opacity-60"
        >
          {a_entrar ? <Loader2 className="h-5 w-5 animate-spin" /> : <Lock className="h-5 w-5" />}
          Entrar
        </button>
      </form>
    </div>
  );
}
