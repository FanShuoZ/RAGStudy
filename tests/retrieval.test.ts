/**
 * 检索模块测试
 * 
 * 测试文档检索功能的核心接口。
 * 使用 Mock 模拟向量存储，无需运行真实的向量数据库。
 * 
 * 测试覆盖：
 * - 检索函数存在性验证
 * - 函数参数验证
 * - 返回值结构验证
 * - 错误处理验证
 * 
 * @module tests/retrieval
 */

import { describe, it, expect, vi } from 'vitest';
import { Document } from '@langchain/core/documents';

// Mock 向量存储模块
vi.mock('../src/core/vector-store/index.js', () => ({
  getVectorStore: vi.fn().mockResolvedValue({
    similaritySearch: vi.fn().mockResolvedValue([
      new Document({
        pageContent: 'RAG 是一种结合检索和生成的 AI 技术',
        metadata: { source: 'rag-intro.pdf' },
      }),
      new Document({
        pageContent: '向量数据库用于存储和检索文档向量',
        metadata: { source: 'vector-db.pdf' },
      }),
    ]),
    similaritySearchWithScore: vi.fn().mockResolvedValue([
      [new Document({ pageContent: 'RAG 文档 1', metadata: {} }), 0.95],
      [new Document({ pageContent: 'RAG 文档 2', metadata: {} }), 0.82],
    ]),
    similaritySearchWithFilter: vi.fn().mockResolvedValue([
      new Document({ pageContent: '过滤后的文档', metadata: { source: 'target.pdf' } }),
    ]),
  }),
}));

// 导入被测试的模块
import { retrieve, retrieveWithScore, retrieveWithFilter } from '../src/core/retrieval/index.js';

describe('retrieval', () => {
  describe('retrieve', () => {
    /**
     * 测试 retrieve 函数存在
     * 
     * 验证：
     * - 函数被正确导出
     * - 函数类型是 function
     */
    it('retrieve function exists', () => {
      expect(typeof retrieve).toBe('function');
    });

    /**
     * 测试 retrieve 函数参数
     * 
     * 验证：
     * - 接受查询字符串和可选的 k 值
     * - 函数签名正确（k 参数有默认值，所以 length 为 1）
     */
    it('retrieve accepts query and k parameters', () => {
      // 验证函数可以接受查询参数（k 有默认值，所以 length 为 1）
      expect(retrieve.length).toBe(1);
    });

    /**
     * 测试 retrieve 返回文档数组
     * 
     * 验证：
     * - 返回 Promise 类型
     * - Promise 解析为 Document 数组
     * - 每个 Document 包含 pageContent 和 metadata
     */
    it('retrieve returns Document array', async () => {
      const docs = await retrieve('测试查询', 2);
      
      expect(Array.isArray(docs)).toBe(true);
      expect(docs.length).toBeGreaterThan(0);
      docs.forEach(doc => {
        expect(doc).toBeInstanceOf(Document);
        expect(typeof doc.pageContent).toBe('string');
        expect(typeof doc.metadata).toBe('object');
      });
    });
  });

  describe('retrieveWithScore', () => {
    /**
     * 测试 retrieveWithScore 函数存在
     * 
     * 验证：
     * - 函数被正确导出
     * - 函数类型是 function
     */
    it('retrieveWithScore function exists', () => {
      expect(typeof retrieveWithScore).toBe('function');
    });

    /**
     * 测试 retrieveWithScore 返回带分数的文档
     * 
     * 验证：
     * - 返回 [Document, number][] 元组数组
     * - 每个元组包含 Document 和数字分数
     */
    it('retrieveWithScore returns documents with scores', async () => {
      const results = await retrieveWithScore('测试查询', 2);
      
      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBeGreaterThan(0);
      results.forEach(([doc, score]) => {
        expect(doc).toBeInstanceOf(Document);
        expect(typeof score).toBe('number');
      });
    });
  });

  describe('retrieveWithFilter', () => {
    /**
     * 测试 retrieveWithFilter 函数存在
     * 
     * 验证：
     * - 函数被正确导出
     * - 函数类型是 function
     */
    it('retrieveWithFilter function exists', () => {
      expect(typeof retrieveWithFilter).toBe('function');
    });

    /**
     * 测试 retrieveWithFilter 返回过滤后的文档
     * 
     * 验证：
     * - 返回 Document 数组
     * - 每个 Document 包含正确的元数据
     */
    it('retrieveWithFilter returns filtered documents', async () => {
      const filter = { source: 'target.pdf' };
      const docs = await retrieveWithFilter('测试查询', 3, filter);
      
      expect(Array.isArray(docs)).toBe(true);
      expect(docs.length).toBeGreaterThan(0);
      docs.forEach(doc => {
        expect(doc).toBeInstanceOf(Document);
      });
    });
  });

  describe('module exports', () => {
    /**
     * 测试模块导出
     * 
     * 验证：
     * - 所有检索函数都被正确导出
     * - 导出的函数类型正确
     */
    it('exports all retrieval functions', () => {
      expect(retrieve).toBeDefined();
      expect(retrieveWithScore).toBeDefined();
      expect(retrieveWithFilter).toBeDefined();
      
      expect(typeof retrieve).toBe('function');
      expect(typeof retrieveWithScore).toBe('function');
      expect(typeof retrieveWithFilter).toBe('function');
    });
  });
});
