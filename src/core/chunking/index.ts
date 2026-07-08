/**
 * 文本分块模块
 * 
 * 将长文本分割成适合向量化的小块。
 * 使用 LangChain 的 RecursiveCharacterTextSplitter 实现智能分块。
 * 
 * @module chunking
 */

import { Document } from '@langchain/core/documents';
import { RecursiveCharacterTextSplitter } from '@langchain/textsplitters';
import { getConfig } from '../config.js';

/**
 * 将文档数组分割成小块
 * 
 * 使用递归字符分割器，按优先级尝试不同的分隔符：
 * 1. 双换行符 (\n\n) - 段落分隔
 * 2. 单换行符 (\n) - 行分隔
 * 3. 空格 - 单词分隔
 * 4. 字符 - 最小单位
 * 
 * @param {Document[]} docs - 待分割的文档数组
 * @returns {Promise<Document[]>} 分割后的文档数组，每个元素包含 chunkIndex 元数据
 * 
 * @example
 * ```typescript
 * const docs = [{ pageContent: '长文本...', metadata: { source: 'file.md' } }];
 * const chunks = await splitDocuments(docs);
 * console.log(chunks.length); // 分割后的块数
 * console.log(chunks[0].metadata.chunkIndex); // 0
 * ```
 */
export async function splitDocuments(docs: Document[]): Promise<Document[]> {
  // 获取配置（chunkSize, chunkOverlap）
  const config = getConfig();

  // 创建文本分割器
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: config.chunkSize,           // 每块的最大字符数
    chunkOverlap: config.chunkOverlap,     // 相邻块之间的重叠字符数
    separators: ['\n\n', '\n', ' ', ''],   // 分隔符优先级
  });

  // 执行分割
  const splitDocs = await splitter.splitDocuments(docs);

  // 为每个块添加 chunkIndex 元数据
  return splitDocs.map(doc => ({
    ...doc,
    metadata: {
      ...doc.metadata,
      chunkIndex: splitDocs.indexOf(doc),  // 块在文档中的序号
    },
  }));
}
