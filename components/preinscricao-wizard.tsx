"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  GraduationCap,
  Loader2,
  MessageCircle,
  MonitorSmartphone,
  School,
  School2,
  ShieldCheck,
  MapPin,
  User,
  Phone,
  ChevronDown,
} from "lucide-react";
import { ROUTES, type Instituicao, type Modalidade } from "@/config/routes";
import { PROVINCIAS } from "@/lib/provincias";
import { fetchCursos } from "@/lib/courses";
import { telefoneValido, validarLead, type ErrosLead } from "@/lib/validation";
import { linkWhatsApp } from "@/lib/whatsapp";
import { guardarDadosPessoais, lerDadosPessoais } from "@/lib/storage";
import { urlRegisto } from "@/lib/registro";
import { ModalConclusao } from "@/components/preinscricao-modal";
import type { Curso } from "@/lib/types";

const TOTAL_PASSOS = 4;

type Origem = {
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
};

type Estado = {
  nome: string;
  apelido: string;
  telefone: string;
  provincia: string;
  instituicao: Instituicao | null;
  modalidade: Modalidade | null;
  curso: Curso | null;
  consentimento: boolean;
};

const ESTADO_INICIAL: Estado = {
  nome: "",
  apelido: "",
  telefone: "",
  provincia: "",
  instituicao: null,
  modalidade: null,
  curso: null,
  consentimento: true,
};

const TITULOS = [
  { titulo: "Comece a sua pré-inscrição.", apoio: "Preencha os seus dados para iniciar a sua pré-inscrição e conhecer as nossas oportunidades de formação." },
  { titulo: "Onde pretende fazer a sua pré-inscrição?", apoio: "Escolha a instituição. Se for a UNITEC, indique também a modalidade pretendida." },
  { titulo: "Qual é o curso que pretende frequentar?", apoio: "Seleccione o curso para concluir a sua pré-inscrição." },
  { titulo: "Está quase! Confirme a sua pré-inscrição.", apoio: "Revise os seus dados, autorize o contacto e envie a sua pré-inscrição." },
];

