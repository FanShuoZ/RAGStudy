/**
 * 统一配置模块
 * 
 * 负责从环境变量加载和验证项目配置。
 * 使用 Zod 进行类型安全的配置验证。
 * 
 * @module config
 */

import dotenv from 'dotenv';
import { z } from 'zod';

// 加载 .env 文件中的环境变量
dotenv.config();

/**
 * 配置 schema 定义
 * 
 * 定义所有配置项的类型、默认值和验证规则
 */
const configSchema = z.object({
  /** LLM 提供商，支持 'openai' 或 'ollama'，默认 'ollama' */
  llmProvider: z.enum(['openai', 'ollama']).default('ollama'),
  
  /** OpenAI API 密钥（使用 OpenAI 时必填） */
  openaiApiKey: z.string().optional(),
  
  /** Ollama 服务地址，默认 http://localhost:11434 */
  ollamaBaseUrl: z.string().default('http://localhost:11434'),
  
  /** Qdrant 向量数据库地址，默认 http://localhost:6333 */
  qdrantUrl: z.string().default('http://localhost:6333'),
  
  /** Qdrant API 密钥（可选，用于云服务） */
  qdrantApiKey: z.string().optional(),
  
  /** Embedding 模型名称，默认 'nomic-embed-text' */
  embeddingModel: z.string().default('nomic-embed-text'),
  
  /** 文本分块大小（字符数），默认 500 */
  chunkSize: z.number().default(500),
  
  /** 文本分块重叠大小（字符数），默认 100 */
  chunkOverlap: z.number().default(100),
});

/** 配置类型定义 */
type Config = z.infer<typeof configSchema>;

/** 配置缓存，避免重复解析环境变量 */
let cachedConfig: Config | null = null;

/**
 * 获取项目配置
 * 
 * 从环境变量加载配置，首次调用时解析并缓存。
 * 后续调用直接返回缓存的配置。
 * 
 * @returns {Config} 验证后的配置对象
 * 
 * @example
 * ```typescript
 * const config = getConfig();
 * console.log(config.llmProvider); // 'ollama' 或 'openai'
 * ```
 */
export function getConfig(): Config {
  if (cachedConfig) return cachedConfig;
  
  // 从环境变量解析配置，Zod 会自动验证类型和应用默认值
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
