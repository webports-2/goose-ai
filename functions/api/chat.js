import { MODELS } from "../../src/lib/types.js";

export async function onRequestPost({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return new Response("Bad JSON", { status: 400 });
  }
  const { messages, model } = body ?? {};
  if (!MODELS.some((m) => m.id === model) || !Array.isArray(messages)) {
    return new Response("Bad request", { status: 400 });
  }
  // Keep requests small so the free daily allowance lasts longer.
  const history = messages
    .filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string" && m.content)
    .slice(-10)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));
  if (!history.length) return new Response("No messages", { status: 400 });

  let upstream;
  try {
    upstream = await env.AI.run(model, { messages: history, stream: true, max_tokens: 1024 });
  } catch (err) {
    console.error(err);
    return sse(`data: ${JSON.stringify({ error: String(err?.message || err) })}\n\n`);
  }
  return sse(upstream.pipeThrough(normalize()));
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
          (e.type === "response.output_text.delta" ? e.delta : undefined);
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