export function PreinscricaoWizard() {
  const searchParams = useSearchParams();
  const [passo, setPasso] = useState(1);
  const [direcao, setDirecao] = useState<1 | -1>(1);
  const [estado, setEstado] = useState<Estado>(ESTADO_INICIAL);
  const [erros, setErros] = useState<ErrosLead>({});
  const [enviando, setEnviando] = useState(false);
  const [concluido, setConcluido] = useState<{
    referencia: string;
    link: string;
    registo: string;
    instituicao: Instituicao;
  } | null>(null);
  const [erroGeral, setErroGeral] = useState<string | null>(null);

  // Origem do anúncio (UTM) — guardada sem pedir nada ao candidato
  const origem: Origem = useMemo(() => {
    const get = (k: string) => searchParams.get(k) ?? undefined;
    return {
      utm_source: get("utm_source"),
      utm_medium: get("utm_medium"),
      utm_campaign: get("utm_campaign"),
      utm_content: get("utm_content"),
      utm_term: get("utm_term"),
    };
  }, [searchParams]);

  const irPara = (novo: number) => {
    setErros({});
    setDirecao(novo > passo ? 1 : -1);
    setPasso(novo);
  };

  const atualizar = (parcial: Partial<Estado>) => setEstado((e) => ({ ...e, ...parcial }));

  // Se a pessoa já preencheu estes dados neste navegador, reaproveita-os
  useEffect(() => {
    const guardado = lerDadosPessoais();
    if (guardado) {
      setEstado((e) => ({
        ...e,
        nome: guardado.nome,
        apelido: guardado.apelido,
        telefone: guardado.telefone,
        provincia: guardado.provincia,
      }));
    }
  }, []);

  /* ---------- validação por passo ---------- */
  const validarPasso = (p: number): ErrosLead => {
    if (p === 1) {
      const e: ErrosLead = {};
      if (!estado.nome.trim()) e.nome = "Indique o seu nome.";
      if (!estado.apelido.trim()) e.apelido = "Indique o seu apelido.";
      if (!telefoneValido(estado.telefone)) e.telefone = "Número inválido. Ex.: 84 123 4567 ou +258 84 123 4567.";
      if (!estado.provincia) e.provincia = "Seleccione a província.";
      return e;
    }
    if (p === 2) {
      const e: ErrosLead = {};
      if (!estado.instituicao) e.instituicao = "Escolha uma instituição.";
      if (estado.instituicao === "UNITEC" && !estado.modalidade) e.modalidade = "Escolha Presencial ou Online.";
      return e;
    }
    if (p === 3) {
      return estado.curso ? {} : { cursoId: "Seleccione um curso para continuar." };
    }
    return {};
  };

  const avancar = () => {
    const e = validarPasso(passo);
    setErros(e);
    if (Object.keys(e).length === 0) {
      if (passo === 1) {
        guardarDadosPessoais({
          nome: estado.nome.trim(),
          apelido: estado.apelido.trim(),
          telefone: estado.telefone.trim(),
          provincia: estado.provincia,
        });
      }
      irPara(passo + 1);
    }
  };

  /* ---------- submissão ---------- */
  const nomeCompleto = `${estado.nome.trim()} ${estado.apelido.trim()}`;

  const confirmar = async () => {
    const e = validarLead({
      nome: nomeCompleto,
      telefone: estado.telefone,
      provincia: estado.provincia,
      instituicao: estado.instituicao ?? undefined,
      modalidade: estado.modalidade,
      cursoId: estado.curso?.id,
      cursoNome: estado.curso?.nome,
      consentimento: estado.consentimento,
    });
    setErros(e);
    if (Object.keys(e).length) return;
    if (!estado.instituicao || !estado.curso) return;

    setEnviando(true);
    setErroGeral(null);
    try {
      const res = await fetch(ROUTES.api.leads, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: nomeCompleto,
          telefone: estado.telefone.trim(),
          provincia: estado.provincia,
          instituicao: estado.instituicao,
          modalidade: estado.modalidade,
          cursoId: estado.curso.id,
          cursoNome: estado.curso.nome,
          consentimento: estado.consentimento,
          origem,
        }),
      });
      const data = (await res.json()) as { referencia?: string; error?: string };
      if (!res.ok || !data.referencia) throw new Error(data.error ?? "Não foi possível guardar o registo.");

      const dados = {
        nome: estado.nome.trim(),
        apelido: estado.apelido.trim(),
        telefone: estado.telefone.trim(),
        provincia: estado.provincia,
      };
      guardarDadosPessoais({ ...dados, referencia: data.referencia });

      const link = linkWhatsApp({
        referencia: data.referencia,
        nome: nomeCompleto,
        telefone: dados.telefone,
        cidade: estado.provincia,
        instituicao: estado.instituicao,
        modalidade: estado.modalidade,
        cursoNome: estado.curso.nome,
      });
      setConcluido({
        referencia: data.referencia,
        link,
        registo: urlRegisto(estado.instituicao, dados),
        instituicao: estado.instituicao,
      });
    } catch (err) {
      setErroGeral(err instanceof Error ? err.message : "Ocorreu um erro. Tente novamente.");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      <Progresso passo={passo} />

      <Card>
        <div className="mb-6">
          <h1 className="font-display text-2xl font-bold tracking-tight text-darkBlue sm:text-3xl">
            {TITULOS[passo - 1].titulo}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground sm:text-base">{TITULOS[passo - 1].apoio}</p>
        </div>

        <AnimatePresence mode="wait" initial={false} custom={direcao}>
          <motion.div
            key={passo}
            custom={direcao}
            variants={{
              enter: (d: number) => ({ x: d * 40, opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (d: number) => ({ x: d * -40, opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          >
            {passo === 1 && <PassoDados estado={estado} atualizar={atualizar} erros={erros} />}
            {passo === 2 && <PassoInstituicao estado={estado} atualizar={atualizar} erros={erros} />}
            {passo === 3 && <PassoCurso estado={estado} atualizar={atualizar} erros={erros} />}
            {passo === 4 && <PassoConfirmacao estado={estado} atualizar={atualizar} erros={erros} />}
          </motion.div>
        </AnimatePresence>

        {erroGeral && (
          <p role="alert" className="mt-4 rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {erroGeral}
          </p>
        )}

        <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          {passo > 1 ? (
            <button
              type="button"
              onClick={() => irPara(passo - 1)}
              className="inline-flex h-14 items-center justify-center gap-2 rounded-xl border border-border px-6 font-semibold text-darkBlue transition hover:bg-accent"
            >
              <ArrowLeft className="h-5 w-5" /> Voltar
            </button>
          ) : (
            <span />
          )}

          {passo < TOTAL_PASSOS ? (
            <button
              type="button"
              onClick={avancar}
              className="inline-flex h-14 items-center justify-center gap-2 rounded-xl bg-gradient-primary px-8 font-semibold text-primary-foreground shadow-glow transition hover:brightness-110"
            >
              Continuar <ArrowRight className="h-5 w-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={confirmar}
              disabled={enviando}
              className="inline-flex h-14 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-8 font-semibold text-white shadow-card transition hover:brightness-95 disabled:opacity-60"
            >
              {enviando ? <Loader2 className="h-5 w-5 animate-spin" /> : <MessageCircle className="h-5 w-5" />}
              Confirmar pré-inscrição e continuar para WhatsApp
            </button>
          )}
        </div>
      </Card>

      <p className="mt-6 flex items-center justify-center gap-2 text-xs text-muted-foreground">
        <ShieldCheck className="h-4 w-4" /> Os seus dados são usados apenas para processar a sua pré-inscrição e para contacto sobre a formação.
      </p>
      {concluido && (
        <ModalConclusao
          referencia={concluido.referencia}
          instituicao={concluido.instituicao}
          urlRegisto={concluido.registo}
          linkWhatsapp={concluido.link}
        />
      )}
    </>
  );
}

/* ================= Componentes de apoio ================= */

function Card({ children }: { children: React.ReactNode }) {
  return <section className="surface-card bg-card p-5 sm:p-8">{children}</section>;
}

function Progresso({ passo }: { passo: number }) {
  return (
    <div className="mb-5">
      <div className="mb-2 flex items-center justify-between text-sm font-medium">
        <span className="text-darkBlue">Pré-inscrição · Passo {passo} de {TOTAL_PASSOS}</span>
        <span className="text-muted-foreground">{Math.round((passo / TOTAL_PASSOS) * 100)}%</span>
      </div>
      <div className="flex gap-2">
        {Array.from({ length: TOTAL_PASSOS }).map((_, i) => (
          <div key={i} className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
            <motion.div
              className="h-full bg-gradient-primary"
              initial={false}
              animate={{ width: i < passo ? "100%" : "0%" }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function Campo({
  label,
  erro,
  icon,
  children,
}: {
  label: string;
  erro?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-darkBlue">
        {icon}
        {label}
      </span>
      {children}
      {erro && <span className="mt-1.5 block text-sm text-destructive">{erro}</span>}
    </label>
  );
}

const inputClass =
  "h-14 w-full border border-1 rounded-xl border border-primary/50 bg-background px-4 text-base text-foreground outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-ring/25 aria-[invalid=true]:border-destructive";

/* ================= Passo 1 — Dados pessoais ================= */

type PassoProps = {
  estado: Estado;
  atualizar: (p: Partial<Estado>) => void;
  erros: ErrosLead;
};

function PassoDados({ estado, atualizar, erros }: PassoProps) {
  return (
    <div className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Campo label="Nome" erro={erros.nome} icon={<User className="h-4 w-4 text-primary" />}>
          <input
            className={inputClass}
            autoComplete="given-name"
            placeholder="Ex.: Maria"
            value={estado.nome}
            aria-invalid={!!erros.nome}
            onChange={(e) => atualizar({ nome: e.target.value })}
          />
        </Campo>
        <Campo label="Apelido" erro={erros.apelido} icon={<User className="h-4 w-4 text-primary" />}>
          <input
            className={inputClass}
            autoComplete="family-name"
            placeholder="Ex.: Mabunda"
            value={estado.apelido}
            aria-invalid={!!erros.apelido}
            onChange={(e) => atualizar({ apelido: e.target.value })}
          />
        </Campo>
      </div>

      <Campo label="Número de telefone / WhatsApp" erro={erros.telefone} icon={<Phone className="h-4 w-4 text-primary" />}>
        <input
          className={inputClass}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="Contacto"
          value={estado.telefone}
          aria-invalid={!!erros.telefone}
          onChange={(e) => atualizar({ telefone: e.target.value })}
        />
      </Campo>

      <Campo label="Província" erro={erros.provincia} icon={<MapPin className="h-4 w-4 text-primary" />}>
        <div className="relative">
          <select
            className={`${inputClass} appearance-none pr-12`}
            value={estado.provincia}
            aria-invalid={!!erros.provincia}
            onChange={(e) => atualizar({ provincia: e.target.value })}
          >
            <option value="" disabled>
              Seleccione a província
            </option>
            {PROVINCIAS.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-primary" />
        </div>
      </Campo>
    </div>
  );
}

/* ================= Passo 2 — Instituição (+ modalidade se UNITEC) ================= */

function PassoInstituicao({ estado, atualizar, erros }: PassoProps) {
  const escolherInstituicao = (inst: Instituicao) =>
    atualizar({ instituicao: inst, modalidade: null, curso: null });

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <CartaoOpcao
          ativo={estado.instituicao === "POLITEC"}
          onClick={() => escolherInstituicao("POLITEC")}
          icone={<School className="h-7 w-7" />}
          titulo="POLITEC"
          subtitulo="Instituto Politécnico Unitec"
          detalhes={["Cursos Técnicos de Nível Médio", "Regime Presencial · Maputo"]}
        />
        <CartaoOpcao
          ativo={estado.instituicao === "UNITEC"}
          onClick={() => escolherInstituicao("UNITEC")}
          icone={<School2 className="h-7 w-7" />}
          titulo="UNITEC"
          subtitulo="Formação de curta duração"
          detalhes={["Cursos presenciais", "Cursos online"]}
        />
      </div>
      {erros.instituicao && <p className="text-sm text-destructive">{erros.instituicao}</p>}

      <AnimatePresence initial={false}>
        {estado.instituicao === "UNITEC" && (
          <motion.div
            key="modalidade"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="space-y-3 pt-1">
              <p className="flex items-center gap-2 text-sm font-semibold text-darkBlue">
                <MonitorSmartphone className="h-4 w-4 text-primary" /> Qual é a modalidade?
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                <BotaoModalidade
                  ativo={estado.modalidade === "Presencial"}
                  onClick={() => atualizar({ modalidade: "Presencial", curso: null })}
                  label="Presencial"
                  icone={<Building2 className="h-5 w-5" />}
                />
                <BotaoModalidade
                  ativo={estado.modalidade === "Online"}
                  onClick={() => atualizar({ modalidade: "Online", curso: null })}
                  label="Online"
                  icone={<MonitorSmartphone className="h-5 w-5" />}
                />
              </div>
              {erros.modalidade && <p className="text-sm text-destructive">{erros.modalidade}</p>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function CartaoOpcao({
  ativo,
  onClick,
  icone,
  titulo,
  subtitulo,
  detalhes,
}: {
  ativo: boolean;
  onClick: () => void;
  icone: React.ReactNode;
  titulo: string;
  subtitulo: string;
  detalhes: string[];
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativo}
      className={`group relative flex flex-col items-start gap-3 rounded-2xl border-2 p-5 text-left transition-all duration-200 ${
        ativo
          ? "border-primary bg-primary-soft shadow-glow"
          : "border-border bg-card hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-card"
      }`}
    >
      <span
        className={`flex h-12 w-12 items-center justify-center rounded-xl transition ${
          ativo ? "bg-gradient-primary text-white" : "bg-accent text-primary"
        }`}
      >
        {icone}
      </span>
      <div>
        <p className="font-display text-xl font-bold text-darkBlue">{titulo}</p>
        <p className="text-sm text-muted-foreground">{subtitulo}</p>
      </div>
      <ul className="space-y-1 text-sm text-foreground/80">
        {detalhes.map((d) => (
          <li key={d} className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" /> {d}
          </li>
        ))}
      </ul>
      {ativo && <CheckCircle2 className="absolute right-4 top-4 h-6 w-6 text-primary" />}
    </button>
  );
}

function BotaoModalidade({
  ativo,
  onClick,
  label,
  icone,
}: {
  ativo: boolean;
  onClick: () => void;
  label: string;
  icone: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={ativo}
      className={`flex h-16 items-center justify-center gap-3 rounded-xl border-2 text-base font-semibold transition ${
        ativo ? "border-primary bg-primary text-primary-foreground shadow-glow" : "border-border bg-card text-darkBlue hover:border-primary/50"
      }`}
    >
      {icone}
      {label}
    </button>
  );
}

/* ================= Passo 3 — Curso ================= */

function PassoCurso({ estado, atualizar, erros }: PassoProps) {
  const [cursos, setCursos] = useState<Curso[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);

  const inst = estado.instituicao;

  useEffect(() => {
    if (!inst) return;
    let cancelado = false;
    setCarregando(true);
    setErro(null);
    fetchCursos(inst)
      .then((lista) => !cancelado && setCursos(lista))
      .catch((e: Error) => !cancelado && setErro(e.message))
      .finally(() => !cancelado && setCarregando(false));
    return () => {
      cancelado = true;
    };
  }, [inst]);

  if (carregando) {
    return (
      <div className="flex items-center justify-center gap-3 py-12 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin text-primary" /> A carregar cursos…
      </div>
    );
  }

  if (erro) {
    return <p className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">Não foi possível carregar os cursos. {erro}</p>;
  }

  if (!cursos || cursos.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-border bg-muted/40 p-6 text-center text-sm text-muted-foreground">
        Os cursos da {inst} estão a ser preparados. Volte mais tarde ou contacte-nos pelo WhatsApp.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {cursos.map((c) => {
        const ativo = estado.curso?.id === c.id;
        return (
          <button
            key={c.id}
            type="button"
            onClick={() => atualizar({ curso: c })}
            aria-pressed={ativo}
            className={`flex w-full items-center gap-4 rounded-2xl border-2 p-4 text-left transition ${
              ativo ? "border-primary bg-primary-soft shadow-glow" : "border-border bg-card hover:border-primary/50"
            }`}
          >
            <span
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                ativo ? "bg-gradient-primary text-white" : "bg-accent text-primary"
              }`}
            >
              <GraduationCap className="h-5 w-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-darkBlue">{c.nome}</span>
              <span className="mt-0.5 block text-sm text-muted-foreground">
                {[c.duracao, c.mensalidade && `${c.mensalidade}/mês`].filter(Boolean).join(" · ")}
              </span>
              {c.descricao && <span className="mt-1 block text-xs text-muted-foreground">{c.descricao}</span>}
            </span>
            {ativo && <CheckCircle2 className="h-6 w-6 shrink-0 text-primary" />}
          </button>
        );
      })}
      {erros.cursoId && <p className="text-sm text-destructive">{erros.cursoId}</p>}
    </div>
  );
}

/* ================= Passo 4 — Confirmação ================= */

function PassoConfirmacao({ estado, atualizar, erros }: PassoProps) {
  const linhas: [string, string][] = [
    ["Nome", `${estado.nome.trim()} ${estado.apelido.trim()}`],
    ["Contacto", estado.telefone.trim()],
    ["Província", estado.provincia],
    ["Instituição", estado.instituicao ?? "—"],
    ...(estado.instituicao === "UNITEC" ? ([["Modalidade", estado.modalidade ?? "—"]] as [string, string][]) : []),
    ["Curso", estado.curso?.nome ?? "—"],
  ];

  return (
    <div className="space-y-6">
      <dl className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-muted/30">
        {linhas.map(([k, v]) => (
          <div key={k} className="flex items-center justify-between gap-4 px-5 py-3.5">
            <dt className="text-sm text-muted-foreground">{k}</dt>
            <dd className="text-right font-semibold text-darkBlue">{v}</dd>
          </div>
        ))}
      </dl>

      <label className="flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-border bg-card p-4 transition has-[:checked]:border-primary has-[:checked]:bg-primary-soft">
        <input
          type="checkbox"
          checked={estado.consentimento}
          onChange={(e) => atualizar({ consentimento: e.target.checked })}
          className="mt-1 h-5 w-5 shrink-0 accent-[var(--primary)]"
        />
        <span className="text-sm leading-relaxed text-foreground/90">
          Autorizo a UNITEC/POLITEC a utilizar os meus dados para entrar em contacto comigo e prestar informações sobre os
          cursos e processos de inscrição.
        </span>
      </label>
      {erros.consentimento && <p className="-mt-3 text-sm text-destructive">{erros.consentimento}</p>}
    </div>
  );
}
