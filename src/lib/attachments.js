import { unzipSync, gunzipSync, strFromU8 } from "fflate";
import { DOC_EXTENSIONS, LIMITS } from "./types";

const IMAGE_EXTENSIONS = ["png", "jpg", "jpeg", "webp", "gif", "bmp", "avif", "svg"];
const SKIP_PATH = /(^|\/)(node_modules|\.git|\.next|__MACOSX)(\/|$)|(^|\/)\.DS_Store$/;
const MAX_TEXT_BYTES = 500_000; // per file inside an archive
const MAX_ZIP_DOCS = 5;

const extension = (name) => (name.includes(".") ? name.split(".").pop().toLowerCase() : "");

function clip(text, max = LIMITS.textChars) {
  return text.length > max ? text.slice(0, max) + "\n[...cut off, file is too long]" : text;
}

// Returns null for binary data.
function decodeText(bytes) {
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder("utf-16le").decode(bytes);
  if (bytes.subarray(0, 8000).includes(0)) return null;
  return new TextDecoder().decode(bytes);
}

// Shrink images so requests stay small, and make a tiny preview for the chat history.
async function readImage(blob, name) {
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const draw = (max, quality) => {
      const w = img.naturalWidth || 1024;
      const h = img.naturalHeight || 1024;
      const scale = Math.min(1, max / Math.max(w, h));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(w * scale));
      canvas.height = Math.max(1, Math.round(h * scale));
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff"; // JPEG has no transparency
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      return canvas.toDataURL("image/jpeg", quality);
    };
    return { kind: "image", name, dataUrl: draw(1280, 0.85), thumb: draw(160, 0.7) };
  } catch {
    throw new Error(`${name}: this browser can't open that image`);
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function convertDocument(blob, name) {
  if (blob.size > LIMITS.docBytes) throw new Error(`${name}: documents must be under 4 MB`);
  const form = new FormData();
  form.append("file", blob, name);
  const res = await fetch("/api/convert", { method: "POST", body: form });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.text) throw new Error(`${name}: ${data.error || "could not read this document"}`);
  return data.text;
}

function readPptx(bytes, name) {
  const slides = unzipSync(bytes, {
    filter: (f) => /^ppt\/slides\/slide\d+\.xml$/.test(f.name) && f.originalSize < 5_000_000,
  });
  const number = (path) => Number(path.match(/(\d+)\.xml$/)[1]);
  const entities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
  const text = Object.keys(slides)
    .sort((a, b) => number(a) - number(b))
    .map((path) => {
      const words = [...strFromU8(slides[path]).matchAll(/<a:t>([^<]*)<\/a:t>/g)]
        .map((m) => m[1].replace(/&(amp|lt|gt|quot|apos);/g, (_, e) => entities[e]));
      return `## Slide ${number(path)}\n${words.join("\n")}`;
    })
    .join("\n\n");
  if (!text) throw new Error(`${name}: no slide text found`);
  return text;
}

