/**
 * Markdown 文档加载器
 * 
 * 读取 Markdown 文件并转换为 Document 对象。
 * 整个文件内容作为一个 Document 返回。
 * 
 * @module loaders/markdown
 */

import { Document } from '@langchain/core/documents';
import fs from 'fs/promises';

/**
 * 加载 Markdown 文件
 * 
 * @param {string} filePath - Markdown 文件的绝对路径
 * @returns {Promise<Document[]>} 文档数组（单个元素，包含整个文件内容）
 * 
 * @example
 * ```typescript
 * const docs = await loadMarkdown('/path/to/readme.md');
 * console.log(docs[0].pageContent); // 文件的完整内容
 * ```
 */
export async function loadMarkdown(filePath: string): Promise<Document[]> {
  // 读取文件内容为 UTF-8 字符串
  const content = await fs.readFile(filePath, 'utf-8');
  
  // 将整个文件作为一个 Document 返回
  return [{
    pageContent: content,
    metadata: {
      source: filePath,        // 源文件路径
      fileType: 'markdown',   // 文件类型标识
    },
  }];
}
