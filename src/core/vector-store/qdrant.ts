/**
 * Qdrant 客户端模块
 * 
 * 提供 Qdrant 向量数据库的连接管理。
 * 使用单例模式确保全局只有一个客户端实例。
 * 
 * 功能：
 * - 延迟初始化：首次调用时创建客户端
 * - 单例模式：全局复用同一个客户端实例
 * - 配置驱动：从环境变量读取 Qdrant 连接信息
 * 
 * @module vector-store/qdrant
 * 
 * @example
 * ```typescript
 * // 获取客户端实例
 * const client = getQdrantClient();
 * 
 * // 测试连接
 * const collections = await client.getCollections();
 * console.log('当前集合:', collections);
 * ```
 */

import { QdrantClient } from '@qdrant/js-client-rest';
import { getConfig } from '../config.js';

/**
 * Qdrant 客户端单例
 * 
 * 缓存已创建的客户端实例，避免重复连接。
 * null 表示尚未初始化。
 */
let client: QdrantClient | null = null;

/**
 * 获取 Qdrant 客户端实例
 * 
 * 首次调用时创建客户端并缓存，后续调用直接返回缓存的实例。
 * 
 * 连接配置：
 * - url: Qdrant 服务地址（从环境变量 QDRANT_URL 读取，默认 http://localhost:6333）
 * - apiKey: Qdrant API 密钥（可选，用于云服务认证）
 * 
 * @returns {QdrantClient} Qdrant 客户端实例
 * 
 * @example
 * ```typescript
 * // 获取客户端
 * const client = getQdrantClient();
 * 
 * // 使用客户端进行操作
 * const collections = await client.getCollections();
 * ```
 */
export function getQdrantClient(): QdrantClient {
  // 如果客户端已存在，直接返回缓存的实例
  if (client) return client;
  
  // 从配置中读取 Qdrant 连接信息
  const config = getConfig();
  
  // 创建新的 Qdrant 客户端
  client = new QdrantClient({
    url: config.qdrantUrl,       // Qdrant 服务地址
    apiKey: config.qdrantApiKey, // API 密钥（可选）
  });
  
  return client;
}
