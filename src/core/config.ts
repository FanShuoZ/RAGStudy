import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const configSchema = z.object({
  llmProvider: z.enum(['openai', 'ollama']).default('ollama'),
  openaiApiKey: z.string().optional(),
  ollamaBaseUrl: z.string().default('http://localhost:11434'),
  qdrantUrl: z.string().default('http://localhost:6333'),
  qdrantApiKey: z.string().optional(),
  embeddingModel: z.string().default('nomic-embed-text'),
  chunkSize: z.number().default(500),
  chunkOverlap: z.number().default(100),
});

type Config = z.infer<typeof configSchema>;

let cachedConfig: Config | null = null;

export function getConfig(): Config {
  if (cachedConfig) return cachedConfig;
  
  cachedConfig = configSchema.parse({
    llmProvider: process.env.LLM_PROVIDER,
    openaiApiKey: process.env.OPENAI_API_KEY,
    ollamaBaseUrl: process.env.OLLAMA_BASE_URL,
    qdrantUrl: process.env.QDRANT_URL,
    qdrantApiKey: process.env.QDRANT_API_KEY,
    embeddingModel: process.env.EMBEDDING_MODEL,
    chunkSize: process.env.CHUNK_SIZE ? Number(process.env.CHUNK_SIZE) : undefined,
    chunkOverlap: process.env.CHUNK_OVERLAP ? Number(process.env.CHUNK_OVERLAP) : undefined,
  });
  
  return cachedConfig;
}
