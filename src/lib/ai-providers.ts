// AI Provider abstraction layer for ORB AI
// Supports: Groq (free), Google Gemini (free), Ollama (local/free), Anthropic Claude (paid)

export type AIProvider = "groq" | "gemini" | "ollama" | "anthropic";

export interface AIConfig {
  provider: AIProvider;
  model: string;
  apiKey?: string;
  baseUrl?: string; // for Ollama
}

export const PROVIDER_MODELS: Record<AIProvider, { name: string; models: string[]; free: boolean; description: string }> = {
  groq: {
    name: "Groq",
    free: true,
    description: "Ultra-fast inference. Free tier with Llama & Mixtral models.",
    models: ["llama-3.3-70b-versatile", "llama-3.1-8b-instant", "mixtral-8x7b-32768", "gemma2-9b-it"],
  },
  gemini: {
    name: "Google Gemini",
    free: true,
    description: "Google's free Gemini Flash is fast and capable for reports.",
    models: ["gemini-2.0-flash", "gemini-1.5-flash", "gemini-1.5-flash-8b"],
  },
  ollama: {
    name: "Ollama (Local)",
    free: true,
    description: "Run models locally — fully private, no API key needed.",
    models: ["llama3.2", "llama3.1", "mistral", "qwen2.5", "phi4"],
  },
  anthropic: {
    name: "Anthropic Claude",
    free: false,
    description: "Best quality reasoning. Upgrade to Claude for production.",
    models: ["claude-3-5-haiku-20241022", "claude-3-5-sonnet-20241022", "claude-opus-4-5"],
  },
};

export const DEFAULT_MODELS: Record<AIProvider, string> = {
  groq: "llama-3.3-70b-versatile",
  gemini: "gemini-2.0-flash",
  ollama: "llama3.2",
  anthropic: "claude-3-5-haiku-20241022",
};

export function getProviderConfig(): AIConfig {
  const provider = (process.env.AI_PROVIDER as AIProvider) || "groq";
  const model = process.env.AI_MODEL || DEFAULT_MODELS[provider];

  return {
    provider,
    model,
    apiKey: getApiKey(provider),
    baseUrl: process.env.OLLAMA_BASE_URL || "http://localhost:11434",
  };
}

function getApiKey(provider: AIProvider): string | undefined {
  switch (provider) {
    case "groq": return process.env.GROQ_API_KEY;
    case "gemini": return process.env.GEMINI_API_KEY;
    case "anthropic": return process.env.ANTHROPIC_API_KEY;
    case "ollama": return undefined; // no key needed
    default: return undefined;
  }
}

// ─── Provider Implementations ───────────────────────────────────────────────

export async function callAI(config: AIConfig, systemPrompt: string, userMessage: string): Promise<string> {
  switch (config.provider) {
    case "groq":       return callGroq(config, systemPrompt, userMessage);
    case "gemini":     return callGemini(config, systemPrompt, userMessage);
    case "ollama":     return callOllama(config, systemPrompt, userMessage);
    case "anthropic":  return callAnthropic(config, systemPrompt, userMessage);
    default:
      throw new Error(`Unknown AI provider: ${config.provider}`);
  }
}

// ─── Groq (Free) ─────────────────────────────────────────────────────────────
async function callGroq(config: AIConfig, system: string, user: string): Promise<string> {
  if (!config.apiKey) throw new Error("GROQ_API_KEY is not set. Get a free key at https://console.groq.com");

  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${config.apiKey}`,
    },
    body: JSON.stringify({
      model: config.model,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      max_tokens: 1200,
      temperature: 0.4,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Groq API error ${res.status}: ${err}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content ?? "No response from Groq";
}

// ─── Google Gemini (Free) ─────────────────────────────────────────────────────
async function callGemini(config: AIConfig, system: string, user: string): Promise<string> {
  if (!config.apiKey) throw new Error("GEMINI_API_KEY is not set. Get a free key at https://aistudio.google.com");

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${config.model}:generateContent?key=${config.apiKey}`;

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: user }] }],
      generationConfig: { maxOutputTokens: 1200, temperature: 0.4 },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Gemini API error ${res.status}: ${err}`);
  }

  const data = await res.json();
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? "No response from Gemini";
}

// ─── Ollama (Local / Fully Free) ─────────────────────────────────────────────
async function callOllama(config: AIConfig, system: string, user: string): Promise<string> {
  const baseUrl = config.baseUrl || "http://localhost:11434";

  const res = await fetch(`${baseUrl}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: config.model,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      stream: false,
      options: { temperature: 0.4 },
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Ollama error ${res.status}: ${err}. Is Ollama running? Run: ollama serve`);
  }

  const data = await res.json();
  return data.message?.content ?? "No response from Ollama";
}

// ─── Anthropic Claude (Paid / Best Quality) ───────────────────────────────────
async function callAnthropic(config: AIConfig, system: string, user: string): Promise<string> {
  if (!config.apiKey) throw new Error("ANTHROPIC_API_KEY is not set. Get a key at https://console.anthropic.com");

  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": config.apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: config.model,
      max_tokens: 1200,
      system,
      messages: [{ role: "user", content: user }],
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Anthropic API error ${res.status}: ${err}`);
  }

  const data = await res.json();
  return data.content?.[0]?.text ?? "No response from Claude";
}
