import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { adminAutenticado } from "@/lib/server/session";

export const metadata = { title: "Painel · Pré-inscrições UNITEC", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!(await adminAutenticado())) redirect("/login");

  return (
    <div className="min-h-screen bg-muted/40">
      <header className="bg-darkBlue text-white shadow-elevated">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <Link href="/admin" className="flex items-center gap-3">
            <span className="relative h-10 w-10 overflow-hidden rounded-full">
              {/* <Image src="/logo.png" alt="" fill sizes="40px" className="object-cover" /> */}
            </span>
            <span className="font-display font-bold leading-tight">
              Painel de pré-inscrições
              <span className="block text-xs font-normal text-white/70">UNITEC · POLITEC</span>
            </span>
          </Link>
          <nav className="flex items-center gap-1 text-sm font-medium">
            <Link href="/admin" className="rounded-lg px-3 py-2 hover:bg-white/10">Painel</Link>
            <Link href="/admin/leads" className="rounded-lg px-3 py-2 hover:bg-white/10">Contactos</Link>
            <form action="/api/auth/logout" method="post">
              <button type="submit" className="rounded-lg px-3 py-2 hover:bg-white/10">Sair</button>
            </form>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
