import { NextRequest, NextResponse } from "next/server";
import { callAI, getProviderConfig, DEFAULT_MODELS, type AIProvider } from "@/lib/ai-providers";
import fs from "fs";
import path from "path";

function getImageryContext() {
  try {
    const imageryDir = path.join(process.cwd(), 'public', 'drone-imagery');
    if (!fs.existsSync(imageryDir)) return "No drone imagery directory found.";
    
    let context = "## LIVE LOCAL FILESYSTEM DATA\nAvailable Local Drone Imagery:\n";
    const sites = fs.readdirSync(imageryDir, { withFileTypes: true })
      .filter(dirent => dirent.isDirectory())
      .map(dirent => dirent.name);
      
    if (sites.length === 0) return context + "No site folders found.";
    
    sites.forEach(site => {
      const siteDir = path.join(imageryDir, site);
      const files = fs.readdirSync(siteDir);
      const images = files.filter(f => /\.(jpg|jpeg|png)$/i.test(f));
      context += `- Site: ${site} | ${images.length} images available.\n`;
      if (images.length > 0) {
        const stats = fs.statSync(path.join(siteDir, images[0]));
        const uploadDate = new Date(stats.mtime).toLocaleString('en-US', { timeZoneName: 'short' });
        context += `  -> Latest image accurately uploaded to system on: **${uploadDate}**\n`;
        context += `  -> CRITICAL INSTRUCTION: When asked to show images for this site, you MUST output this exact markdown snippet to render the image in the UI: ![${site} Latest Drone View](/drone-imagery/${site}/${images[0]})\n`;
      } else {
         context += `  -> Site folder exists but holds 0 images.\n`;
      }
    });
    return context;
  } catch (e) {
    return "Error reading local imagery data.";
  }
}

const SYSTEM_PROMPT_TEMPLATE = `
## 🏗 LIVE SITE CAPABILITIES
Current monitored sites:
1. Lagos Food Systems and Logistics Hub (LHP)
2. MLM Abijo
3. MLM Opebi
4. Igbodu Cattle Feedlot (ICF)

Your responsibilities:
- Be exceedingly concise (2-3 sentences max per point).
- State only facts derived strictly from the "LIVE LOCAL FILESYSTEM DATA" provided above.
- NEVER invent past issues, delay metrics, or manager names.
- ALWAYS use the exact upload date and time provided in the filesystem context when referencing images.
- Show images when requested by seamlessly embedding the EXACT markdown path provided.
`;

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { prompt, history, provider: requestedProvider, model: requestedModel } = body;

  if (!prompt?.trim()) {
    return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
  }

  const config = getProviderConfig();
  if (requestedProvider) {
    config.provider = requestedProvider as AIProvider;
    config.model = requestedModel || DEFAULT_MODELS[requestedProvider as AIProvider];
    config.apiKey = {
      groq: process.env.GROQ_API_KEY,
      gemini: process.env.GEMINI_API_KEY,
      anthropic: process.env.ANTHROPIC_API_KEY,
      ollama: undefined,
    }[requestedProvider as AIProvider];
  }

  // Read ORB's core personality from soul.md
  let soulMemory = "";
  try {
    soulMemory = fs.readFileSync(path.join(process.cwd(), 'soul.md'), 'utf-8');
  } catch (e) {
    soulMemory = "You are ORB, an executive AI.";
  }

  // Construct dynamic prompt by combining the soul, template, and live filesystem context
  let dynamicPrompt = soulMemory + "\n\n" + SYSTEM_PROMPT_TEMPLATE + "\n\n" + getImageryContext();

  if (history && Array.isArray(history) && history.length > 0) {
    const historyText = history.map((m: any) => `${m.role === 'user' ? 'USER' : 'ORB'}: ${m.content}`).join('\n\n');
    dynamicPrompt += `\n\n[Conversation History]\nThe following is the recent conversation memory context to help you recall facts you were told:\n${historyText}\n\n[Current User Query]\nBased on the above logic and conversation memory, accurately respond to the target query below:`;
  }

  try {
    const response = await callAI(config, dynamicPrompt, prompt);
    return NextResponse.json({
      response,
      provider: config.provider,
      model: config.model,
    });
  } catch (err: any) {
    console.error(`[ORB AI Error] ${config.provider}:`, err.message);
    return NextResponse.json(
      { error: err.message, provider: config.provider },
      { status: 503 }
    );
  }
}

export async function GET() {
  return NextResponse.json({
    current: {
      provider: process.env.AI_PROVIDER || "groq",
      model: process.env.AI_MODEL || DEFAULT_MODELS[(process.env.AI_PROVIDER as AIProvider) || "groq"],
    },
    configured: {
      groq: !!process.env.GROQ_API_KEY,
      gemini: !!process.env.GEMINI_API_KEY,
      anthropic: !!process.env.ANTHROPIC_API_KEY,
      ollama: true,
    },
  });
}
