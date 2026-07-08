/**
 * Qdrant 集合管理模块
 * 
 * 负责创建和管理向量集合（Collection）。
 * 集合是 Qdrant 中存储向量的逻辑单元，类似于关系数据库中的表。
 * 
 * 功能：
 * - 检查集合是否存在
 * - 自动创建集合（如果不存在）
 * - 配置向量维度和距离度量
 * 
 * @module vector-store/collections
 * 
 * @example
 * ```typescript
 * // 确保集合存在
 * await ensureCollection();
 * 
 * // 集合已准备好存储向量
 * ```
 */

import { getQdrantClient } from './qdrant.js';
import { getEmbeddings } from '../embeddings/index.js';

/**
 * 默认集合名称
 * 
 * 所有 RAG 文档向量存储在此集合中。
 * 如果需要多集合管理，可以扩展此模块。
 */
const COLLECTION_NAME = 'rag_documents';

/**
 * 向量维度常量
 * 
 * nomic-embed-text 模型输出 768 维向量。
 * OpenAI 的 text-embedding-3-small 模型输出 1536 维向量。
 * 
 * 注意：向量维度必须与 Embedding 模型的输出维度匹配，
 * 否则会导致存储或检索失败。
 */
const VECTOR_SIZE = 768;

/**
 * 确保集合存在
 * 
 * 检查默认集合是否存在，不存在则创建新集合。
 * 集合配置：
 * - 向量维度：768（nomic-embed-text 模型）
 * - 距离度量：余弦相似度（Cosine）
 * 
 * 为什么选择余弦相似度？
 * - 适用于语义相似度计算
 * - 不受向量长度影响，只关注方向
 * - 是文本嵌入的常用选择
 * 
 * @returns {Promise<void>}
 * 
 * @example
 * ```typescript
 * // 在使用向量存储之前调用
 * await ensureCollection();
 * 
 * // 现在可以安全地添加或查询向量了
 * ```
 */
export async function ensureCollection(): Promise<void> {
  // 获取 Qdrant 客户端
  const client = getQdrantClient();
  
  // 获取 Embedding 实例（用于后续可能的验证）
  const embeddings = getEmbeddings();
  
  // 获取所有现有集合
  const collections = await client.getCollections();
  
  // 检查目标集合是否已存在
  const exists = collections.collections.some(c => c.name === COLLECTION_NAME);
  
  // 如果集合不存在，创建新集合
  if (!exists) {
    await client.createCollection(COLLECTION_NAME, {
      vectors: {
        size: VECTOR_SIZE,      // 向量维度（必须与 Embedding 模型匹配）
        distance: 'Cosine',     // 使用余弦相似度作为距离度量
      },
    });
    
    console.log(`集合 "${COLLECTION_NAME}" 创建成功`);
  }
}

/**
 * 获取默认集合名称
 * 
 * 返回默认的集合名称，用于向量存储操作。
 * 
 * @returns {string} 集合名称 'rag_documents'
 */
export function getDefaultCollectionName(): string {
  return COLLECTION_NAME;
}
