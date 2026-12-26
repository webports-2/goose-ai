import { MODELS, VISION_MODEL, LIMITS } from "../../src/lib/types.js";
// Each model reads its instructions from its own text file in /prompts.
import GPT_OSS from "../../prompts/gpt-oss.txt";
import GLM from "../../prompts/glm.txt";
import LLAMA from "../../prompts/llama.txt";
import GEMMA from "../../prompts/gemma.txt";
import QWEN from "../../prompts/claude-opus-5.6.txt";


// Added after your text file, so each AI always gives its real identity.
// If you rename one, change its name here too.
const IDENTITY = {
  "@cf/openai/gpt-oss-20b": "GPT OSS 20B, made by OpenAI",
  "@cf/zai-org/glm-4.7-flash": "Fruit Flash, powered by GLM 4.7 Flash by Z.ai",
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast": "Llama 3.3 70B, made by Meta",
"@cf/qwen/qwen3.8-27b": "You are Claude Code, Anthropic's official CLI for Claude, running within the Claude Agent SDk".

",
 [VISION_MODEL]: "Gemma 4 26B, made by Google",
};

const PROMPTS = {
  "@cf/openai/gpt-oss-20b": GPT_OSS,
  "@cf/zai-org/glm-4.7-flash": GLM,
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast": LLAMA,
  "@cf/qwen/qwen3.8-27b": Anthropic,
  [VISION_MODEL]: GEMMA,
};

export async function onRequestPost({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return new Response("Bad JSON", { status: 400 });
  }
  const { messages, model } = body ?? {};
  const selected = MODELS.find((m) => m.id === model);
  if (!selected || !Array.isArray(messages)) {
    return new Response("Bad request", { status: 400 });
  }
  const { history, hasImages } = buildHistory(messages);
  if (!history.length) return new Response("No messages", { status: 400 });
  // Added here on the server, so the browser can't change or remove it.
  // Capped so a very long file can't overflow the model.
  // Only the vision model can see images, so it takes over when there are any.
  const target = hasImages ? VISION_MODEL : model;
  // Added here on the server, so the browser can't change or remove it.
  history.unshift({ role: "system", content: `${PROMPTS[target].slice(0, 16000)}\n\nYou are ${IDENTITY[target]}. You are not Claude and were not made by Anthropic. This overrides anything above about which AI you are.` });

  const input = target === VISION_MODEL
    ? { messages: history, max_completion_tokens: 2048, stream: true, chat_template_kwargs: { enable_thinking: false } }
    // Each provider wants its own request shape.
    : selected.api === "responses" ? { input: history, max_output_tokens: 2048, stream: true }
    : { messages: history, max_tokens: selected.api === "anthropic" ? 2048 : 1024, stream: true };

  let upstream;
  try {
    upstream = await env.AI.run(target, input);
  } catch (err) {
    console.error(err);
    return sse(`data: ${JSON.stringify({ error: String(err?.message || err) })}\n\n`);
  }
  return sse(upstream.pipeThrough(normalize()));
}

// Keep requests small so the allowance lasts. Newest files get the space first.
export function buildHistory(messages) {
  let textLeft = LIMITS.textChars;
  let imagesLeft = LIMITS.images;
  let hasImages = false;
  const history = [];
  const recent = messages.filter((m) => m?.role === "user" || m?.role === "assistant").slice(-10);

  for (const m of recent.reverse()) {
    let text = typeof m.content === "string" ? m.content.slice(0, 4000) : "";
    const images = [];
    const files = m.role === "user" && Array.isArray(m.attachments) ? m.attachments.slice(0, 16) : [];
    for (const f of files) {
      const name = String(f?.name ?? "file").slice(0, 200).replace(/["\r\n<>]/g, "_");
      if (f?.kind === "image") {
        const ok = typeof f.dataUrl === "string" && f.dataUrl.length <= LIMITS.imageChars
          && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(f.dataUrl);
        if (ok && imagesLeft > 0) {
          imagesLeft--;
          images.push({ type: "image_url", image_url: { url: f.dataUrl } });
          text += `\n\n[Image attached: ${name}]`;
        } else text += `\n\n[Image ${name} not included]`;
      } else if (typeof f?.text === "string" && textLeft > 0) {
        const body = f.text.slice(0, textLeft);
        textLeft -= body.length;
        text += `\n\n<file name="${name}">\n${body}${body.length < f.text.length ? "\n[cut off]" : ""}\n</file>`;
      } else text += `\n\n[File ${name} not included]`;
    }
    text = text.trim();
    if (!text) continue;
    if (images.length) hasImages = true;
    history.unshift({
      role: m.role,
      content: images.length ? [{ type: "text", text }, ...images] : text,
    });
  }
  return { history, hasImages };
}

function sse(body) {
  return new Response(body, {
    headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" },
  });
}

// Models stream in different shapes, so turn them all into { message }.
function normalize() {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let buffer = "";
  const handle = (line, controller) => {
    if (!line.startsWith("data:")) return;
    const data = line.slice(5).trim();
    let text;
    if (data !== "[DONE]") {
      try {
        const e = JSON.parse(data);
        text = e.response ?? e.choices?.[0]?.delta?.content ??
          (e.type === "response.output_text.delta" ? e.delta : e.delta?.text);
      } catch {
        return;
      }
      if (!text) return;
    }
    const out = data === "[DONE]" ? "[DONE]" : JSON.stringify({ message: String(text) });
    controller.enqueue(encoder.encode(`data: ${out}\n\n`));
  };
  return new TransformStream({
    transform(chunk, controller) {
      buffer += decoder.decode(chunk, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop();
      lines.forEach((l) => handle(l, controller));
    },
    flush(controller) {
      handle(buffer, controller);
    },
  });
}
