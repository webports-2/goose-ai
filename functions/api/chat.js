import { MODELS } from "../../src/lib/types.js";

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
  // Keep requests small so the allowance or credits last longer.
  const history = messages
    .filter((m) => (m?.role === "user" || m?.role === "assistant") && typeof m.content === "string" && m.content)
    .slice(-10)
    .map((m) => ({ role: m.role, content: m.content.slice(0, 4000) }));
  if (!history.length) return new Response("No messages", { status: 400 });

  // Each provider wants its own request shape.
  const input =
    selected.api === "responses" ? { input: history, max_output_tokens: 2048, stream: true }
    : { messages: history, max_tokens: selected.api === "anthropic" ? 2048 : 1024, stream: true };

  let upstream;
  try {
    upstream = await env.AI.run(model, input);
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
