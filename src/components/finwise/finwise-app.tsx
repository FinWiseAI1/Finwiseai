"use client";

import * as React from "react";
import {
  Shield,
  Sparkles,
  TrendingUp,
  Wallet,
  Droplets,
  Send,
  Loader2,
  Activity,
  BookOpen,
} from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

type Mission = {
  id: string;
  title: string;
  description: string;
  progress: number;
  icon: React.ReactNode;
};

type ChatRole = "user" | "ia";

type ChatMessage = {
  id: string;
  role: ChatRole;
  content: string;
};

const WALLET_ADDRESS = "7xKXtg2CW87d97TXJSDpbD5jBkheTqA83TZRuJosgAsU";

const CLIENT_DEMO_REPLY =
  "He analizado tu wallet. Tienes liquidez inactiva; te sugiero hacer Liquid Staking para optimizar tu APY.";

const STATIC_INSIGHTS = [
  {
    title: "Diversificación de delegación",
    body: "Tus últimas txs muestran validadores repetidos — revisar uptime y fees protege tus rewards.",
    tag: "Staking hygiene",
  },
  {
    title: "Firma parcializada",
    body: "Patrón de firmas rápidas antes de swaps aumenta superficie MITM — fría tus approvals.",
    tag: "Seguridad",
  },
];

function shortenAddress(full: string) {
  if (full.length <= 12) return full;
  return `${full.slice(0, 4)}…${full.slice(-4)}`;
}

function messagesForPosthistory(history: ChatMessage[]) {
  return history
    .filter((m) =>
      m.role === "ia" ? m.content.trim().length > 0 : true,
    )
    .map((m) => ({
      role: m.role === "ia" ? ("assistant" as const) : ("user" as const),
      content: m.content,
    }));
}

