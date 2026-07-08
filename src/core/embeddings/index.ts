import { Embeddings } from '@langchain/core/embeddings';
import { OpenAIEmbeddings } from '@langchain/openai';
import { OllamaEmbeddings } from '@langchain/ollama';
import { getConfig } from '../config.js';

export function getEmbeddings(): Embeddings {
  const config = getConfig();
  
  if (config.llmProvider === 'openai') {
    return new OpenAIEmbeddings({
      modelName: config.embeddingModel,
      apiKey: config.openaiApiKey,
    });
  }
  
  return new OllamaEmbeddings({
    model: config.embeddingModel,
    baseUrl: config.ollamaBaseUrl,
  });
}
