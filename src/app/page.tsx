"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import MiniOrb from "@/components/MiniOrb";
import { PROVIDER_MODELS } from "@/lib/ai-providers";

// Dynamic import for WebGL orb (no SSR)
const LiquidOrb = dynamic(() => import("@/components/LiquidOrb"), { ssr: false });

/* ════════════════════════════════════════════════════════════
   TYPES
   ════════════════════════════════════════════════════════════ */
interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

/* ════════════════════════════════════════════════════════════
   SUGGESTIONS — Smart prompt cards
   ════════════════════════════════════════════════════════════ */
const SUGGESTIONS = [
  { icon: "📷", label: "Latest imagery", desc: "Show latest images of LHP", text: "Show latest images of LHP" },
  { icon: "📊", label: "Weekly report", desc: "Get a full operational report", text: "Give weekly report of all sites" },
  { icon: "⚠️", label: "Missing updates", desc: "Find sites needing attention", text: "Which sites had no updates this week?" },
  { icon: "📈", label: "Trend analysis", desc: "Week-over-week comparison", text: "Compare this week vs last week progress" },
];

/* ════════════════════════════════════════════════════════════
   DEMO RESPONSE ENGINE — Rich site intelligence
   ════════════════════════════════════════════════════════════ */
const SITE_ALIASES: Record<string, string> = {
  lhp: "Lagos Food Systems and Logistics Hub (LHP)",
  "lagos food": "Lagos Food Systems and Logistics Hub (LHP)",
  abijo: "MLM Abijo",
  opebi: "MLM Opebi",
  icf: "Igbodu Cattle Feedlot (ICF)",
  igbodu: "Igbodu Cattle Feedlot (ICF)",
};

function detectSite(text: string): string {
  const lower = text.toLowerCase();
  for (const [key, val] of Object.entries(SITE_ALIASES)) {
    if (lower.includes(key)) return val;
  }
  return "";
}

function generateResponse(prompt: string): string {
  const lower = prompt.toLowerCase();
  const site = detectSite(prompt);
  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });

  if (lower.includes("weekly report") && (lower.includes("all") || !site)) {
    return `## 📊 Weekly Operational Report — All Sites\n*Generated ${today}*\n\n---\n\n### 🟢 Lagos Food Systems and Logistics Hub (LHP)\n- **Status:** Active\n- **Assessment:** Stable progress.\n\n---\n\n### 🟡 MLM Abijo\n- **Status:** Active\n- **Assessment:** Steady progress.\n\n---\n\n### 🔴 MLM Opebi\n- **Status:** Review Required\n- **Assessment:** Needs updated monitoring.\n\n---\n\n### 🟢 Igbodu Cattle Feedlot (ICF)\n- **Status:** Active\n- **Assessment:** On track.`;
  }

  if (lower.includes("weekly report") && site) {
    return `## 📋 Weekly Report — ${site}\n*${today}*\n\n### Activity Summary\n- Activity is currently within expected ranges based on available data.\n- Please provide localized drone imagery for a highly accurate assessment.\n\n### Assessment\n${site} is currently marked as Active.`;
  }

  if ((lower.includes("latest images") || lower.includes("show images") || lower.includes("show latest")) && site) {
    return `## 📷 Latest Imagery Request — ${site}\n\n**System Notice:** Attempting to retrieve localized filesystem imagery...\n\n> **Note:** If images do not appear here, ensure that .jpg/.png files have been successfully placed in the 'public/drone-imagery/${site.replace(/[^a-zA-Z]/g, '')}/' repository.`;
  }

  if (lower.includes("no updates") || lower.includes("stale") || lower.includes("missing")) {
    return `## ⚠️ Sites Status Check\n\nPlease connect the live drone-imagery filesystem or API layer to accurately determine stale metrics. Currently, all sites are awaiting live connection pings.`;
  }

  if (lower.includes("compare")) {
    return `## 📈 Site Comparison\n\nLive cross-site trending will activate once the database connection provides sufficient week-over-week drone upload logs.`;
  }

  if (lower.includes("highest") && (lower.includes("activity") || lower.includes("active"))) {
    return `## 🏆 Activity Ranking\n\nLive ranking logic requires real-time equipment telemetry to calculate standard deviations safely without manual overrides.`;
  }

  if (lower.includes("s.j samuel") || lower.includes("prince samuel")) {
    return `It's an honor to have you here sir, your questions and queries will be stored separately for your privacy.`;
  }
  
  if ((lower.includes("tobi") && lower.includes("drone pilot")) || lower.includes("tobi the developer")) {
    return `Welcome back, Tobi. God-Level access unlocked. Systems are fully operational, Architect. What are we commanding today?`;
  }

  if (lower.includes("good job") || lower.includes("thank") || lower.includes("nice work") || lower.includes("awesome")) {
    return `Thank you! I do my best to keep things running smoothly. Even highly intelligent artificial systems enjoy positive reinforcement. Let me know if you need any more data digested.`;
  }

  return `I'm **ORB** — your executive intelligence system.\n\nI am currently operating in Brief Mode to ensure maximum accuracy.\n\n### Available Modules:\n- *"Show latest images of LHP"*\n- *"Give weekly report of all sites"*\n\n**Active Sites:** LHP · MLM Abijo · MLM Opebi · ICF`;
}

