// File contents are too big for localStorage, so they live in IndexedDB.
const memory = new Map();

function run(mode, action) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("gooseai-files", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("files");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      const tx = db.transaction("files", mode);
      const req = action(tx.objectStore("files"));
      tx.oncomplete = () => { db.close(); resolve(req.result); };
      tx.onerror = tx.onabort = () => { db.close(); reject(tx.error); };
    };
  });
}

export async function saveFile(id, data) {
  memory.set(id, data);
  try {
    await run("readwrite", (s) => s.put(data, id));
  } catch (err) {
    console.warn("File kept for this visit only", err);
  }
}

export async function loadFile(id) {
  if (memory.has(id)) return memory.get(id);
  try {
    return await run("readonly", (s) => s.get(id));
  } catch {
    return undefined;
  }
}

export function deleteFiles(ids) {
  for (const id of ids) {
    memory.delete(id);
    run("readwrite", (s) => s.delete(id)).catch(() => {});
  }
}
