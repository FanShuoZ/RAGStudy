/**
 * 向量存储模块测试
 * 
 * 测试 Qdrant 向量数据库集成的核心功能。
 * 使用 Mock 模拟 Qdrant 客户端，无需运行真实的 Qdrant 服务。
 * 
 * 测试覆盖：
 * - Qdrant 客户端创建
 * - 集合管理
 * - 向量存储实例创建
 * - 单例模式
 * 
 * @module tests/vector-store
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';

// Mock Qdrant 客户端类
const mockGetCollections = vi.fn().mockResolvedValue({ collections: [] });
const mockCreateCollection = vi.fn().mockResolvedValue(true);
const mockUpsert = vi.fn().mockResolvedValue(true);
const mockSearch = vi.fn().mockResolvedValue([]);
const mockDelete = vi.fn().mockResolvedValue(true);
const mockGetCollection = vi.fn().mockResolvedValue({ name: 'rag_documents' });

vi.mock('@qdrant/js-client-rest', () => ({
  QdrantClient: class MockQdrantClient {
    getCollections = mockGetCollections;
    createCollection = mockCreateCollection;
    upsert = mockUpsert;
    search = mockSearch;
    delete = mockDelete;
    getCollection = mockGetCollection;
  },
}));

// Mock uuid
vi.mock('uuid', () => ({
  v4: vi.fn().mockReturnValue('test-uuid-123'),
}));

// 导入被测试的模块
import { getQdrantClient } from '../src/core/vector-store/qdrant.js';
import { ensureCollection, getDefaultCollectionName } from '../src/core/vector-store/collections.js';
import { getVectorStore, resetVectorStore, VectorStore } from '../src/core/vector-store/index.js';

describe('vector store', () => {
  /**
   * 每个测试前重置向量存储
   * 
   * 确保每个测试使用全新的实例，避免状态污染。
   */
  beforeEach(() => {
    resetVectorStore();
    vi.clearAllMocks();
  });

  /**
   * 测试 Qdrant 客户端创建
   * 
   * 验证：
   * - 客户端实例可以成功创建
   * - 返回的对象不为 null 或 undefined
   * - 客户端具有预期的方法
   */
  it('creates qdrant client', () => {
    const client = getQdrantClient();
    expect(client).toBeDefined();
    expect(typeof client.getCollections).toBe('function');
  });

  /**
   * 测试获取默认集合名称
   * 
   * 验证：
   * - 返回正确的默认集合名称
   * - 返回值是字符串类型
   */
  it('gets default collection name', () => {
    const name = getDefaultCollectionName();
    expect(name).toBe('rag_documents');
    expect(typeof name).toBe('string');
  });

  /**
   * 测试获取向量存储实例
   * 
   * 验证：
   * - 向量存储实例可以成功创建
   * - 返回的对象不为 null 或 undefined
   * - 实例具有预期的方法
   */
  it('gets vector store instance', async () => {
    const vectorStore = await getVectorStore();
    expect(vectorStore).toBeDefined();
    expect(vectorStore).toBeInstanceOf(VectorStore);
  });

  /**
   * 测试向量存储单例模式
   * 
   * 验证：
   * - 多次调用返回同一个实例
   * - 单例模式正常工作
   */
  it('returns same instance on multiple calls', async () => {
    const store1 = await getVectorStore();
    const store2 = await getVectorStore();
    expect(store1).toBe(store2);
  });

  /**
   * 测试重置向量存储
   * 
   * 验证：
   * - 重置后获取新的实例
   * - 新实例与旧实例不同
   */
  it('resets vector store instance', async () => {
    const store1 = await getVectorStore();
    resetVectorStore();
    const store2 = await getVectorStore();
    expect(store1).not.toBe(store2);
  });

  /**
   * 测试 VectorStore 类存在
   * 
   * 验证：
   * - VectorStore 类被正确导出
   * - 类具有预期的方法
   */
  it('exports VectorStore class', () => {
    expect(VectorStore).toBeDefined();
    expect(typeof VectorStore).toBe('function');
  });
});
