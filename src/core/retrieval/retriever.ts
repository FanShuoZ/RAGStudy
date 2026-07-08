/**
 * 文档检索器模块
 * 
 * 提供基于向量相似度的文档检索功能。
 * 根据用户查询找到最相关的文档片段，用于 RAG 流程中的上下文生成。
 * 
 * 核心功能：
 * - 基础检索：根据查询返回最相关的文档
 * - 带分数检索：返回文档及其相似度分数
 * - 带过滤条件检索：按元数据过滤后检索
 * 
 * 检索原理：
 * 1. 将用户查询文本转换为向量（Embedding）
 * 2. 在向量数据库中执行相似性搜索
 * 3. 返回最相似的文档列表
 * 
 * @module retrieval/retriever
 * 
 * @example
 * ```typescript
 * // 基础检索
 * const docs = await retrieve('什么是 RAG？');
 * console.log(`找到 ${docs.length} 个相关文档`);
 * 
 * // 带分数检索
 * const scoredDocs = await retrieveWithScore('RAG 的优势');
 * scoredDocs.forEach(([doc, score]) => {
 *   console.log(`分数: ${score.toFixed(3)}, 内容: ${doc.pageContent.slice(0, 50)}...`);
 * });
 * ```
 */

import { Document } from '@langchain/core/documents';
import { getVectorStore } from '../vector-store/index.js';

/**
 * 检索相关文档
 * 
 * 将查询文本向量化，然后在向量数据库中搜索最相似的文档。
 * 返回的文档按相似度降序排列（最相关的在前）。
 * 
 * 工作流程：
 * 1. 获取向量存储实例（自动初始化如果尚未创建）
 * 2. 将查询文本转换为向量
 * 3. 在向量数据库中执行相似性搜索
 * 4. 返回 top-k 最相似的文档
 * 
 * @param {string} query - 用户查询文本，将被转换为向量进行搜索
 * @param {number} k - 返回的最大文档数量，默认 4
 * @returns {Promise<Document[]>} 相关文档数组，按相似度降序排列
 * 
 * @throws {Error} 当向量数据库连接失败时抛出异常
 * 
 * @example
 * ```typescript
 * // 检索与查询相关的文档
 * const docs = await retrieve('什么是 RAG？');
 * 
 * docs.forEach(doc => {
 *   console.log('文档内容:', doc.pageContent);
 *   console.log('来源:', doc.metadata.source);
 * });
 * ```
 */
export async function retrieve(query: string, k: number = 4): Promise<Document[]> {
  // 获取向量存储实例（使用单例模式）
  const vectorStore = await getVectorStore();
  
  // 直接调用向量存储的 similaritySearch 方法
  // 该方法会自动将查询文本转换为向量并执行搜索
  return vectorStore.similaritySearch(query, k);
}

/**
 * 带分数的文档检索
 * 
 * 与 retrieve 类似，但返回每个文档的相似度分数。
 * 分数范围通常为 0-1，越大表示越相似（具体范围取决于向量空间配置）。
 * 
 * 使用场景：
 * - 需要根据分数过滤低质量结果
 * - 需要展示相似度给用户
 * - 需要基于分数进行后续处理（如阈值过滤）
 * 
 * @param {string} query - 用户查询文本
 * @param {number} k - 返回的最大文档数量，默认 4
 * @returns {Promise<[Document, number][]>} 文档和分数的元组列表
 * 
 * @example
 * ```typescript
 * // 检索并获取相似度分数
 * const results = await retrieveWithScore('RAG 的优势', 5);
 * 
 * results.forEach(([doc, score]) => {
 *   console.log(`分数: ${score.toFixed(3)}`);
 *   console.log(`内容: ${doc.pageContent.slice(0, 100)}...`);
 * });
 * 
 * // 只保留分数大于 0.5 的结果
 * const highScoreResults = results.filter(([_, score]) => score > 0.5);
 * ```
 */
export async function retrieveWithScore(query: string, k: number = 4): Promise<[Document, number][]> {
  // 获取向量存储实例
  const vectorStore = await getVectorStore();
  
  // 调用带分数的相似性搜索方法
  return vectorStore.similaritySearchWithScore(query, k);
}

/**
 * 带过滤条件的文档检索
 * 
 * 在满足元数据过滤条件的文档中进行相似性搜索。
 * 用于从特定来源或具有特定属性的文档中检索。
 * 
 * 过滤条件格式：
 * - key: 元数据字段名（如 'source', 'type'）
 * - value: 要匹配的值（支持字符串、数字等）
 * 
 * @param {string} query - 用户查询文本
 * @param {number} k - 返回的最大文档数量
 * @param {Record<string, unknown>} filter - 元数据过滤条件
 * @returns {Promise<Document[]>} 过滤后的相似文档列表
 * 
 * @example
 * ```typescript
 * // 只搜索来自特定文件的文档
 * const docs = await retrieveWithFilter(
 *   '什么是向量数据库？',
 *   3,
 *   { source: 'database-guide.pdf' }
 * );
 * 
 * // 只搜索特定类型的文档
 * const codeDocs = await retrieveWithFilter(
 *   '如何连接数据库',
 *   5,
 *   { type: 'code' }
 * );
 * ```
 */
export async function retrieveWithFilter(
  query: string,
  k: number,
  filter: Record<string, unknown>
): Promise<Document[]> {
  // 获取向量存储实例
  const vectorStore = await getVectorStore();
  
  // 调用带过滤条件的相似性搜索方法
  return vectorStore.similaritySearchWithFilter(query, k, filter);
}
