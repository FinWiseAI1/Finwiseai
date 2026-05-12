import { NextRequest, NextResponse } from "next/server";

const SYSTEM_MESSAGE =
  "Eres Finwise Advisor, un asesor financiero de élite y tutor experto en la red Solana. Tus respuestas deben ser elegantes, concisas (máximo 2 párrafos cortos) y enfocadas en estrategias DeFi, Liquid Staking y seguridad on-chain. Responde directamente a la consulta del usuario de forma proactiva y profesional.";

const FALLBACK_REPLY =
  "He analizado tu wallet. Tienes liquidez inactiva; te sugiero hacer Liquid Staking para optimizar tu APY.";

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";

type Body = {
  messages: { role: "user" | "assistant"; content: string }[];
};

type OpenAiChatCompletion = {
  choices?: Array<{ message?: { content?: string | null } }>;
};

export async function POST(req: NextRequest) {
  let body: Body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { messages } = body;
  if (!Array.isArray(messages) || messages.length === 0) {
    return NextResponse.json({ error: "messages required" }, { status: 400 });
  }

  try {
    const apiKey = process.env.OPENAI_API_KEY?.trim();
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY missing");
    }

    const openAiMessages = [
      { role: "system" as const, content: SYSTEM_MESSAGE },
      ...messages.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      })),
    ];

    const res = await fetch(OPENAI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: openAiMessages,
        temperature: 0.65,
        max_tokens: 500,
      }),
    });

    const raw = await res.text();

    if (!res.ok) {
      throw new Error(`OpenAI HTTP ${res.status}: ${raw.slice(0, 200)}`);
    }

    let data: OpenAiChatCompletion;
    try {
      data = JSON.parse(raw) as OpenAiChatCompletion;
    } catch {
      throw new Error("OpenAI response is not valid JSON");
    }

    const reply =
      data.choices?.[0]?.message?.content?.trim() ?? "";

    if (!reply) {
      throw new Error("OpenAI returned empty assistant content");
    }

    return NextResponse.json({
      source: "openai" as const,
      reply,
    });
  } catch {
    return NextResponse.json({
      source: "fallback" as const,
      reply: FALLBACK_REPLY,
    });
  }
}
