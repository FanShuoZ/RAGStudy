/**
 * 文档加载器统一入口
 * 
 * 根据文件类型自动选择合适的加载器。
 * 支持 PDF、Markdown、Word、代码文件和网页内容。
 * 
 * @module loaders
 */

import path from 'path';
import { Document } from '@langchain/core/documents';
import { loadPdf } from './pdf.js';
import { loadMarkdown } from './markdown.js';
import { loadDocx } from './docx.js';
import { loadCode } from './code.js';
import { loadUrl } from './web.js';

/**
 * 加载文档（统一入口）
 * 
 * 根据文件路径或 URL 自动选择对应的加载器：
 * - HTTP/HTTPS URL → 网页加载器
 * - .pdf → PDF 加载器
 * - .md/.markdown → Markdown 加载器
 * - .docx → Word 加载器
 * - 其他 → 代码文件加载器
 * 
 * @param {string} filePath - 文件路径或 URL 地址
 * @returns {Promise<Document[]>} 文档数组，每个元素包含页面内容和元数据
 * @throws {Error} 当文件类型不支持时抛出错误
 * 
 * @example
 * ```typescript
 * // 加载本地文件
 * const docs = await loadDocument('/path/to/document.pdf');
 * 
 * // 加载网页
 * const webDocs = await loadDocument('https://example.com/article');
 * ```
 */
export async function loadDocument(filePath: string): Promise<Document[]> {
  // 检查是否为 URL（以 http:// 或 https:// 开头）
  if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
    return loadUrl(filePath);
  }
  
  // 获取文件扩展名（转小写）
  const ext = path.extname(filePath).toLowerCase();
  
  // 根据扩展名选择对应的加载器
  switch (ext) {
    case '.pdf':
      return loadPdf(filePath);
    case '.md':
    case '.markdown':
      return loadMarkdown(filePath);
    case '.docx':
      return loadDocx(filePath);
    default:
      // 默认使用代码文件加载器
      return loadCode(filePath);
  }
}

// 导出网页加载器，供需要直接加载 URL 的场景使用
export { loadUrl } from './web.js';
