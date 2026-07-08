/**
 * 向量存储统一入口
 * 
 * 提供向量数据库的核心操作接口。
 * 直接使用 Qdrant 客户端和 Embedding 模型，不依赖 LangChain 社区包。
 * 
 * 功能：
 * - 获取向量存储实例（单例模式）
 * - 添加文档到向量数据库
 * - 相似性搜索
 * - 带过滤条件的搜索
 * - 删除文档
 * 
 * @module vector-store
 * 
 * @example
 * ```typescript
 * // 获取向量存储实例
 * const vectorStore = await getVectorStore();
 * 
 * // 添加文档
 * const ids = await addDocuments([
 *   new Document({ pageContent: '文档内容', metadata: { source: 'file.txt' } })
 * ]);
 * 
 * // 相似性搜索
 * const results = await similaritySearch('查询内容', 5);
 * ```
 */

import { QdrantClient } from '@qdrant/js-client-rest';
import { Document } from '@langchain/core/documents';
import { Embeddings } from '@langchain/core/embeddings';
import { getEmbeddings } from '../embeddings/index.js';
import { getQdrantClient } from './qdrant.js';
import { ensureCollection, getDefaultCollectionName } from './collections.js';
import { v4 as uuidv4 } from 'uuid';

/**
 * 向量存储类
 * 
 * 封装 Qdrant 客户端，提供简化的文档存储和检索接口。
 */
export class VectorStore {
  private client: QdrantClient;
  private embeddings: Embeddings;
  private collectionName: string;

  /**
   * 创建向量存储实例
   * 
   * @param {QdrantClient} client - Qdrant 客户端实例
   * @param {Embeddings} embeddings - Embedding 模型实例
   * @param {string} collectionName - 集合名称
   */
  constructor(client: QdrantClient, embeddings: Embeddings, collectionName: string) {
    this.client = client;
    this.embeddings = embeddings;
    this.collectionName = collectionName;
  }

  /**
   * 添加文档到向量数据库
   * 
   * 将文档列表添加到向量数据库中。
   * 文档会被转换为向量并存储，用于后续的相似性搜索。
   * 
   * @param {Document[]} documents - 要添加的文档列表
   * @returns {Promise<string[]>} 添加的文档 ID 列表
   * 
   * @example
   * ```typescript
   * import { Document } from '@langchain/core/documents';
   * 
   * const docs = [
   *   new Document({
   *     pageContent: '这是一个测试文档',
   *     metadata: { source: 'test.txt', page: 1 }
   *   })
   * ];
   * 
   * const ids = await vectorStore.addDocuments(docs);
   * console.log('添加的文档 ID:', ids);
   * ```
   */
  async addDocuments(documents: Document[]): Promise<string[]> {
    // 提取文档内容用于生成向量
    const texts = documents.map(doc => doc.pageContent);
    
    // 使用 Embedding 模型将文本转换为向量
    const vectors = await this.embeddings.embedDocuments(texts);
    
    // 为每个文档生成唯一 ID
    const ids = documents.map(() => uuidv4());
    
    // 构建 Qdrant 点（points）数据结构
    const points = documents.map((doc, index) => ({
      id: ids[index],
      vector: vectors[index],
      payload: {
        pageContent: doc.pageContent,  // 原始文档内容
        metadata: doc.metadata || {},  // 元数据
      },
    }));
    
    // 批量插入到 Qdrant
    await this.client.upsert(this.collectionName, {
      points,
    });
    
    return ids;
  }

  /**
   * 相似性搜索
   * 
   * 根据查询文本在向量数据库中搜索最相似的文档。
   * 使用余弦相似度计算文档之间的相似性。
   * 
   * @param {string} query - 查询文本
   * @param {number} [k=4] - 返回的最相似文档数量
   * @returns {Promise<Document[]>} 相似文档列表
   * 
   * @example
   * ```typescript
   * // 搜索最相似的 3 个文档
   * const results = await vectorStore.similaritySearch('什么是 RAG？', 3);
   * 
   * results.forEach((doc, i) => {
   *   console.log(`结果 ${i + 1}:`, doc.pageContent);
   * });
   * ```
   */
  async similaritySearch(query: string, k: number = 4): Promise<Document[]> {
    // 将查询文本转换为向量
    const queryVector = await this.embeddings.embedQuery(query);
    
    // 在 Qdrant 中执行相似性搜索
    const searchResult = await this.client.search(this.collectionName, {
      vector: queryVector,
      limit: k,
      with_payload: true,  // 返回文档内容和元数据
    });
    
    // 将 Qdrant 结果转换为 LangChain Document 对象
    return searchResult.map(result => new Document({
      pageContent: result.payload?.pageContent as string || '',
      metadata: (result.payload?.metadata as Record<string, unknown>) || {},
    }));
  }

