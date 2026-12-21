import { redirect } from "next/navigation";
import { adminAutenticado } from "@/lib/server/session";
import { LoginForm } from "@/components/admin/login-form";

export const metadata = { title: "Entrar · Pré-inscrição UNITEC" };

export default async function LoginPage() {
  if (await adminAutenticado()) redirect("/admin");
  return (
    <main className="flex min-h-screen items-center justify-center bg-darkBlue bg-[radial-gradient(60%_60%_at_20%_0%,rgba(79,140,255,0.35),transparent)] px-4 py-10">
      <LoginForm />
    </main>
  );
}