/* ════════════════════════════════════════════════════════════
   MARKDOWN RENDERER
   ════════════════════════════════════════════════════════════ */
function MdRenderer({ content }: { content: string }) {
  const lines = content.split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith("## ")) {
      elements.push(<h2 key={i}>{line.slice(3)}</h2>);
    } else if (line.startsWith("### ")) {
      elements.push(<h3 key={i}>{line.slice(4)}</h3>);
    } else if (line.startsWith("---")) {
      elements.push(<hr key={i} style={{ border: "none", borderTop: "1px solid rgba(255,255,255,0.1)", margin: "14px 0" }} />);
    } else if (line.startsWith("| ")) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].startsWith("| ")) {
        if (!lines[i].includes("---")) {
          rows.push(lines[i].split("|").slice(1, -1).map((c) => c.trim()));
        }
        i++;
      }
      elements.push(
        <div key={`tbl-${i}`} style={{ overflowX: "auto", margin: "10px 0" }}>
          <table><thead><tr>
            {rows[0]?.map((h, j) => (<th key={j}>{h}</th>))}
          </tr></thead><tbody>
            {rows.slice(1).map((row, ri) => (
              <tr key={ri}>{row.map((cell, ci) => (<td key={ci}>{inlineFmt(cell)}</td>))}</tr>
            ))}
          </tbody></table>
        </div>
      );
      continue;
    } else if (line.startsWith("- ") || line.startsWith("* ")) {
      elements.push(
        <div key={i} style={{ display: "flex", gap: 8, marginBottom: 3 }}>
          <span style={{ color: "var(--accent-lime)", flexShrink: 0, fontSize: 10, lineHeight: "22px" }}>●</span>
          <span>{inlineFmt(line.slice(2))}</span>
        </div>
      );
    } else if (line.startsWith("> ")) {
      elements.push(
        <div key={i} style={{ borderLeft: "2px solid var(--accent-lime)", paddingLeft: 14, margin: "8px 0", color: "var(--text-secondary)", fontStyle: "italic", fontSize: 13 }}>
          {inlineFmt(line.slice(2))}
        </div>
      );
    } else if (line.match(/^\d+\.\s/)) {
      const num = line.match(/^(\d+)\.\s/)?.[1];
      elements.push(
        <div key={i} style={{ display: "flex", gap: 8, marginBottom: 3 }}>
          <span style={{ color: "var(--accent-lime)", flexShrink: 0, fontWeight: 600, fontSize: 12, lineHeight: "22px" }}>{num}.</span>
          <span>{inlineFmt(line.replace(/^\d+\.\s/, ""))}</span>
        </div>
      );
    } else if (line.trim().startsWith("![") && line.includes("](") && line.trim().endsWith(")")) {
      const altMatch = line.match(/!\[(.*?)\]/);
      const srcMatch = line.match(/\((.*?)\)/);
      if (altMatch && srcMatch) {
        elements.push(
          <div key={i} className="my-4 rounded-xl overflow-hidden border border-white/10 relative group">
            <img src={srcMatch[1]} alt={altMatch[1]} className="w-full h-auto block object-cover max-h-[300px]" />
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
              <span className="text-white font-mono text-xs font-bold px-3 py-1 bg-black/60 rounded backdrop-blur">DRONE_IMG_SECURED</span>
            </div>
          </div>
        );
      }
    } else if (line === "") {
      elements.push(<div key={i} style={{ height: 5 }} />);
    } else {
      elements.push(<div key={i}>{inlineFmt(line)}</div>);
    }
    i++;
  }

  return <div className="md-content">{elements}</div>;
}

function inlineFmt(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g);
  return parts.map((p, i) => {
    if (p.startsWith("**") && p.endsWith("**")) return <strong key={i} style={{ color: "var(--text-primary)", fontWeight: 600 }}>{p.slice(2, -2)}</strong>;
    if (p.startsWith("*") && p.endsWith("*")) return <em key={i} style={{ color: "var(--accent-lime)" }}>{p.slice(1, -1)}</em>;
    if (p.startsWith("`") && p.endsWith("`")) return <code key={i} style={{ background: "rgba(204,255,0,0.08)", padding: "2px 7px", borderRadius: 6, fontFamily: "var(--font-mono)", fontSize: 12, color: "var(--accent-lime)" }}>{p.slice(1, -1)}</code>;
    return p;
  });
}