  /**
   * 带分数的相似性搜索
   * 
   * 返回最相似的文档及其相似度分数。
   * 分数范围：0-1，越大表示越相似。
   * 
   * @param {string} query - 查询文本
   * @param {number} [k=4] - 返回的最相似文档数量
   * @returns {Promise<[Document, number][]>} 文档和分数的元组列表
   * 
   * @example
   * ```typescript
   * // 搜索并获取相似度分数
   * const results = await vectorStore.similaritySearchWithScore('查询内容', 5);
   * 
   * results.forEach(([doc, score]) => {
   *   console.log(`分数: ${score.toFixed(3)}, 内容: ${doc.pageContent.slice(0, 50)}...`);
   * });
   * ```
   */
  async similaritySearchWithScore(query: string, k: number = 4): Promise<[Document, number][]> {
    // 将查询文本转换为向量
    const queryVector = await this.embeddings.embedQuery(query);
    
    // 在 Qdrant 中执行相似性搜索
    const searchResult = await this.client.search(this.collectionName, {
      vector: queryVector,
      limit: k,
      with_payload: true,  // 返回文档内容和元数据
    });
    
    // 将 Qdrant 结果转换为 [Document, score] 元组
    return searchResult.map(result => [
      new Document({
        pageContent: result.payload?.pageContent as string || '',
        metadata: (result.payload?.metadata as Record<string, unknown>) || {},
      }),
      result.score,
    ]);
  }

  /**
   * 带过滤条件的相似性搜索
   * 
   * 在满足元数据过滤条件的文档中进行相似性搜索。
   * 
   * @param {string} query - 查询文本
   * @param {number} k - 返回的最相似文档数量
   * @param {Record<string, unknown>} filter - 元数据过滤条件
   * @returns {Promise<Document[]>} 相似文档列表
   * 
   * @example
   * ```typescript
   * // 只搜索来自特定来源的文档
   * const results = await vectorStore.similaritySearchWithFilter(
   *   '查询内容',
   *   5,
   *   { source: 'document.txt' }
   * );
   * ```
   */
  async similaritySearchWithFilter(
    query: string,
    k: number,
    filter: Record<string, unknown>
  ): Promise<Document[]> {
    // 将查询文本转换为向量
    const queryVector = await this.embeddings.embedQuery(query);
    
    // 构建 Qdrant 过滤条件
    const mustConditions = Object.entries(filter).map(([key, value]) => ({
      key: `metadata.${key}`,
      match: { value },
    }));
    
    // 在 Qdrant 中执行带过滤条件的相似性搜索
    const searchResult = await this.client.search(this.collectionName, {
      vector: queryVector,
      limit: k,
      with_payload: true,
      filter: {
        must: mustConditions,
      },
    });
    
    // 将 Qdrant 结果转换为 LangChain Document 对象
    return searchResult.map(result => new Document({
      pageContent: result.payload?.pageContent as string || '',
      metadata: (result.payload?.metadata as Record<string, unknown>) || {},
    }));
  }

  /**
   * 删除文档
   * 
   * 根据文档 ID 删除向量数据库中的文档。
   * 
   * @param {string[]} ids - 要删除的文档 ID 列表
   * @returns {Promise<void>}
   * 
   * @example
   * ```typescript
   * // 删除指定 ID 的文档
   * await vectorStore.delete(['id1', 'id2']);
   * ```
   */
  async delete(ids: string[]): Promise<void> {
    await this.client.delete(this.collectionName, {
      points: ids,
    });
  }

  /**
   * 获取集合信息
   * 
   * 返回当前集合的详细信息，包括向量数量、配置等。
   * 
   * @returns {Promise<unknown>} 集合信息
   */
  async getCollectionInfo(): Promise<unknown> {
    return this.client.getCollection(this.collectionName);
  }
}

/**
 * 向量存储单例
 * 
 * 缓存已创建的向量存储实例，避免重复初始化。
 * null 表示尚未初始化。
 */
let vectorStore: VectorStore | null = null;

/**
 * 获取向量存储实例
 * 
 * 首次调用时初始化集合和向量存储，后续调用返回缓存的实例。
 * 
 * 初始化流程：
 * 1. 确保集合存在（自动创建如果不存在）
 * 2. 获取 Embedding 模型实例
 * 3. 获取 Qdrant 客户端实例
 * 4. 创建 VectorStore 实例
 * 
 * @returns {Promise<VectorStore>} 向量存储实例
 * 
 * @example
 * ```typescript
 * // 获取向量存储
 * const vectorStore = await getVectorStore();
 * 
 * // 添加文档
 * const docs = [
 *   new Document({ pageContent: '文档内容', metadata: { source: 'file.txt' } })
 * ];
 * const ids = await vectorStore.addDocuments(docs);
 * 
 * // 搜索相似文档
 * const results = await vectorStore.similaritySearch('查询内容', 3);
 * ```
 */
