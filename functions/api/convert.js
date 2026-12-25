import { DOC_EXTENSIONS, LIMITS } from "../../src/lib/types.js";

// Turns a PDF or Office document into text.
export async function onRequestPost({ request, env }) {
  const fail = (error, status = 400) => Response.json({ error }, { status });
  if (Number(request.headers.get("content-length")) > LIMITS.docBytes + 10_000) {
    return fail("documents must be under 4 MB", 413);
  }
  let file;
  try {
    file = (await request.formData()).get("file");
  } catch {
    return fail("bad upload");
  }
  if (!file || typeof file === "string") return fail("no file");
  if (file.size > LIMITS.docBytes) return fail("documents must be under 4 MB", 413);
  if (!DOC_EXTENSIONS.includes(file.name.split(".").pop().toLowerCase())) return fail("unsupported type");

  try {
    const result = await env.AI.toMarkdown({ name: file.name, blob: file });
    if (result.format === "error" || !result.data?.trim()) {
      return fail(result.error || "no readable text (it may be a scan)", 422);
    }
    return Response.json({ text: result.data.slice(0, LIMITS.textChars + 1) });
  } catch (err) {
    console.error(err);
    return fail("conversion failed, try again", 502);
  }
}
