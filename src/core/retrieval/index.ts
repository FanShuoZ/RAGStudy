/**
 * 检索模块统一入口
 * 
 * 提供文档检索功能的统一接口，是 RAG 流程中检索阶段的核心模块。
 * 
 * 该模块封装了底层的向量存储操作，提供以下检索方式：
 * - 基础检索：根据查询返回最相关的文档
 * - 带分数检索：返回文档及其相似度分数
 * - 带过滤条件检索：按元数据过滤后检索
 * 
 * 使用场景：
 * 1. 问答系统：检索与用户问题相关的文档
 * 2. 对话系统：检索对话历史中的相关上下文
 * 3. 推荐系统：根据用户兴趣检索相关内容
 * 
 * @module retrieval
 * 
 * @example
 * ```typescript
 * import { retrieve, retrieveWithScore, retrieveWithFilter } from './core/retrieval/index.js';
 * 
 * // 基础检索 - 获取最相关的 3 个文档
 * const docs = await retrieve('什么是 RAG？', 3);
 * 
 * // 带分数检索 - 用于过滤低质量结果
 * const scoredDocs = await retrieveWithScore('RAG 的优势');
 * const highQualityDocs = scoredDocs.filter(([_, score]) => score > 0.7);
 * 
 * // 带过滤条件检索 - 从特定来源检索
 * const filteredDocs = await retrieveWithFilter(
 *   '如何实现 RAG',
 *   5,
 *   { source: 'rag-tutorial.pdf' }
 * );
 * ```
 */

// 导出检索相关函数
export { retrieve, retrieveWithScore, retrieveWithFilter } from './retriever.js';
