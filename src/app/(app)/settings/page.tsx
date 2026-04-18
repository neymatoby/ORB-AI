"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageWrapper, SectionHeader, LoadingSpinner } from "@/components/ui";
import { PROVIDER_MODELS, DEFAULT_MODELS, type AIProvider } from "@/lib/ai-providers";

interface ProviderStatus {
  provider: AIProvider;
  configured: boolean;
}

const PROVIDER_ICONS: Record<AIProvider, string> = {
  groq: "⚡",
  gemini: "✨",
  ollama: "🦙",
  anthropic: "🧠",
};

const GET_KEY_URLS: Record<AIProvider, string> = {
  groq: "https://console.groq.com",
  gemini: "https://aistudio.google.com/apikey",
  ollama: "https://ollama.com",
  anthropic: "https://console.anthropic.com",
};

export default function SettingsPage() {
  const [activeProvider, setActiveProvider] = useState<AIProvider>("groq");
  const [providerStatus, setProviderStatus] = useState<Record<AIProvider, boolean>>({
    groq: false,
    gemini: false,
    ollama: true,
    anthropic: false,
  });
  const [testPrompt, setTestPrompt] = useState("Give me a quick status of all sites");
  const [testResponse, setTestResponse] = useState("");
  const [testing, setTesting] = useState(false);
  const [testError, setTestError] = useState("");
  const [orgName, setOrgName] = useState("ORB AI");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetch("/api/chat").then((r) => r.json()).then((d) => {
      if (d.current?.provider) setActiveProvider(d.current.provider);
      if (d.configured) setProviderStatus(d.configured);
    }).catch(() => {});
  }, []);

  const testProvider = async (provider: AIProvider) => {
    setTesting(true);
    setTestResponse("");
    setTestError("");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: testPrompt,
          provider,
          model: DEFAULT_MODELS[provider],
        }),
      });
      const data = await res.json();
      if (data.error) {
        setTestError(data.error);
      } else {
        setTestResponse(data.response);
      }
    } catch (err: any) {
      setTestError(err.message);
    }
    setTesting(false);
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <PageWrapper>
      <SectionHeader title="Settings" description="Configure your SiteIntel AI platform" />

      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 24, alignItems: "start" }}>
        {/* Left: main settings */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

          {/* ── AI Provider Picker ─────────────────────────────────────────── */}
          <div className="glass" style={{ padding: 28 }}>
            <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>AI Provider</div>
            <div style={{ fontSize: 13, color: "var(--text-muted)", marginBottom: 22 }}>
              Start free with Groq or Gemini — upgrade to Claude anytime by changing one line in .env.local
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 24 }}>
              {(Object.keys(PROVIDER_MODELS) as AIProvider[]).map((p) => {
                const info = PROVIDER_MODELS[p];
                const isActive = activeProvider === p;
                const isConfigured = providerStatus[p];

                return (
                  <motion.button
                    key={p}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => setActiveProvider(p)}
                    style={{
                      background: isActive ? "rgba(56,139,253,0.1)" : "rgba(255,255,255,0.02)",
                      border: `1px solid ${isActive ? "var(--accent-blue)" : "var(--border)"}`,
                      borderRadius: 10,
                      padding: "16px 18px",
                      cursor: "pointer",
                      textAlign: "left",
                      transition: "all 0.15s",
                      position: "relative",
                    }}
                  >
                    {/* Top row */}
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                      <span style={{ fontSize: 20 }}>{PROVIDER_ICONS[p]}</span>
                      <span style={{ fontWeight: 700, fontSize: 14, color: isActive ? "var(--accent-blue)" : "var(--text-primary)" }}>
                        {info.name}
                      </span>
                      {info.free
                        ? <span className="badge badge-active" style={{ marginLeft: "auto", fontSize: 10 }}>FREE</span>
                        : <span className="badge badge-info" style={{ marginLeft: "auto", fontSize: 10 }}>PAID</span>
                      }
                    </div>

                    <div style={{ fontSize: 12, color: "var(--text-muted)", lineHeight: 1.5, marginBottom: 10 }}>
                      {info.description}
                    </div>

                    {/* Status dot */}
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <div style={{ width: 7, height: 7, borderRadius: "50%", background: isConfigured ? "var(--accent-green)" : "var(--text-muted)" }} />
                      <span style={{ fontSize: 11, color: isConfigured ? "var(--accent-green)" : "var(--text-muted)" }}>
                        {p === "ollama" ? "Local — no key needed" : isConfigured ? "API key configured" : "API key not set"}
                      </span>
                    </div>

                    {/* Active indicator */}
                    {isActive && (
                      <div style={{ position: "absolute", top: 10, right: 10, width: 8, height: 8, borderRadius: "50%", background: "var(--accent-blue)", boxShadow: "0 0 8px var(--accent-blue)" }} />
                    )}
                  </motion.button>
                );
              })}
            </div>

            {/* Model selector for active provider */}
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 6 }}>
                Model — <span style={{ color: "var(--text-muted)", fontWeight: 400 }}>{PROVIDER_MODELS[activeProvider].name}</span>
              </label>
              <select className="input-field" defaultValue={DEFAULT_MODELS[activeProvider]} style={{ appearance: "none" }}>
                {PROVIDER_MODELS[activeProvider].models.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 5 }}>
                Set <code style={{ background: "rgba(56,139,253,0.1)", padding: "1px 6px", borderRadius: 4, fontSize: 11 }}>AI_PROVIDER={activeProvider}</code> in .env.local to make this permanent
              </div>
            </div>

            {/* Get key link */}
            {activeProvider !== "ollama" && (
              <a
                href={GET_KEY_URLS[activeProvider]}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost"
                style={{ textDecoration: "none", fontSize: 12, display: "inline-flex", alignItems: "center", gap: 6, marginBottom: 16 }}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
                Get {PROVIDER_MODELS[activeProvider].name} API key →
              </a>
            )}

            {activeProvider === "ollama" && (
              <div style={{ background: "rgba(88,230,217,0.06)", border: "1px solid rgba(88,230,217,0.2)", borderRadius: 8, padding: "12px 16px", marginBottom: 16 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "var(--accent-cyan)", marginBottom: 8 }}>🦙 Ollama Setup</div>
                <div style={{ fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.8 }}>
                  1. <a href="https://ollama.com" target="_blank" rel="noopener noreferrer" style={{ color: "var(--accent-cyan)" }}>Download Ollama</a> → install it<br />
                  2. Run <code style={{ background: "rgba(255,255,255,0.06)", padding: "1px 6px", borderRadius: 4 }}>ollama pull llama3.2</code><br />
                  3. Run <code style={{ background: "rgba(255,255,255,0.06)", padding: "1px 6px", borderRadius: 4 }}>ollama serve</code><br />
                  4. Set <code style={{ background: "rgba(255,255,255,0.06)", padding: "1px 6px", borderRadius: 4 }}>AI_PROVIDER=ollama</code> in .env.local
                </div>
              </div>
            )}

            <button className="btn-primary" onClick={handleSave} style={{ fontSize: 13, display: "flex", alignItems: "center", gap: 8 }}>
              {saved
                ? <><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg> Saved!</>
                : "Save Configuration"
              }
            </button>
          </div>

          {/* ── Organization ──────────────────────────────────────────────── */}
          <div className="glass" style={{ padding: 28 }}>
            <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 18 }}>Organization</div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 6 }}>Organization Name</label>
                <input className="input-field" type="text" value={orgName} onChange={(e) => setOrgName(e.target.value)} />
              </div>
              <div>
                <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 6 }}>Platform Name</label>
                <input className="input-field" type="text" defaultValue="SiteIntel AI" />
              </div>
              <button className="btn-ghost" style={{ fontSize: 13, alignSelf: "flex-start" }}>Save Changes</button>
            </div>
          </div>
        </div>

        {/* Right: Test console + checklist */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* ── Live Test Console ─────────────────────────────────────────── */}
          <div className="glass-bright" style={{ padding: 22 }}>
            <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 4 }}>
              🧪 Test AI — <span style={{ color: "var(--accent-blue)" }}>{PROVIDER_ICONS[activeProvider]} {PROVIDER_MODELS[activeProvider].name}</span>
            </div>
            <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 14 }}>Send a test prompt to verify your configuration</div>

            <textarea
              className="input-field"
              rows={3}
              value={testPrompt}
              onChange={(e) => setTestPrompt(e.target.value)}
              style={{ marginBottom: 10, resize: "none", fontFamily: "inherit" }}
            />

            <button
              className="btn-primary"
              onClick={() => testProvider(activeProvider)}
              disabled={testing}
              style={{ width: "100%", justifyContent: "center", display: "flex", alignItems: "center", gap: 8, fontSize: 13, marginBottom: 14 }}
            >
              {testing ? <><LoadingSpinner size={14} /> Testing...</> : `Test ${PROVIDER_MODELS[activeProvider].name}`}
            </button>

            <AnimatePresence mode="wait">
              {testError && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  style={{ background: "rgba(248,81,73,0.08)", border: "1px solid rgba(248,81,73,0.25)", borderRadius: 8, padding: "12px 14px", fontSize: 12, color: "var(--accent-red)", lineHeight: 1.6 }}>
                  <strong>Error:</strong> {testError}
                </motion.div>
              )}
              {testResponse && !testError && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  style={{ background: "rgba(63,185,80,0.06)", border: "1px solid rgba(63,185,80,0.2)", borderRadius: 8, padding: "12px 14px", fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.6, maxHeight: 220, overflowY: "auto" }}>
                  <div style={{ fontSize: 11, color: "var(--accent-green)", fontWeight: 600, marginBottom: 6 }}>✅ Response received</div>
                  <pre style={{ whiteSpace: "pre-wrap", fontFamily: "inherit", fontSize: 12 }}>{testResponse.slice(0, 600)}{testResponse.length > 600 ? "…" : ""}</pre>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* ── Provider Comparison ───────────────────────────────────────── */}
          <div className="glass" style={{ padding: 22 }}>
            <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 14, color: "var(--text-secondary)" }}>Provider Comparison</div>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)" }}>
                  {["Provider", "Cost", "Speed", "Quality"].map((h) => (
                    <th key={h} style={{ padding: "6px 8px", textAlign: "left", color: "var(--text-muted)", fontWeight: 600, paddingBottom: 10 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  { name: "⚡ Groq", cost: "Free", speed: "🔥🔥🔥", quality: "⭐⭐⭐⭐" },
                  { name: "✨ Gemini", cost: "Free", speed: "🔥🔥🔥", quality: "⭐⭐⭐⭐" },
                  { name: "🦙 Ollama", cost: "Free", speed: "🔥🔥", quality: "⭐⭐⭐" },
                  { name: "🧠 Claude", cost: "Paid", speed: "🔥🔥", quality: "⭐⭐⭐⭐⭐" },
                ].map((row, i) => (
                  <tr key={i} style={{ borderBottom: "1px solid rgba(255,255,255,0.03)" }}>
                    <td style={{ padding: "8px", fontWeight: 600 }}>{row.name}</td>
                    <td style={{ padding: "8px", color: row.cost === "Free" ? "var(--accent-green)" : "var(--accent-orange)" }}>{row.cost}</td>
                    <td style={{ padding: "8px" }}>{row.speed}</td>
                    <td style={{ padding: "8px" }}>{row.quality}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ── Setup Checklist ───────────────────────────────────────────── */}
          <div className="glass" style={{ padding: 22 }}>
            <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 14, color: "var(--text-secondary)" }}>Setup Checklist</div>
            {[
              { done: true, label: "Next.js app running" },
              { done: false, label: "Get free Groq API key → console.groq.com" },
              { done: false, label: "Set GROQ_API_KEY in .env.local" },
              { done: false, label: "Set Supabase URL + anon key" },
              { done: false, label: "Run supabase/schema.sql" },
              { done: false, label: "Create site-uploads storage bucket" },
              { done: false, label: "Deploy to Vercel" },
              { done: false, label: "(Optional) Add Anthropic key for Claude" },
            ].map((item, i) => (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <div style={{ width: 18, height: 18, borderRadius: "50%", background: item.done ? "rgba(63,185,80,0.15)" : "rgba(255,255,255,0.04)", border: `1px solid ${item.done ? "var(--accent-green)" : "var(--border)"}`, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  {item.done && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="var(--accent-green)" strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>}
                </div>
                <span style={{ fontSize: 12, color: item.done ? "var(--accent-green)" : "var(--text-secondary)" }}>{item.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </PageWrapper>
  );
}
