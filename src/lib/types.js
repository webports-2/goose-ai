export const MODELS = [
  { id: "openai/gpt-6-luna", name: "GPT-6 Luna", desc: "Best for everyday use", api: "responses" },
  { id: "openai/gpt-5.4-mini", name: "GPT-5.4 mini", desc: "Solid but hits limits sooner", api: "responses" },
  { id: "anthropic/claude-haiku-5.5", name: "Claude Haiku 5.5", desc: "Solid but hits limits sooner", api: "anthropic" },
  { id: "@cf/openai/gpt-oss-20b", name: "GPT OSS 20B", desc: "Free daily allowance" },
  { id: "@cf/zai-org/glm-4.7-flash", name: "GLM 4.7 Flash", desc: "Free daily allowance" },
  { id: "@cf/meta/llama-3.3-70b-instruct-fp8-fast", name: "Llama 3.3 70B", desc: "Free daily allowance" },
];

export const DEFAULT_MODEL = MODELS[0].id;