// A zip becomes one text attachment (file list + contents) plus any images inside.
async function readZip(bytes, name) {
  const all = [];
  let budget = 30_000_000; // unpacked bytes, guards against zip bombs
  let files;
  try {
    files = unzipSync(bytes, {
      filter: (f) => {
        if (f.name.endsWith("/") || SKIP_PATH.test(f.name)) return false;
        all.push(f.name);
        const ext = extension(f.name);
        const max = IMAGE_EXTENSIONS.includes(ext) || DOC_EXTENSIONS.includes(ext) || ext === "pptx"
          ? LIMITS.docBytes : MAX_TEXT_BYTES;
        if (f.originalSize > max || f.originalSize > budget) return false;
        budget -= f.originalSize;
        return true;
      },
    });
  } catch {
    throw new Error(`${name}: could not unzip (damaged or password protected)`);
  }

  const images = [];
  const sections = [];
  const skipped = new Set(all.filter((p) => !(p in files)));
  let used = 0;
  let docs = 0;

  // Small files first, READMEs before everything, so as many as possible fit.
  const order = Object.keys(files).sort(
    (a, b) => /readme/i.test(b) - /readme/i.test(a) || files[a].length - files[b].length,
  );
  for (const path of order) {
    const ext = extension(path);
    let text = null;
    try {
      if (IMAGE_EXTENSIONS.includes(ext)) {
        if (images.length >= LIMITS.images) { skipped.add(path); continue; }
        const type = ext === "svg" ? "image/svg+xml" : "";
        images.push(await readImage(new Blob([files[path]], { type }), path));
        continue;
      }
      if (used >= LIMITS.textChars) { skipped.add(path); continue; }
      if (DOC_EXTENSIONS.includes(ext)) {
        if (docs++ < MAX_ZIP_DOCS) text = await convertDocument(new Blob([files[path]]), path.split("/").pop());
      } else if (ext === "pptx") text = readPptx(files[path], path);
      else text = decodeText(files[path]);
    } catch {
      text = null;
    }
    if (text === null) { skipped.add(path); continue; }
    const section = `=== ${path} ===\n${clip(text, LIMITS.textChars - used)}`;
    used += section.length;
    sections.push(section);
  }

  const list = clip(all.slice(0, 500).join("\n"), 8000);
  const note = `${all.length} files, ${sections.length} read as text, ${images.length} image${images.length === 1 ? "" : "s"}`
    + (skipped.size ? `, ${skipped.size} not read` : "");
  const text = clip(
    `Zip contains ${all.length} files:\n${list}\n\n`
    + (skipped.size ? `Not read (binary, too large, or over the limit): ${clip([...skipped].join(", "), 1500)}\n\n` : "")
    + sections.join("\n\n"),
  );
  return [{ kind: "zip", name, text, note }, ...images];
}

// Turns one File into a list of attachments. Throws an Error with a readable message.
export async function readFile(file) {
  const name = file.name || "pasted-file";
  const ext = extension(name);
  let out;

  if (file.type.startsWith("image/") || IMAGE_EXTENSIONS.includes(ext)) {
    if (file.size > 100 * 1024 * 1024) throw new Error(`${name}: images must be under 100 MB`);
    out = [await readImage(file, name)];
  } else if (DOC_EXTENSIONS.includes(ext)) {
    out = [{ kind: "document", name, text: clip(await convertDocument(file, name)) }];
  } else {
    if (file.size > LIMITS.fileBytes) throw new Error(`${name}: files must be under 500 MB`);
    // Only the start of a plain text file is used, so don't load the rest of a huge one.
    const whole = ["zip", "jar", "pptx", "gz"].includes(ext);
    const part = whole ? file : file.slice(0, LIMITS.textChars * 4);
    const bytes = new Uint8Array(await part.arrayBuffer());
    if (ext === "zip" || ext === "jar") out = await readZip(bytes, name);
    else if (ext === "pptx") out = [{ kind: "document", name, text: clip(readPptx(bytes, name)) }];
    else if (ext === "gz") {
      // The last four bytes of a gzip file give the unpacked size.
      const size = new DataView(bytes.buffer).getUint32(bytes.length - 4, true);
      if ((name.endsWith(".tar.gz") || size > 10_000_000)) {
        throw new Error(`${name}: tar archives aren't supported, please use a .zip`);
      }
      const text = decodeText(gunzipSync(bytes, { out: new Uint8Array(size) }));
      if (text === null) throw new Error(`${name}: not a text file inside`);
      out = [{ kind: "text", name, text: clip(text) }];
    } else {
      const text = decodeText(bytes);
      if (text === null) throw new Error(`${name}: this file type can't be read yet`);
      if (!text.trim()) throw new Error(`${name}: the file is empty`);
      out = [{ kind: "text", name, text: clip(text) }];
    }
  }
  return out.map((a) => ({ id: crypto.randomUUID(), ...a }));
}
