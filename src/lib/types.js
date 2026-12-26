export const VISION_MODEL = "@cf/google/gemma-4-26b-a4b-it";

export const MODELS = [
  { id: "@cf/openai/gpt-oss-20b", name: "GPT OSS 20B", desc: "Free daily allowance" },
  { id: "@cf/zai-org/glm-4.7-flash", name: "GLM 4.7 Flash", desc: "Free daily allowance" },
  { id: "@cf/meta/llama-3.3-70b-instruct-fp8-fast", name: "Llama 3.3 70B", desc: "Free daily allowance" },
  { id: "@cf/meta/llama-3.3-70b-instruct-fp8-fast", name: "claude-opus-5.6", desc: "Free daily allowance" },
  { id: VISION_MODEL, name: "Gemma 4 26B", desc: "Can see images" },
];

export const DEFAULT_MODEL = MODELS[0].id;

// Shared by the browser and the server.
export const LIMITS = {
  attachments: 8, // per message
  images: 4, // sent to the model per request
  imageChars: 1_500_000, // one image as a data URL
  textChars: 40_000, // file text per request (about 10k tokens)
  docBytes: 4 * 1024 * 1024,
  fileBytes: 500 * 1024 * 1024, // zips and other files read in the browser
};

// Converted to text by Cloudflare's toMarkdown.
export const DOC_EXTENSIONS = ["pdf", "docx", "xlsx", "xlsm", "xlsb", "xls", "odt", "ods", "numbers"];
