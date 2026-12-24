export const MODELS = [
  { id: "@cf/openai/gpt-oss-20b", name: "GPT OSS 20B", provider: "OpenAI" },
  { id: "@cf/zai-org/glm-4.7-flash", name: "GLM 4.7 Flash", provider: "Z.ai" },
  { id: "@cf/meta/llama-3.3-70b-instruct-fp8-fast", name: "Llama 3.3 70B", provider: "Meta" },
];

export const DEFAULT_MODEL = MODELS[0].id;
