/**
 * Embedding 抽象层
 * 
 * 提供统一的 Embedding 接口，支持 OpenAI 和 Ollama 两种后端。
 * 根据配置自动选择对应的 Embedding 实现。
 * 
 * @module embeddings
 */

import { Embeddings } from '@langchain/core/embeddings';
import { OpenAIEmbeddings } from '@langchain/openai';
import { OllamaEmbeddings } from '@langchain/ollama';
import { getConfig } from '../config.js';

/**
 * 获取 Embedding 实例
 * 
 * 根据 LLM_PROVIDER 配置返回对应的 Embedding 实例：
 * - 'openai': 使用 OpenAI 的 text-embedding-3-small 模型
 * - 'ollama': 使用本地 Ollama 的 nomic-embed-text 模型
 * 
 * @returns {Embeddings} LangChain Embeddings 实例
 * 
 * @example
 * ```typescript
 * const embeddings = getEmbeddings();
 * const vector = await embeddings.embedQuery('你好世界');
 * console.log(vector.length); // 768 或 1536（取决于模型）
 * ```
 */
export function getEmbeddings(): Embeddings {
  const config = getConfig();
  
  // OpenAI Embedding
  if (config.llmProvider === 'openai') {
    return new OpenAIEmbeddings({
      modelName: config.embeddingModel,  // 使用配置的模型名称
      apiKey: config.openaiApiKey,       // OpenAI API 密钥
    });
  }
  
  // Ollama Embedding（默认）
  return new OllamaEmbeddings({
    model: config.embeddingModel,        // 使用配置的模型名称
    baseUrl: config.ollamaBaseUrl,       // Ollama 服务地址
  });
}
