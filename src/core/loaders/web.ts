/**
 * 网页内容加载器
 * 
 * 使用 cheerio 解析 HTML 页面，提取文本内容。
 * 自动移除 script、style、nav、footer、header 等非内容标签。
 * 
 * @module loaders/web
 */

import { Document } from '@langchain/core/documents';
import * as cheerio from 'cheerio';

/**
 * 加载网页内容
 * 
 * @param {string} url - 网页 URL 地址
 * @returns {Promise<Document[]>} 文档数组（单个元素，包含网页文本内容）
 * 
 * @example
 * ```typescript
 * const docs = await loadUrl('https://example.com/article');
 * console.log(docs[0].pageContent); // 网页的文本内容
 * ```
 */
export async function loadUrl(url: string): Promise<Document[]> {
  // 获取网页 HTML 内容
  const response = await fetch(url);
  const html = await response.text();
  
  // 使用 cheerio 解析 HTML
  const $ = cheerio.load(html);
  
  // 移除非内容标签（脚本、样式、导航、页脚、页头）
  $('script, style, nav, footer, header').remove();
  
  // 提取 body 中的文本，合并多余空白字符
  const text = $('body').text().replace(/\s+/g, ' ').trim();
  
  // 将网页内容作为一个 Document 返回
  return [{
    pageContent: text,
    metadata: {
      source: url,            // 源 URL 地址
      fileType: 'web',       // 文件类型标识
    },
  }];
}
