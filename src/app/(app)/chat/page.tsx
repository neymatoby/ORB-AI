"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { PageWrapper, LoadingSpinner } from "@/components/ui";
import { PROVIDER_MODELS } from "@/lib/ai-providers";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const SUGGESTED = [
  "Show latest images of LHP",
  "Give weekly report of all sites",
  "Which sites had no updates this week?",
  "Compare MLM Abijo vs MLM Opebi progress",
  "Give weekly report of ICF",
  "What happened at LHP today?",
];

const SITE_KEYWORDS: Record<string, string> = {
  lhp: "Lagos Food Systems (LHP)",
  "lagos food": "Lagos Food Systems (LHP)",
  abijo: "MLM Abijo",
  opebi: "MLM Opebi",
  icf: "Igbodu Cattle Feedlot (ICF)",
  igbodu: "Igbodu Cattle Feedlot (ICF)",
};

// Demo AI responses (used when no API key is configured)
function generateDemoResponse(prompt: string): string {
  const lower = prompt.toLowerCase();
  let detectedSite = "";
  for (const [key, val] of Object.entries(SITE_KEYWORDS)) {
    if (lower.includes(key)) { detectedSite = val; break; }
  }

  if (lower.includes("weekly report") && !detectedSite && (lower.includes("all") || !detectedSite)) {
    return `## 📊 Weekly Operational Report — All Sites
*Generated ${new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}*

---

### 🟢 Lagos Food Systems (LHP)
- **Status:** Active — Strong momentum
- **Drone activity:** High — 42 images captured this week
- **Key update:** Earthworks Phase 2 progressing well. Structural steel delivery confirmed.
- **AI assessment:** On track. No intervention needed.

---

### 🟡 MLM Abijo
- **Status:** Active — Moderate activity
- **Drone activity:** Moderate — 18 images
- **Key update:** Foundation work at 30%, perimeter fencing installed.
- **AI assessment:** Progress is steady. Recommend weekly check-in with site manager.

---

### 🔴 MLM Opebi
- **Status:** ⚠️ DELAYED — Low activity
- **Drone activity:** Low — 3 images, 9 days since last drone run
- **Key update:** Awaiting contractor schedule. Permit renewal pending.
- **AI assessment:** Immediate attention required. Schedule drone inspection + management review.

---

### 🟢 Igbodu Cattle Feedlot (ICF)
- **Status:** Active — Steady progress
- **Drone activity:** Moderate — 21 images
- **Key update:** Pen structures 55% complete. Water system installed. Ground movement visible.
- **AI assessment:** On track. Continue current pace.

---

### 🔵 Executive Summary
| Site | Status | Progress | Action |
|------|--------|----------|--------|
| LHP | ✅ On Track | 68% | None |
| MLM Abijo | 🔄 Steady | 45% | Monitor |
| MLM Opebi | ⚠️ Delayed | 32% | Urgent Review |
| ICF | ✅ On Track | 55% | None |

**Recommendation:** Prioritize Opebi this week — schedule fresh drone capture and contractor call.`;
  }

  if (lower.includes("weekly report") && detectedSite) {
    return `## 📋 Weekly Report — ${detectedSite}
*${new Date().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}*

${detectedSite === "MLM Opebi"
  ? `### ⚠️ Alert: Site Requires Attention\n- Last drone capture: 9 days ago\n- Contractor schedule not confirmed\n- Permit renewal pending\n\n**Recommendation:** Dispatch drone team immediately. Schedule call with Chidi Nwachukwu.`
  : `### Activity Summary\n- Multiple drone surveys completed this week\n- Site activity is consistent\n- Progress is within expected range\n\n**Summary:** ${detectedSite} continues to make steady progress. No major issues detected. Continue monitoring weekly.`}`;
  }

  if ((lower.includes("latest images") || lower.includes("show images") || lower.includes("show photos")) && detectedSite) {
    return `## 📷 Latest Imagery — ${detectedSite}

I found recent uploads for **${detectedSite}**.

> **Note:** Connect your Supabase storage to display real drone images here. The gallery below shows placeholder slots for the most recent captures.

**Most Recent Upload:** ${new Date(Date.now() - 1000 * 60 * 60 * 26).toLocaleString("en-GB")}
**Source:** Drone survey
**Image count:** 42 this week

**AI Summary of recent imagery:**
- Ground coverage visible across main work zone
- Structural progress evident in northern sector
- Heavy equipment visible, indicating active construction
- No visible anomalies or unauthorized access

*Upload your drone images via the Upload Center to see them displayed here.*`;
  }

  if (lower.includes("no updates") || lower.includes("stale") || lower.includes("missing")) {
    return `## ⚠️ Sites With No Recent Updates

Based on upload history analysis:

| Site | Last Update | Days Since Upload | Status |
|------|-------------|-------------------|--------|
| **MLM Opebi** | 8 days ago | 8 days | 🔴 Critical |
| MLM Abijo | 3 days ago | 3 days | 🟡 Watch |

**Flagged for attention:**
- **MLM Opebi** has not had a drone upload in 9 days — this is above the recommended 5-day capture frequency.

**Recommended action:** Schedule drone deployment to Opebi this week.`;
  }

  if (lower.includes("compare")) {
    return `## 📊 Site Comparison

| Metric | MLM Abijo | MLM Opebi |
|--------|-----------|-----------|
| Progress | 45% | 32% |
| Status | Active | Delayed |
| Last Upload | 3 days ago | 9 days ago |
| Manager | Tunde Kamara | Chidi Nwachukwu |
| Weekly images | 18 | 3 |

**Analysis:**
- MLM Abijo is significantly ahead of Opebi in both progress and reporting frequency.
- Opebi requires immediate management intervention.
- Abijo: Continue current momentum.`;
  }

  return `I'm the SiteIntel AI assistant. I can help you with:

- 📷 *"Show latest images of [site]"* — View recent drone uploads
- 📊 *"Give weekly report of all sites"* — Full executive summary
- ⚠️ *"Which sites had no updates?"* — Identify stale sites
- 🔀 *"Compare [site A] vs [site B]"* — Side-by-side analysis

**Available sites:** LHP, MLM Abijo, MLM Opebi, ICF

Tip: Connect your Anthropic API key in \`.env.local\` for full AI-powered responses.`;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "0",
      role: "assistant",
      content: "Hello! I'm SiteIntel AI. Ask me about any of your sites — images, reports, status updates, or comparisons. Try:\n\n*\"Give weekly report of all sites\"*\n*\"Show latest images of LHP\"*\n*\"Which sites had no updates this week?\"*",
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeProvider, setActiveProvider] = useState("groq");
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    fetch("/api/chat").then((r) => r.json()).then((d) => {
      if (d.current?.provider) setActiveProvider(d.current.provider);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (prompt: string) => {
    if (!prompt.trim() || loading) return;
    const userMsg: Message = { id: Date.now().toString(), role: "user", content: prompt, timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    await new Promise((r) => setTimeout(r, 900 + Math.random() * 800));

    let aiContent = "";
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      if (res.ok) {
        const data = await res.json();
        aiContent = data.response;
      } else {
        aiContent = generateDemoResponse(prompt);
      }
    } catch {
      aiContent = generateDemoResponse(prompt);
    }

    const aiMsg: Message = { id: (Date.now() + 1).toString(), role: "assistant", content: aiContent, timestamp: new Date() };
    setMessages((prev) => [...prev, aiMsg]);
    setLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input); }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100vh", overflow: "hidden" }}>
      {/* Header */}
      <div style={{ padding: "20px 36px 16px", borderBottom: "1px solid var(--border)", flexShrink: 0, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 800, display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg, #388bfd, #58e6d9)", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            </span>
            Ask AI
          </h1>
          <p style={{ fontSize: 13, color: "var(--text-muted)", marginTop: 2 }}>Ask about sites, images, reports, and operations</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 12, color: "var(--text-muted)", display: "flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 7, height: 7, borderRadius: "50%", background: "var(--accent-green)", display: "inline-block" }} />
            {{ groq: "⚡ Groq", gemini: "✨ Gemini", ollama: "🦙 Ollama", anthropic: "🧠 Claude" }[activeProvider] || activeProvider}
          </span>
          <button onClick={() => setMessages([messages[0]])} className="btn-ghost" style={{ fontSize: 12, padding: "6px 14px" }}>
            Clear chat
          </button>
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "24px 36px" }}>
        {/* Suggested prompts */}
        {messages.length <= 1 && (
          <div style={{ marginBottom: 28 }}>
            <div style={{ fontSize: 12, color: "var(--text-muted)", marginBottom: 12, textTransform: "uppercase", letterSpacing: "0.08em", fontWeight: 600 }}>Suggested queries</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {SUGGESTED.map((s) => (
                <button key={s} onClick={() => sendMessage(s)} className="btn-ghost" style={{ fontSize: 12, padding: "7px 14px", textAlign: "left" }}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ display: "flex", flexDirection: msg.role === "user" ? "row-reverse" : "row", gap: 12, alignItems: "flex-start" }}
            >
              {/* Avatar */}
              <div style={{
                width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
                background: msg.role === "user"
                  ? "linear-gradient(135deg, #388bfd, #1a5fa8)"
                  : "linear-gradient(135deg, #0d1520, #162638)",
                border: "1px solid var(--border-bright)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 14,
              }}>
                {msg.role === "user" ? "👤" : "🤖"}
              </div>

              {/* Bubble */}
              <div
                className={msg.role === "user" ? "chat-user" : "chat-ai"}
                style={{ padding: "14px 18px", maxWidth: "75%", lineHeight: 1.65 }}
              >
                <div style={{ fontSize: 13, whiteSpace: "pre-wrap", color: "var(--text-primary)" }}>
                  <MarkdownRenderer content={msg.content} />
                </div>
                <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 8 }}>
                  {msg.timestamp.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                </div>
              </div>
            </motion.div>
          ))}

          {/* Typing indicator */}
          {loading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg, #0d1520, #162638)", border: "1px solid var(--border-bright)", display: "flex", alignItems: "center", justifyContent: "center" }}>🤖</div>
              <div className="chat-ai" style={{ padding: "16px 20px" }}>
                <div style={{ display: "flex", gap: 5 }}>
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                </div>
              </div>
            </motion.div>
          )}
        </div>

        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{ padding: "16px 36px 24px", borderTop: "1px solid var(--border)", flexShrink: 0 }}>
        <div style={{ display: "flex", gap: 12, alignItems: "flex-end", background: "rgba(13,21,32,0.8)", border: "1px solid var(--border-bright)", borderRadius: 12, padding: "12px 16px", transition: "border-color 0.2s" }}>
          <textarea
            ref={inputRef}
            className="input-field"
            rows={1}
            placeholder="Ask about sites, images, reports…"
            value={input}
            onChange={(e) => { setInput(e.target.value); e.target.style.height = "auto"; e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`; }}
            onKeyDown={handleKeyDown}
            style={{ border: "none", background: "transparent", resize: "none", flex: 1, padding: 0, fontSize: 14, lineHeight: 1.5, boxShadow: "none" }}
          />
          <button
            id="send-chat-btn"
            onClick={() => sendMessage(input)}
            disabled={!input.trim() || loading}
            style={{
              width: 38, height: 38, borderRadius: 9, border: "none", cursor: "pointer", flexShrink: 0,
              background: !input.trim() || loading ? "rgba(56,139,253,0.2)" : "linear-gradient(135deg, #388bfd, #1a5fa8)",
              display: "flex", alignItems: "center", justifyContent: "center",
              transition: "all 0.2s",
            }}
          >
            {loading
              ? <LoadingSpinner size={16} />
              : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
            }
          </button>
        </div>
        <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 8, textAlign: "center" }}>
          Press Enter to send · Shift+Enter for new line · Powered by {PROVIDER_MODELS[activeProvider as keyof typeof PROVIDER_MODELS]?.name || "AI"} · <a href="/settings" style={{ color: "var(--accent-blue)", textDecoration: "none" }}>Change provider →</a>
        </div>
      </div>
    </div>
  );
}

// Simple markdown renderer for bold, headers, tables, lists
function MarkdownRenderer({ content }: { content: string }) {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (line.startsWith("## ")) {
      elements.push(<h2 key={i} style={{ fontSize: 16, fontWeight: 800, marginTop: 10, marginBottom: 6, color: "var(--text-primary)" }}>{line.slice(3)}</h2>);
    } else if (line.startsWith("### ")) {
      elements.push(<h3 key={i} style={{ fontSize: 14, fontWeight: 700, marginTop: 8, marginBottom: 4, color: "var(--accent-blue)" }}>{line.slice(4)}</h3>);
    } else if (line.startsWith("---")) {
      elements.push(<hr key={i} style={{ border: "none", borderTop: "1px solid var(--border)", margin: "10px 0" }} />);
    } else if (line.startsWith("| ")) {
      // table
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith("| ")) {
        if (!lines[i].includes("---")) {
          rows.push(lines[i].split("|").slice(1, -1).map((c) => c.trim()));
        }
        i++;
      }
      elements.push(
        <div key={`tbl-${i}`} style={{ overflowX: "auto", margin: "8px 0" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr>
                {rows[0]?.map((h, j) => (
                  <th key={j} style={{ padding: "6px 12px", textAlign: "left", borderBottom: "1px solid var(--border)", color: "var(--text-secondary)", fontWeight: 600, whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.slice(1).map((row, ri) => (
                <tr key={ri} style={{ borderBottom: "1px solid rgba(255,255,255,0.04)" }}>
                  {row.map((cell, ci) => (
                    <td key={ci} style={{ padding: "6px 12px", color: "var(--text-primary)" }}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    } else if (line.startsWith("- ") || line.startsWith("* ")) {
      elements.push(<div key={i} style={{ display: "flex", gap: 8, marginBottom: 3 }}><span style={{ color: "var(--accent-blue)", flexShrink: 0 }}>•</span><span>{inlineFormat(line.slice(2))}</span></div>);
    } else if (line.startsWith("> ")) {
      elements.push(<div key={i} style={{ borderLeft: "3px solid var(--accent-blue)", paddingLeft: 12, margin: "6px 0", color: "var(--text-secondary)", fontSize: 13 }}>{inlineFormat(line.slice(2))}</div>);
    } else if (line === "") {
      elements.push(<div key={i} style={{ height: 6 }} />);
    } else {
      elements.push(<div key={i} style={{ color: "var(--text-primary)" }}>{inlineFormat(line)}</div>);
    }
    i++;
  }

  return <>{elements}</>;
}

function inlineFormat(text: string): React.ReactNode {
  // bold **text**
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) return <strong key={i} style={{ color: "var(--text-primary)", fontWeight: 700 }}>{part.slice(2, -2)}</strong>;
    if (part.startsWith("*") && part.endsWith("*")) return <em key={i} style={{ color: "var(--accent-cyan)" }}>{part.slice(1, -1)}</em>;
    if (part.startsWith("`") && part.endsWith("`")) return <code key={i} style={{ background: "rgba(56,139,253,0.1)", padding: "1px 6px", borderRadius: 4, fontFamily: "monospace", fontSize: 12 }}>{part.slice(1, -1)}</code>;
    return part;
  });
}
