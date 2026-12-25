// Click a file to preview it in a popup.
import { loadFile } from "./fileStore";

const make = (tag, cls, text) => { const e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; return e; };

// File icons: a page with a folded corner, coloured by type.
const TYPES = {
  js: ["#f7df1e", "JS", "#201c00", "JavaScript"], ts: ["#3178c6", "TS", "#fff", "TypeScript"], jsx: ["#38bdf8", "JSX", "#04202e", "React"],
  html: ["#f16529", "</>", "#fff", "HTML"], css: ["#2965f1", "#", "#fff", "CSS"], json: ["#8b5cf6", "{ }", "#fff", "JSON"],
  py: ["#3776ab", "PY", "#ffe873", "Python"], md: ["#64748b", "MD", "#fff", "Markdown"], txt: ["#94a3b8", "≡", "#0f172a", "Text"],
  pdf: ["#ef4444", "PDF", "#fff", "PDF"], zip: ["#f59e0b", "ZIP", "#2b1a00", "Zip archive"],
};
const extOf = (name) => name.split(".").pop().toLowerCase();
const typeOf = (name) => TYPES[extOf(name)] || ["#7b61ff", extOf(name).replace(/[^a-z0-9]/g, "").slice(0, 3).toUpperCase(), "#fff", "File"];
// Button icons, drawn in the app's gradient (#ig).
const svg = (d, fill = "") => `<svg viewBox="0 0 24 24" aria-hidden="true">${fill}<path fill="none" stroke="url(#ig)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="${d}"/></svg>`;
const soft = (shape) => `<g fill="url(#ig)" fill-opacity=".34">${shape}</g>`;
const ICONS = {
  close: svg("M6 6l12 12M18 6L6 18"),
  download: svg("M12 3v12m-5-5 5 5 5-5M4 17v1a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-1"),
  copy: svg("M11 8h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2zM5 16a2 2 0 0 1-1-2V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 1", soft('<rect x="9" y="8" width="11" height="13" rx="2"/>')),
  done: svg("M5 13l4 4L19 7"),
  failed: svg("M12 5v9m0 5v.01"),
};
// An icon-only control that still has a name for hover and screen readers.
function iconed(el, icon, label) {
  el.classList.add("ib"); el.innerHTML = ICONS[icon]; el.title = label; el.setAttribute("aria-label", label);
  return el;
}

// Same icons as the attach menu.
function fileIcon(name) {
  const e = extOf(name), i = make("i", "ficon");
  const id = /^(png|jpe?g|gif|webp|svg|bmp|avif|heic)$/.test(e) ? "photo"
    : /^(zip|jar|gz)$/.test(e) ? "copy"
    : /^(pdf|docx|xlsx|xlsm|xlsb|xls|pptx|odt|ods|numbers)$/.test(e) ? "file" : "codefile";
  i.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#i-${id}"/></svg>`;
  return i;
}

export async function openFile(f) {
  const data = f.data || (await loadFile(f.id)) || {};
  const box = make("dialog", "viewer"), head = make("header", ""), body = make("div", "");
  const close = iconed(make("button", ""), "close", "Close"), title = make("span", "title");
  const lines = data.dataUrl ? 0 : (data.text || "").replace(/\n$/, "").split("\n").length;
  const info = data.dataUrl ? "Image" : `${typeOf(f.name)[3]}, ${lines} line${lines === 1 ? "" : "s"}`;
  title.append(make("b", "", f.name), make("small", "", info));
  head.append(fileIcon(f.name), title);
  if (!data.dataUrl && data.text != null) {
    const copy = iconed(make("button", ""), "copy", "Copy");
    copy.onclick = () => navigator.clipboard.writeText(data.text).then(() => iconed(copy, "done", "Copied"), () => iconed(copy, "failed", "Couldn't copy"));
    head.append(copy);
  }
  const url = data.dataUrl || (data.text != null && "data:text/plain;charset=utf-8," + encodeURIComponent(data.text));
  if (url) {
    // zips and documents are stored as their extracted text
    const a = iconed(make("a", ""), "download", "Download"); a.href = url;
    a.download = f.kind === "zip" || f.kind === "document" ? f.name + ".txt" : f.name;
    head.append(a);
  }
  if (data.dataUrl) { const img = make("img", ""); img.src = data.dataUrl; img.alt = f.name; body.append(img); }
  else {
    const pre = make("pre", "");
    for (const line of (data.text ?? "This file is no longer saved in this browser.").replace(/\n$/, "").split("\n")) pre.append(make("code", "", line + "\n"));
    body.append(pre);
  }
  head.append(close); box.append(head, body); document.body.append(box);
  close.onclick = () => box.close();
  box.onclick = (e) => { if (e.target === box) box.close(); };
  box.onclose = () => box.remove();
  box.showModal();
}

export function fileCard(f) {
  const b = make("button", "filecard"); b.type = "button";
  b.title = f.name; b.setAttribute("aria-label", "Open " + f.name);
  b.append(fileIcon(f.name));
  b.onclick = () => openFile(f);
  return b;
}

// Turns each code block in a reply into a file you can open.
export function replyFiles(text) {
  const row = make("div", "reply-files");
  [...text.matchAll(/```([\w+-]*)[^\n]*\n([\s\S]*?)```/g)].forEach(([, lang, code], i) => {
    const ext = { javascript: "js", python: "py", "": "txt" }[lang] ?? lang;
    row.append(fileCard({ name: `file-${i + 1}.${ext}`, data: { text: code } }));
  });
  return row;
}
