/**
 * 代码文件加载器
 * 
 * 支持多种编程语言的源代码文件加载。
 * 将整个文件内容作为单个 Document 返回。
 * 
 * @module loaders/code
 */

import { Document } from '@langchain/core/documents';
import fs from 'fs/promises';
import path from 'path';

/**
 * 支持的代码文件扩展名集合
 * 
 * 包含 TypeScript, JavaScript, Python, Java, Go, Rust,
 * C/C++, C#, Ruby, PHP, Swift, Kotlin 等语言
 */
const CODE_EXTENSIONS = new Set([
  '.ts', '.tsx',     // TypeScript
  '.js', '.jsx',     // JavaScript
  '.py',             // Python
  '.java',           // Java
  '.go',             // Go
  '.rs',             // Rust
  '.cpp', '.c', '.h', // C/C++
  '.cs',             // C#
  '.rb',             // Ruby
  '.php',            // PHP
  '.swift',          // Swift
  '.kt',             // Kotlin
]);

/**
 * 加载代码文件
 * 
 * @param {string} filePath - 代码文件的绝对路径
 * @returns {Promise<Document[]>} 文档数组（单个元素，包含源代码内容）
 * @throws {Error} 当文件扩展名不支持时抛出错误
 * 
 * @example
 * ```typescript
 * const docs = await loadCode('/path/to/index.ts');
 * console.log(docs[0].pageContent); // TypeScript 源代码
 * console.log(docs[0].metadata.language); // 'ts'
 * ```
 */
export async function loadCode(filePath: string): Promise<Document[]> {
  // 检查文件扩展名是否支持
  const ext = path.extname(filePath);
  if (!CODE_EXTENSIONS.has(ext)) {
    throw new Error(`不支持的代码文件类型: ${ext}`);
  }
  
  // 读取文件内容
  const content = await fs.readFile(filePath, 'utf-8');
  
  // 将代码文件作为一个 Document 返回
  return [{
    pageContent: content,
    metadata: {
      source: filePath,                    // 源文件路径
      fileType: 'code',                   // 文件类型标识
      language: ext.slice(1),             // 编程语言（去掉点号）
    },
  }];
}
