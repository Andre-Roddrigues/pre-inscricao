"use client";

import { ArrowRight, CheckCircle2, MessageCircle } from "lucide-react";
import type { Instituicao } from "@/config/routes";

type Props = {
  referencia: string;
  instituicao: Instituicao;
  urlRegisto: string;
  linkWhatsapp: string;
};

export function ModalConclusao({ referencia, instituicao, urlRegisto, linkWhatsapp }: Props) {
  const botaoRegisto = instituicao === "POLITEC" ? "Concluir inscrição" : "Prosseguir e criar conta na UNITEC";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-darkBlue/70 p-4 backdrop-blur-sm sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-conclusao-titulo"
        className="w-full max-w-md rounded-3xl bg-card p-6 shadow-elevated sm:p-8"
      >
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-success/15 text-success">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h2 id="modal-conclusao-titulo" className="font-display text-2xl font-bold text-darkBlue">
            Pré-inscrição feita com sucesso!
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            A sua referência é <span className="font-semibold text-foreground">{referencia}</span>. Como pretende continuar?
          </p>
        </div>

        <div className="mt-6 space-y-3">
          <a
            href={urlRegisto}
            className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-gradient-primary px-6 font-semibold text-primary-foreground shadow-glow transition hover:brightness-110"
          >
            {botaoRegisto} <ArrowRight className="h-5 w-5" />
          </a>
          <a
            href={linkWhatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-6 font-semibold text-white shadow-card transition hover:brightness-95"
          >
            <MessageCircle className="h-5 w-5" /> Enviar dados no WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}
