import { Suspense } from "react";
import { SiteHeader } from "@/components/site-header";
import { PreinscricaoWizard } from "@/components/preinscricao-wizard";

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ backgroundImage: "var(--gradient-hero)" }}
      />
      <SiteHeader />
      <main className="relative z-10 mx-auto w-full max-w-2xl px-4 pb-16 pt-6 sm:pt-10">
        <Suspense fallback={null}>
          <PreinscricaoWizard />
        </Suspense>
      </main>
    </div>
  );
}