function GlowFrame({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl bg-linear-to-br from-[#14F195]/22 via-transparent to-[#14F195]/[0.05] p-px shadow-[inset_0_1px_0_0_rgba(20,241,149,0.1)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function FinwiseApp() {
  const [inputValue, setInputValue] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [progressScore, setProgressScore] = React.useState(45);
  const turnRef = React.useRef(0);

  const [lastLens, setLastLens] = React.useState(
    'Simulación SPL: enfoca tus próximas lecciones en liquidez y firma antes de tamaño.',
  );

  const [missions, setMissions] = React.useState<Mission[]>(() => [
    {
      id: "liq",
      title: "Dominando Liquidez",
      description: "Órdenes, slippage y rutas SPL",
      progress: 38,
      icon: <Droplets className="size-3.5 text-[#14F195]" />,
    },
    {
      id: "sign",
      title: "Seguridad en Firmas",
      description: "Simulations, TTL y hardware",
      progress: 24,
      icon: <Shield className="size-3.5 text-[#14F195]" />,
    },
    {
      id: "risk",
      title: "Riesgo y Volatilidad",
      description: "β on-chain vs. exposición SPL",
      progress: 53,
      icon: <Activity className="size-3.5 text-[#14F195]" />,
    },
  ]);

  const [messages, setMessages] = React.useState<ChatMessage[]>(() => [
    {
      id: "welcome",
      role: "ia",
      content:
        'Soy tu Finwise Advisor. Pregúntame por tu wallet o staking — traduciré el on-chain en pautas accionables.',
    },
  ]);

  const viewportRef = React.useRef<HTMLDivElement>(null);
  const demoTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages]);

  React.useEffect(() => {
    return () => {
      if (demoTimerRef.current) clearTimeout(demoTimerRef.current);
    };
  }, []);

  function advanceProgress() {
    const t = turnRef.current++;
    setMissions((prev) =>
      prev.map((m, i) => ({
        ...m,
        progress: Math.min(
          100,
          m.progress + (i === t % prev.length ? 12 : 5),
        ),
      })),
    );
    setLastLens(
      `Último análisis (${t + 1}° interacción): rutas SPL de ${shortenAddress(
        WALLET_ADDRESS,
      )} — eleva seguridad antes de escalar tamaño.`,
    );
  }

  function appendIaAndComplete(text: string) {
    setMessages((prev) => [
      ...prev,
      { id: Date.now().toString(), role: "ia", content: text },
    ]);
    setProgressScore((v) => Math.min(99, v + 10));
    advanceProgress();
    setIsLoading(false);
  }

  function queueDemoReply() {
    if (demoTimerRef.current) clearTimeout(demoTimerRef.current);
    demoTimerRef.current = setTimeout(() => {
      demoTimerRef.current = null;
      appendIaAndComplete(CLIENT_DEMO_REPLY);
    }, 2000);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = inputValue.trim();
    if (!text || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: text,
    };

    const history = [...messages, userMessage];
    setMessages(history);
    setInputValue("");
    setIsLoading(true);
    if (demoTimerRef.current) {
      clearTimeout(demoTimerRef.current);
      demoTimerRef.current = null;
    }

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: messagesForPosthistory(history),
        }),
      });

      let data: {
        source?: "openai" | "fallback";
        reply?: string;
      };
      try {
        data = await res.json();
      } catch {
        queueDemoReply();
        return;
      }

      const trimmedReply =
        typeof data.reply === "string" ? data.reply.trim() : "";

      const hasOpenAiReply =
        res.ok &&
        data.source === "openai" &&
        trimmedReply.length > 0;

      if (hasOpenAiReply) {
        appendIaAndComplete(trimmedReply);
        return;
      }

      queueDemoReply();
    } catch {
      queueDemoReply();
    }
  }

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      <div className="mx-auto flex min-h-0 w-full max-w-[1280px] flex-1 flex-col px-3 sm:px-4">
        <header className="flex items-center justify-between gap-3 border-b border-border/55 py-2.5 backdrop-blur-sm">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-[#14F195]/28 to-transparent ring-1 ring-[#14F195]/35">
            <Sparkles className="size-4 text-[#14F195]" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-[13px] font-semibold tracking-tight text-foreground">
              FinwiseAI
            </div>
            <p className="truncate text-[10px] leading-tight text-muted-foreground">
              Patrimonial on-chain · educación
            </p>
          </div>
        </div>
        <Badge
          variant="outline"
          className="shrink-0 border-[#14F195]/35 text-[10px] text-[#bfffe4]"
        >
          Solana
        </Badge>
        </header>

        <main className="grid w-full flex-1 grid-cols-1 gap-2.5 py-3 min-h-0 lg:grid-cols-[208px_minmax(0,1fr)_244px] lg:gap-3 lg:py-3.5 lg:items-stretch">
        <GlowFrame className="h-fit lg:sticky lg:top-3 lg:self-start">
          <aside className="rounded-[calc(0.75rem-1px)] bg-card p-3.5 ring-1 ring-white/[0.04]">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-muted-foreground">
                  Progreso curricular
                </p>
                <h2 className="mt-0.5 text-[13px] font-semibold leading-tight tracking-tight">
                  Trayectoria on-chain
                </h2>
              </div>
              <TrendingUp className="size-3.5 shrink-0 text-[#14F195]/80" />
            </div>

            <Separator className="my-3 bg-linear-to-r from-transparent via-[#14F195]/22 to-transparent" />

            <ul className="space-y-3">
              {missions.map((m) => (
                <li key={m.id}>
                  <div className="mb-1 flex items-center justify-between gap-1.5">
                    <div className="flex min-w-0 items-center gap-1.5 text-[12px] font-medium leading-tight tracking-tight">
                      <span className="rounded bg-muted/70 p-0.5 ring-1 ring-white/[0.04]">
                        {m.icon}
                      </span>
                      <span className="truncate">{m.title}</span>
                    </div>
                    <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground">
                      {Math.round(m.progress)}%
                    </span>
                  </div>
                  <p className="mb-2 text-[10px] leading-snug text-muted-foreground">
                    {m.description}
                  </p>
                  <Progress
                    value={m.progress}
                    className="w-full [&_[data-slot=progress-track]]:h-[5px] [&_[data-slot=progress-indicator]]:bg-linear-to-r [&_[data-slot=progress-indicator]]:from-[#14F195]/90 [&_[data-slot=progress-indicator]]:via-[#4ef8b9] [&_[data-slot=progress-indicator]]:to-[#14F195]"
                  />
                </li>
              ))}
            </ul>
          </aside>
        </GlowFrame>

        <GlowFrame className="flex h-[min(520px,calc(100vh-10rem))] min-h-[360px] flex-col lg:h-[calc(100vh-5.5rem)] lg:min-h-0">
          <section className="flex h-full min-h-0 flex-1 flex-col rounded-[calc(0.75rem-1px)] bg-card ring-1 ring-white/[0.04]">
            <div className="border-b border-border/50 px-3 py-2.5">
              <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                Centro de consejo
              </p>
              <h3 className="text-[15px] font-semibold leading-tight tracking-tight">
                Finwise Advisor
              </h3>
            </div>

            <div
              ref={viewportRef}
              className="min-h-0 flex-1 space-y-2.5 overflow-y-auto px-3 py-3"
            >
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={cn(
                    "flex gap-2",
                    m.role === "user" ? "justify-end" : "justify-start",
                  )}
                >
                  {m.role === "ia" && (
                    <Avatar
                      size="sm"
                      className="mt-1 ring-1 ring-[#14F195]/30"
                    >
                      <AvatarFallback className="bg-linear-to-br from-[#06241a] via-[#0b2d22] to-[#14F195]/15 text-[10px] font-semibold uppercase text-[#c8ffe8]">
                        FA
                      </AvatarFallback>
                    </Avatar>
                  )}
                  <div
                    className={cn(
                      "max-w-[min(96%,640px)] rounded-xl px-3 py-2 text-[12px] leading-relaxed",
                      m.role === "user" &&
                        "bg-muted/40 text-foreground ring-1 ring-white/[0.06]",
                      m.role === "ia" &&
                        "bg-muted/15 text-muted-foreground ring-1 ring-white/[0.05]",
                    )}
                  >
                    {m.role === "ia" && (
                      <p className="mb-1 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#71fcca]/90">
                        Finwise Advisor
                      </p>
                    )}
                    <p className="whitespace-pre-wrap text-[12px] leading-relaxed text-foreground/92">
                      {m.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => void handleSubmit(e)}
              className="border-t border-border/50 bg-muted/25 p-2.5"
            >
              <div className="flex gap-1.5">
                <Input
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder=""
                  className="h-9 flex-1 border-white/[0.08] bg-background/70 text-[12px] shadow-inner shadow-black/15"
                  disabled={isLoading}
                />
                <Button
                  type="submit"
                  size="lg"
                  className="h-9 shrink-0 gap-1.5 bg-[#14F195] px-3.5 text-[12px] font-medium text-[#042219] hover:bg-[#4ef9bb]"
                  disabled={isLoading || !inputValue.trim()}
                >
                  {isLoading ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Send className="size-3.5" />
                  )}
                  Enviar
                </Button>
              </div>
            </form>
          </section>
        </GlowFrame>

        <GlowFrame className="h-fit lg:sticky lg:top-3 lg:self-start">
          <div className="rounded-[calc(0.75rem-1px)] bg-card p-3 ring-1 ring-white/[0.04]">
            <Card className="border-none bg-muted/30 ring-1 ring-[#14F195]/22 shadow-none backdrop-blur">
              <CardHeader className="space-y-0.5 p-3 pb-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-0.5">
                    <CardTitle className="text-[13px] font-semibold leading-tight">
                      On-chain Insights
                    </CardTitle>
                    <CardDescription className="text-[10px] leading-snug">
                      Snapshot simulado · salud y foco de estudio
                    </CardDescription>
                  </div>
                  <Wallet className="size-4 shrink-0 text-[#14F195]" />
                </div>
              </CardHeader>
              <CardContent className="space-y-2.5 p-3 pt-0">
                <div>
                  <p className="text-[9px] font-medium uppercase tracking-[0.1em] text-muted-foreground">
                    Wallet · lectura simulada
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <Badge className="bg-[#08231a] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#7df9c9] hover:bg-[#08231a]">
                      MAIN
                    </Badge>
                    <code className="rounded bg-background/65 px-1.5 py-0.5 text-[10px] text-muted-foreground">
                      {shortenAddress(WALLET_ADDRESS)}
                    </code>
                  </div>
                </div>

                <div className="rounded-lg bg-background/65 p-2.5 ring-1 ring-white/[0.05]">
                  <div className="flex items-center gap-2">
                    <div className="relative flex size-[54px] shrink-0 items-center justify-center rounded-full bg-linear-to-br from-[#08231a]/90 via-transparent to-transparent ring-2 ring-[#14F195]/42">
                      <span className="text-2xl font-semibold tabular-nums tracking-tight text-[#e8fff5]">
                        {progressScore}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#7df9c9]/90">
                        Financial Health Score
                      </p>
                      <p className="mt-0.5 text-[10px] leading-snug text-muted-foreground">
                        {lastLens}
                      </p>
                    </div>
                  </div>
                </div>

                <Separator className="bg-linear-to-r from-transparent via-[#14F195]/22 to-transparent" />

                <div className="space-y-2">
                  <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">
                    <BookOpen className="size-3 shrink-0 text-[#14F195]/85" />
                    Sugerencias
                  </div>
                  <ul className="space-y-2">
                    {STATIC_INSIGHTS.map((item) => (
                      <li
                        key={item.title}
                        className="rounded-md border border-border/50 bg-muted/35 p-2 text-[11px] leading-snug"
                      >
                        <div className="mb-0.5 flex items-start justify-between gap-1.5">
                          <p className="font-medium leading-tight text-[#dbfdef]">
                            {item.title}
                          </p>
                          <Badge
                            variant="outline"
                            className="shrink-0 px-1 py-0 text-[9px] text-[#7df9c9]"
                          >
                            {item.tag}
                          </Badge>
                        </div>
                        <p className="text-[10px] text-muted-foreground">
                          {item.body}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>
        </GlowFrame>
        </main>
      </div>
    </div>
  );
}
