/**
 * Word 文档加载器
 * 
 * 使用 mammoth 库解析 .docx 文件，提取纯文本内容。
 * 将整个文档内容转换为单个 Document 对象。
 * 
 * @module loaders/docx
 */

import { Document } from '@langchain/core/documents';
import mammoth from 'mammoth';
import fs from 'fs/promises';

/**
 * 加载 Word (.docx) 文件
 * 
 * @param {string} filePath - Word 文件的绝对路径
 * @returns {Promise<Document[]>} 文档数组（单个元素，包含文档文本内容）
 * 
 * @example
 * ```typescript
 * const docs = await loadDocx('/path/to/document.docx');
 * console.log(docs[0].pageContent); // 文档的纯文本内容
 * ```
 */
export async function loadDocx(filePath: string): Promise<Document[]> {
  // 读取文件为 Buffer
  const buffer = await fs.readFile(filePath);
  
  // 使用 mammoth 提取纯文本（忽略格式）
  const result = await mammoth.extractRawText({ buffer });
  
  // 将整个文档作为一个 Document 返回
  return [{
    pageContent: result.value,
    metadata: {
      source: filePath,      // 源文件路径
      fileType: 'docx',     // 文件类型标识
    },
  }];
}
