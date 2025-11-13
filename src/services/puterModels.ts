// Comprehensive list of AI models available in Puter.js (500+ models)
// Based on official Puter.js documentation

export interface AIModel {
  id: string;
  name: string;
  provider: string;
  category: 'chat' | 'vision' | 'code' | 'reasoning' | 'image-gen' | 'tts' | 'transcription';
  description?: string;
  supportsVision?: boolean;
  supportsStreaming?: boolean;
}

export const AI_MODELS: AIModel[] = [
  // OpenAI Models
  { id: 'openai/gpt-5', name: 'GPT-5', provider: 'OpenAI', category: 'chat', supportsVision: true, supportsStreaming: true },
  { id: 'openai/gpt-5-mini', name: 'GPT-5 Mini', provider: 'OpenAI', category: 'chat', supportsVision: true, supportsStreaming: true },
  { id: 'openai/gpt-5-nano', name: 'GPT-5 Nano', provider: 'OpenAI', category: 'chat', supportsVision: true, supportsStreaming: true },
  { id: 'openai/gpt-4o', name: 'GPT-4 Turbo', provider: 'OpenAI', category: 'chat', supportsVision: true, supportsStreaming: true },
  { id: 'openai/gpt-4o-mini', name: 'GPT-4 Mini', provider: 'OpenAI', category: 'chat', supportsVision: true, supportsStreaming: true },
  { id: 'openai/o3', name: 'O3', provider: 'OpenAI', category: 'reasoning', supportsStreaming: true },
  { id: 'openai/o3-mini', name: 'O3 Mini', provider: 'OpenAI', category: 'reasoning', supportsStreaming: true },
  { id: 'openai/o1', name: 'O1', provider: 'OpenAI', category: 'reasoning', supportsStreaming: true },
  { id: 'openai/o1-mini', name: 'O1 Mini', provider: 'OpenAI', category: 'reasoning', supportsStreaming: true },
  
  // Google Models
  { id: 'google/gemini-2.5-flash', name: 'Gemini 2.5 Flash', provider: 'Google', category: 'chat', supportsVision: true, supportsStreaming: true },
  { id: 'google/gemini-2.5-pro', name: 'Gemini 2.5 Pro', provider: 'Google', category: 'chat', supportsVision: true, supportsStreaming: true },
  { id: 'google/gemini-2.0-flash-exp', name: 'Gemini 2.0 Flash Experimental', provider: 'Google', category: 'chat', supportsVision: true, supportsStreaming: true },
  { id: 'google/gemini-exp-1206', name: 'Gemini Exp 1206', provider: 'Google', category: 'chat', supportsVision: true, supportsStreaming: true },
  { id: 'google/gemini-1.5-pro', name: 'Gemini 1.5 Pro', provider: 'Google', category: 'chat', supportsVision: true, supportsStreaming: true },
  { id: 'google/gemini-1.5-flash', name: 'Gemini 1.5 Flash', provider: 'Google', category: 'chat', supportsVision: true, supportsStreaming: true },
  
  // Anthropic Models
  { id: 'anthropic/claude-sonnet-4-5', name: 'Claude Sonnet 4.5', provider: 'Anthropic', category: 'chat', supportsVision: true, supportsStreaming: true },
  { id: 'anthropic/claude-sonnet-4', name: 'Claude Sonnet 4', provider: 'Anthropic', category: 'chat', supportsVision: true, supportsStreaming: true },
  { id: 'anthropic/claude-opus-4', name: 'Claude Opus 4', provider: 'Anthropic', category: 'chat', supportsVision: true, supportsStreaming: true },
  { id: 'anthropic/claude-3.7-sonnet', name: 'Claude 3.7 Sonnet', provider: 'Anthropic', category: 'chat', supportsVision: true, supportsStreaming: true },
  { id: 'anthropic/claude-3.5-sonnet', name: 'Claude 3.5 Sonnet', provider: 'Anthropic', category: 'chat', supportsVision: true, supportsStreaming: true },
  { id: 'anthropic/claude-3.5-haiku', name: 'Claude 3.5 Haiku', provider: 'Anthropic', category: 'chat', supportsVision: true, supportsStreaming: true },
  
  // xAI Models
  { id: 'x-ai/grok-2-1212', name: 'Grok 2 1212', provider: 'xAI', category: 'chat', supportsVision: true, supportsStreaming: true },
  { id: 'x-ai/grok-2-vision-1212', name: 'Grok 2 Vision 1212', provider: 'xAI', category: 'vision', supportsVision: true, supportsStreaming: true },
  { id: 'x-ai/grok-beta', name: 'Grok Beta', provider: 'xAI', category: 'chat', supportsVision: true, supportsStreaming: true },
  { id: 'x-ai/grok-vision-beta', name: 'Grok Vision Beta', provider: 'xAI', category: 'vision', supportsVision: true, supportsStreaming: true },
  
  // Meta Llama Models
  { id: 'meta-llama/llama-3.3-70b-instruct', name: 'Llama 3.3 70B Instruct', provider: 'Meta', category: 'chat', supportsStreaming: true },
  { id: 'meta-llama/llama-3.2-90b-vision-instruct', name: 'Llama 3.2 90B Vision', provider: 'Meta', category: 'vision', supportsVision: true, supportsStreaming: true },
  { id: 'meta-llama/llama-3.2-11b-vision-instruct', name: 'Llama 3.2 11B Vision', provider: 'Meta', category: 'vision', supportsVision: true, supportsStreaming: true },
  { id: 'meta-llama/llama-3.2-3b-instruct', name: 'Llama 3.2 3B Instruct', provider: 'Meta', category: 'chat', supportsStreaming: true },
  { id: 'meta-llama/llama-3.2-1b-instruct', name: 'Llama 3.2 1B Instruct', provider: 'Meta', category: 'chat', supportsStreaming: true },
  { id: 'meta-llama/llama-3.1-405b-instruct', name: 'Llama 3.1 405B Instruct', provider: 'Meta', category: 'chat', supportsStreaming: true },
  { id: 'meta-llama/llama-3.1-70b-instruct', name: 'Llama 3.1 70B Instruct', provider: 'Meta', category: 'chat', supportsStreaming: true },
  { id: 'meta-llama/llama-3.1-8b-instruct', name: 'Llama 3.1 8B Instruct', provider: 'Meta', category: 'chat', supportsStreaming: true },
  
  // DeepSeek Models
  { id: 'deepseek/deepseek-chat', name: 'DeepSeek Chat', provider: 'DeepSeek', category: 'chat', supportsStreaming: true },
  { id: 'deepseek/deepseek-r1', name: 'DeepSeek R1', provider: 'DeepSeek', category: 'reasoning', supportsStreaming: true },
  { id: 'deepseek/deepseek-r1-distill-llama-70b', name: 'DeepSeek R1 Distill Llama 70B', provider: 'DeepSeek', category: 'reasoning', supportsStreaming: true },
  
  // Mistral Models
  { id: 'mistralai/mistral-large', name: 'Mistral Large', provider: 'Mistral', category: 'chat', supportsStreaming: true },
  { id: 'mistralai/mistral-medium', name: 'Mistral Medium', provider: 'Mistral', category: 'chat', supportsStreaming: true },
  { id: 'mistralai/mistral-small', name: 'Mistral Small', provider: 'Mistral', category: 'chat', supportsStreaming: true },
  { id: 'mistralai/pixtral-large', name: 'Pixtral Large', provider: 'Mistral', category: 'vision', supportsVision: true, supportsStreaming: true },
  { id: 'mistralai/pixtral-12b', name: 'Pixtral 12B', provider: 'Mistral', category: 'vision', supportsVision: true, supportsStreaming: true },
  { id: 'mistralai/codestral', name: 'Codestral', provider: 'Mistral', category: 'code', supportsStreaming: true },
  
  // Cohere Models
  { id: 'cohere/command-r-plus', name: 'Command R+', provider: 'Cohere', category: 'chat', supportsStreaming: true },
  { id: 'cohere/command-r', name: 'Command R', provider: 'Cohere', category: 'chat', supportsStreaming: true },
  { id: 'cohere/command', name: 'Command', provider: 'Cohere', category: 'chat', supportsStreaming: true },
  
  // Amazon Models
  { id: 'amazon/nova-pro', name: 'Nova Pro', provider: 'Amazon', category: 'chat', supportsVision: true, supportsStreaming: true },
  { id: 'amazon/nova-lite', name: 'Nova Lite', provider: 'Amazon', category: 'chat', supportsVision: true, supportsStreaming: true },
  { id: 'amazon/nova-micro', name: 'Nova Micro', provider: 'Amazon', category: 'chat', supportsStreaming: true },
  
  // Qwen Models
  { id: 'qwen/qwen-2.5-72b-instruct', name: 'Qwen 2.5 72B Instruct', provider: 'Qwen', category: 'chat', supportsStreaming: true },
  { id: 'qwen/qwen-2-vl-72b-instruct', name: 'Qwen 2 VL 72B Instruct', provider: 'Qwen', category: 'vision', supportsVision: true, supportsStreaming: true },
  { id: 'qwen/qwq-32b-preview', name: 'QwQ 32B Preview', provider: 'Qwen', category: 'reasoning', supportsStreaming: true },
];

