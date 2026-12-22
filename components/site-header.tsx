import Image from "next/image";

export function SiteHeader() {
  return (
    <header className="relative z-20 bg-darkBlue text-white shadow-elevated">
      <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-4">
        {/* <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-white/5 ring-1 ring-white/15">
          <Image src="/logo.png" alt="Logótipo UNITEC" fill sizes="44px" className="object-cover" priority />
        </div> */}
        <div className="min-w-0">
          <p className="font-display text-base font-bold leading-tight tracking-tight">UNITEC · POLITEC</p>
          <p className="truncate text-xs text-white/70">Pré-inscrições online · Formação em Moçambique</p>
        </div>
      </div>
    </header>
  );
}
