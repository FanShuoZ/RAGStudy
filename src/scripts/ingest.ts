/**
 * 文档导入脚本
 * 
 * 将本地文件或目录导入到向量数据库中。
 * 支持单文件导入和批量目录导入。
 * 
 * 使用方法：
 * ```bash
 * npx ts-node src/scripts/ingest.ts <file-or-directory>
 * ```
 * 
 * @module scripts/ingest
 */

import { loadDocument } from '../core/loaders/index.js';
import { splitDocuments } from '../core/chunking/index.js';
import { getVectorStore } from '../core/vector-store/index.js';
import fs from 'fs/promises';
import path from 'path';

/**
 * 导入单个文件
 * 
 * 流程：加载文档 → 分块 → 存储到向量数据库
 * 
 * @param {string} filePath - 文件路径
 * @returns {Promise<number>} 导入的块数量
 * 
 * @example
 * ```typescript
 * const chunkCount = await ingestFile('/path/to/document.md');
 * console.log(`导入了 ${chunkCount} 个块`);
 * ```
 */
async function ingestFile(filePath: string): Promise<number> {
  console.log(`正在加载: ${filePath}`);
  const docs = await loadDocument(filePath);
  
  console.log(`正在分块...`);
  const splitDocs = await splitDocuments(docs);
  
  console.log(`正在存储 ${splitDocs.length} 个块...`);
  const vectorStore = await getVectorStore();
  await vectorStore.addDocuments(splitDocs);
  
  return splitDocs.length;
}

/**
 * 导入目录中的所有文件
 * 
 * 遍历目录，对每个文件调用 ingestFile。
 * 
 * @param {string} dirPath - 目录路径
 * @returns {Promise<number>} 总共导入的块数量
 * 
 * @example
 * ```typescript
 * const total = await ingestDirectory('./data/documents');
 * console.log(`总共导入了 ${total} 个块`);
 * ```
 */
async function ingestDirectory(dirPath: string): Promise<number> {
  // 读取目录内容
  const entries = await fs.readdir(dirPath, { withFileTypes: true });
  let totalChunks = 0;
  
  // 遍历每个文件
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isFile()) {
      totalChunks += await ingestFile(fullPath);
    }
  }
  
  return totalChunks;
}

/**
 * 主函数
 * 
 * 解析命令行参数，执行导入操作。
 */
async function main() {
  const target = process.argv[2];
  
  if (!target) {
    console.error('用法: ts-node src/scripts/ingest.ts <file-or-directory>');
    process.exit(1);
  }
  
  // 判断是文件还是目录
  const stat = await fs.stat(target);
  const totalChunks = stat.isDirectory()
    ? await ingestDirectory(target)
    : await ingestFile(target);
  
  console.log(`完成！共导入 ${totalChunks} 个块。`);
}

main().catch(console.error);