export async function getVectorStore(): Promise<VectorStore> {
  // 如果向量存储已存在，直接返回缓存的实例
  if (vectorStore) return vectorStore;
  
  // 确保集合存在（如果不存在会自动创建）
  await ensureCollection();
  
  // 获取 Embedding 模型实例
  const embeddings = getEmbeddings();
  
  // 获取 Qdrant 客户端实例
  const client = getQdrantClient();
  
  // 获取默认集合名称
  const collectionName = getDefaultCollectionName();
  
  // 创建向量存储实例
  vectorStore = new VectorStore(client, embeddings, collectionName);
  
  return vectorStore;
}

/**
 * 添加文档到向量数据库
 * 
 * 便捷函数，直接调用向量存储的 addDocuments 方法。
 * 
 * @param {Document[]} documents - 要添加的文档列表
 * @returns {Promise<string[]>} 添加的文档 ID 列表
 * 
 * @example
 * ```typescript
 * import { Document } from '@langchain/core/documents';
 * 
 * const docs = [
 *   new Document({
 *     pageContent: '这是一个测试文档',
 *     metadata: { source: 'test.txt', page: 1 }
 *   })
 * ];
 * 
 * const ids = await addDocuments(docs);
 * console.log('添加的文档 ID:', ids);
 * ```
 */
export async function addDocuments(documents: Document[]): Promise<string[]> {
  const vs = await getVectorStore();
  return vs.addDocuments(documents);
}

/**
 * 相似性搜索
 * 
 * 便捷函数，直接调用向量存储的 similaritySearch 方法。
 * 
 * @param {string} query - 查询文本
 * @param {number} [k=4] - 返回的最相似文档数量
 * @returns {Promise<Document[]>} 相似文档列表
 * 
 * @example
 * ```typescript
 * // 搜索最相似的 3 个文档
 * const results = await similaritySearch('什么是 RAG？', 3);
 * 
 * results.forEach((doc, i) => {
 *   console.log(`结果 ${i + 1}:`, doc.pageContent);
 * });
 * ```
 */
export async function similaritySearch(query: string, k: number = 4): Promise<Document[]> {
  const vs = await getVectorStore();
  return vs.similaritySearch(query, k);
}

/**
 * 带分数的相似性搜索
 * 
 * 便捷函数，直接调用向量存储的 similaritySearchWithScore 方法。
 * 
 * @param {string} query - 查询文本
 * @param {number} [k=4] - 返回的最相似文档数量
 * @returns {Promise<[Document, number][]>} 文档和分数的元组列表
 * 
 * @example
 * ```typescript
 * // 搜索并获取相似度分数
 * const results = await similaritySearchWithScore('查询内容', 5);
 * 
 * results.forEach(([doc, score]) => {
 *   console.log(`分数: ${score.toFixed(3)}, 内容: ${doc.pageContent.slice(0, 50)}...`);
 * });
 * ```
 */
export async function similaritySearchWithScore(query: string, k: number = 4): Promise<[Document, number][]> {
  const vs = await getVectorStore();
  return vs.similaritySearchWithScore(query, k);
}

/**
 * 带过滤条件的相似性搜索
 * 
 * 便捷函数，直接调用向量存储的 similaritySearchWithFilter 方法。
 * 
 * @param {string} query - 查询文本
 * @param {number} k - 返回的最相似文档数量
 * @param {Record<string, unknown>} filter - 元数据过滤条件
 * @returns {Promise<Document[]>} 相似文档列表
 * 
 * @example
 * ```typescript
 * // 只搜索来自特定来源的文档
 * const results = await similaritySearchWithFilter(
 *   '查询内容',
 *   5,
 *   { source: 'document.txt' }
 * );
 * ```
 */
export async function similaritySearchWithFilter(
  query: string,
  k: number,
  filter: Record<string, unknown>
): Promise<Document[]> {
  const vs = await getVectorStore();
  return vs.similaritySearchWithFilter(query, k, filter);
}

/**
 * 删除向量存储实例（用于测试或重置）
 * 
 * 清空缓存的向量存储实例，下次调用 getVectorStore() 会重新创建。
 * 主要用于测试环境或需要重新初始化的场景。
 * 
 * @example
 * ```typescript
 * // 重置向量存储
 * resetVectorStore();
 * 
 * // 下次获取会重新初始化
 * const vectorStore = await getVectorStore();
 * ```
 */
export function resetVectorStore(): void {
  vectorStore = null;
}