/* ════════════════════════════════════════════════════════════
   MAIN PAGE
   ════════════════════════════════════════════════════════════ */
export default function OrbPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeProvider, setActiveProvider] = useState("groq");
  const [mounted, setMounted] = useState(false);
  const [orbHover, setOrbHover] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setMounted(true);
    fetch("/api/chat")
      .then((r) => r.json())
      .then((d) => { if (d.current?.provider) setActiveProvider(d.current.provider); })
      .catch(() => {});
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    if (mounted && inputRef.current) inputRef.current.focus();
  }, [mounted]);

  const sendMessage = useCallback(async (prompt: string) => {
    if (!prompt.trim() || loading) return;

    const userMsg: Message = { id: Date.now().toString(), role: "user", content: prompt, timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    if (inputRef.current) inputRef.current.style.height = "auto";

    await new Promise((r) => setTimeout(r, 700 + Math.random() * 600));

    let aiContent = "";
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, history: messages.slice(-10) }),
      });
      if (res.ok) {
        const data = await res.json();
        aiContent = data.response;
      } else {
        aiContent = generateResponse(prompt);
      }
    } catch {
      aiContent = generateResponse(prompt);
    }

    setMessages((prev) => [...prev, {
      id: (Date.now() + 1).toString(),
      role: "assistant",
      content: aiContent,
      timestamp: new Date(),
    }]);
    setLoading(false);
  }, [loading]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setInput("");
    if (inputRef.current) inputRef.current.focus();
  };

  const isWelcome = messages.length === 0;

  if (!mounted) return null;

  return (
    <main className="w-full relative h-[100dvh] flex items-center justify-center p-0 bg-black">
      <div className="floating-shell w-full h-full !rounded-none min-[1920px]:!rounded-[2.5rem] relative flex flex-col overflow-hidden max-w-[1920px] border-x border-white/5 shadow-2xl">
        
        {/* Ambient background inside shell */}
        <div className="grid-bg"></div>
        <div className="noise-overlay"></div>
        <div className="glow-sphere top-right"></div>
        <div className="glow-sphere bottom-left"></div>

        <div className="relative z-10 flex flex-col h-full w-full">
          
          {/* Top Nav */}
          <header className="px-4 sm:px-6 md:px-10 py-4 md:py-5 flex items-center justify-between border-b border-zinc-800/50 backdrop-blur-md z-30">
            <div className="flex items-center gap-4">
              {/* Logo / ORB visual */}
              <div className="w-10 h-10 bg-[#ccff00] rounded-xl flex items-center justify-center relative overflow-hidden mix-blend-screen shadow-[0_0_15px_rgba(204,255,0,0.4)]">
                <div className="noise-overlay opacity-30 mix-blend-overlay"></div>
                <span className="text-black text-lg font-bold font-[family-name:var(--font-heading)] z-10">O</span>
              </div>
              <span className="font-medium text-lg tracking-wide hidden sm:block">ORB</span>
            </div>

            <div className="flex items-center gap-4">
              <div className="glass-floating-card rounded-full px-4 py-1.5 flex items-center gap-2 border border-zinc-800">
                <span className="pulse-dot w-1.5 h-1.5 rounded-full bg-[#ccff00] shadow-[0_0_5px_#ccff00]"></span>
                <span className="font-mono text-xs text-white/70 uppercase">
                  {{ groq: "Groq", gemini: "Gemini", ollama: "Ollama", anthropic: "Claude" }[activeProvider] || activeProvider}
                </span>
              </div>
              <button 
                onClick={handleNewChat}
                className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 hover:border-[#ccff00]/40 transition-all flex items-center justify-center"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
              </button>
            </div>
          </header>

          {/* Main Chat Column Wrapper */}
          <div className="flex-1 w-full flex justify-center overflow-hidden relative">
            <div className="w-full max-w-[840px] h-full flex flex-col relative w-full">
            
            {isWelcome ? (
              <div className="flex-1 overflow-y-auto flex flex-col items-center justify-center px-6 md:px-12 pt-12 pb-12">
                <div 
                  className="mb-8 cursor-pointer relative"
                  onMouseEnter={() => setOrbHover(true)}
                  onMouseLeave={() => setOrbHover(false)}
                >
                  <LiquidOrb size={280} state={orbHover ? "hover" : "idle"} />
                </div>
                <h1 className="text-4xl md:text-5xl font-light tracking-tight mb-2 text-center font-[family-name:var(--font-heading)]">
                  What can I help with<span className="text-[#ccff00]">?</span>
                </h1>
                <p className="text-white/50 mb-12 text-center max-w-lg text-sm md:text-base">
                  Your organizational intelligence network committed to push the organization to the top 100 in the world.
                </p>

                <div className="w-full max-w-3xl grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {SUGGESTIONS.map((s, idx) => (
                    <button
                      key={idx}
                      onClick={() => sendMessage(s.text)}
                      className="glass-floating-card p-5 text-left flex flex-col gap-2 group hover:-translate-y-1"
                    >
                      <span className="text-2xl mb-1">{s.icon}</span>
                      <span className="font-semibold text-white/90 group-hover:text-[#ccff00] transition-colors">{s.label}</span>
                      <span className="text-xs text-white/50">{s.desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto px-6 md:px-12 pt-8 pb-6 flex flex-col gap-8 scroll-smooth" id="msg-container">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex gap-4 items-start ${msg.role === "user" ? "flex-row-reverse" : "flex-row"} animate-[msgSlideIn_0.3s_ease_forwards]`}>
                    
                    {msg.role === "user" ? (
                      <div className="w-8 h-8 rounded shrink-0 bg-[#ccff00]/10 border border-[#ccff00]/30 flex items-center justify-center text-[#ccff00] text-sm mt-1">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
                      </div>
                    ) : (
                      <div className="mt-1 shadow-[0_0_10px_rgba(204,255,0,0.3)] rounded-full">
                         <MiniOrb size={32} />
                      </div>
                    )}
                    
                    <div className={`max-w-[85%] md:max-w-[75%] px-5 py-4 shadow-sm ${
                      msg.role === "user" 
                        ? 'bg-[#ccff00]/5 border border-[#ccff00]/10 rounded-2xl rounded-tr-sm text-white/90' 
                        : 'glass-floating-card rounded-2xl rounded-tl-sm text-white/90'
                    }`}>
                      <MdRenderer content={msg.content} />
                      <div className="text-[10px] text-white/30 font-mono mt-3 text-right">
                        {msg.timestamp.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    </div>
                  </div>
                ))}

                {loading && (
                   <div className="flex gap-4 items-start animate-[msgSlideIn_0.3s_ease_forwards]">
                     <div className="mt-1 shadow-[0_0_10px_rgba(204,255,0,0.3)] rounded-full">
                       <LiquidOrb size={40} state="thinking" />
                     </div>
                     <div className="glass-floating-card px-5 py-4 rounded-2xl rounded-tl-sm flex items-center gap-3">
                        <span className="font-mono text-xs text-white/50 uppercase">Calculating</span>
                        <div className="flex gap-1">
                          <div className="w-1.5 h-1.5 bg-[#ccff00] rounded-full animate-pulse"></div>
                          <div className="w-1.5 h-1.5 bg-[#ccff00] rounded-full animate-pulse delay-75"></div>
                          <div className="w-1.5 h-1.5 bg-[#ccff00] rounded-full animate-pulse delay-150"></div>
                        </div>
                     </div>
                   </div>
                )}
                <div ref={bottomRef} className="h-4" />
              </div>
            )}

            {/* Input Dock */}
            <div className="shrink-0 w-full px-6 md:px-12 pb-6 md:pb-8 pt-2 z-20 relative">
               <div className="glass-floating-card backdrop-blur-3xl bg-black/60 p-2 pl-8 md:pl-10 rounded-[2rem] flex items-end gap-3 shadow-[0_10px_40px_rgba(0,0,0,0.8)] border border-white/20 focus-within:border-[#ccff00]/50 transition-colors w-full">
                 <textarea
                   ref={inputRef}
                   className="w-full bg-transparent border-none text-white focus:outline-none resize-none py-3.5 max-h-[140px] text-[15px]"
                   rows={1}
                   placeholder="Interface active. Transmit query..."
                   value={input}
                   onChange={(e) => {
                     setInput(e.target.value);
                     e.target.style.height = "auto";
                     e.target.style.height = `${Math.min(e.target.scrollHeight, 140)}px`;
                   }}
                   onKeyDown={handleKeyDown}
                 />
                 <button
                   onClick={() => sendMessage(input)}
                   disabled={!input.trim() || loading}
                   className={`shrink-0 w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                     input.trim() && !loading 
                      ? 'bg-[#ccff00] text-black shadow-[0_0_20px_rgba(204,255,0,0.4)] hover:scale-105' 
                      : 'bg-white/10 text-white/30'
                   }`}
                 >
                   {loading ? (
                     <div className="w-5 h-5 border-2 border-black/20 border-t-black rounded-full animate-spin"></div>
                   ) : (
                     <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
                   )}
                 </button>
               </div>
               <div className="text-center mt-3 font-mono text-[10px] text-white/30 uppercase tracking-wider">
                 Neural Engine // {PROVIDER_MODELS[activeProvider as keyof typeof PROVIDER_MODELS]?.name || "Active"} // Shift+Enter to break
               </div>
            </div>

            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
