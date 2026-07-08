/**
 * PDF 文档加载器
 * 
 * 使用 pdf-parse 库解析 PDF 文件，提取文本内容。
 * 将每个页面转换为独立的 Document 对象。
 * 
 * @module loaders/pdf
 */

import { Document } from '@langchain/core/documents';
import fs from 'fs/promises';
import { PDFParse } from 'pdf-parse';

/**
 * 加载 PDF 文件并提取文本
 * 
 * @param {string} filePath - PDF 文件的绝对路径
 * @returns {Promise<Document[]>} 文档数组，每个元素代表 PDF 的一页
 * 
 * @example
 * ```typescript
 * const docs = await loadPdf('/path/to/document.pdf');
 * console.log(docs[0].pageContent); // 第一页的文本内容
 * console.log(docs[0].metadata.page); // 1
 * ```
 */
export async function loadPdf(filePath: string): Promise<Document[]> {
  // 读取 PDF 文件为 Buffer
  const buffer = await fs.readFile(filePath);
  
  // 创建 PDF 解析器实例
  const parser = new PDFParse({ data: buffer });
  
  // 提取文本内容
  const textResult = await parser.getText();
  
  // 释放资源
  await parser.destroy();
  
  // 将每页转换为 Document 对象
  return textResult.pages.map((page, i) => ({
    pageContent: page.text,
    metadata: {
      source: filePath,      // 源文件路径
      page: i + 1,           // 页码（从 1 开始）
      fileType: 'pdf',       // 文件类型标识
    },
  }));
}