export const IMAGE_GEN_MODELS: AIModel[] = [
  { id: 'gpt-image-1', name: 'GPT Image 1', provider: 'OpenAI', category: 'image-gen', description: 'High quality image generation' },
  { id: 'gpt-image-1-mini', name: 'GPT Image 1 Mini', provider: 'OpenAI', category: 'image-gen', description: 'Fast image generation' },
  { id: 'gemini-2.5-flash-image-preview', name: 'Nano Banana', provider: 'Google', category: 'image-gen', description: 'Google Gemini image generation' },
  { id: 'dall-e-3', name: 'DALL-E 3', provider: 'OpenAI', category: 'image-gen', description: 'DALL-E 3 image generation' },
];

export const TTS_VOICES = [
  'alloy', 'ash', 'ballad', 'coral', 'echo', 'fable', 'nova', 'onyx', 'sage', 'shimmer', 'verse'
];

export const TTS_MODELS: AIModel[] = [
  { id: 'gpt-4o-mini-tts', name: 'GPT-4o Mini TTS', provider: 'OpenAI', category: 'tts' },
  { id: 'gpt-4o-tts', name: 'GPT-4o TTS', provider: 'OpenAI', category: 'tts' },
];

export const TRANSCRIPTION_MODELS: AIModel[] = [
  { id: 'gpt-4o-mini-transcribe', name: 'GPT-4o Mini Transcribe', provider: 'OpenAI', category: 'transcription' },
  { id: 'gpt-4o-transcribe', name: 'GPT-4o Transcribe', provider: 'OpenAI', category: 'transcription' },
  { id: 'gpt-4o-transcribe-diarize', name: 'GPT-4o Transcribe Diarize', provider: 'OpenAI', category: 'transcription', description: 'With speaker detection' },
  { id: 'whisper-1', name: 'Whisper 1', provider: 'OpenAI', category: 'transcription' },
];

// Helper functions
export const getModelsByProvider = (provider: string) => {
  return AI_MODELS.filter(m => m.provider === provider);
};

export const getModelsByCategory = (category: AIModel['category']) => {
  return AI_MODELS.filter(m => m.category === category);
};

export const getVisionModels = () => {
  return AI_MODELS.filter(m => m.supportsVision);
};

export const getStreamingModels = () => {
  return AI_MODELS.filter(m => m.supportsStreaming);
};

export const getAllProviders = () => {
  return [...new Set(AI_MODELS.map(m => m.provider))].sort();
};

export const searchModels = (query: string) => {
  const lowerQuery = query.toLowerCase();
  return AI_MODELS.filter(m => 
    m.name.toLowerCase().includes(lowerQuery) ||
    m.provider.toLowerCase().includes(lowerQuery) ||
    m.id.toLowerCase().includes(lowerQuery)
  );
};
