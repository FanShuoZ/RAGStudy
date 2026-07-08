/**
 * RAG Study 命令行界面
 * 
 * 提供文档导入和知识库查询功能。
 * 
 * 命令：
 * - `rag ingest <path>` - 导入文档或目录
 * - `rag query <question>` - 查询知识库
 * 
 * 使用示例：
 * ```bash
 * # 导入文档
 * npx ts-node src/cli/index.ts ingest ./data/documents
 * 
 * # 查询知识库
 * npx ts-node src/cli/index.ts query "什么是 RAG？"
 * 
 * # 查询并指定返回数量
 * npx ts-node src/cli/index.ts query "什么是 RAG？" -k 6
 * ```
 * 
 * @module cli
 */

import { Command } from 'commander';
import { loadDocument } from '../core/loaders/index.js';
import { splitDocuments } from '../core/chunking/index.js';
import { getVectorStore } from '../core/vector-store/index.js';
import { retrieve } from '../core/retrieval/index.js';
import chalk from 'chalk';

// 创建命令行程序实例
const program = new Command();

// 配置程序基本信息
program
  .name('rag')                           // 程序名称，显示在帮助信息中
  .description('RAG Study 命令行工具')   // 程序描述
  .version('1.0.0');                     // 版本号

/**
 * ingest 命令 - 导入文档
 * 
 * 流程：加载文档 → 分块 → 存储到向量数据库
 * 
 * 支持的文件类型：
 * - PDF 文档
 * - Markdown 文档
 * - Word 文档 (.docx)
 * - 代码文件
 * - 网页 (URL)
 * 
 * @param {string} path - 文件或目录路径
 */
program
  .command('ingest')
  .description('导入文档或目录')
  .argument('<path>', '文件或目录路径')
  .action(async (path: string) => {
    try {
      // 第一步：加载文档
      // 根据文件类型自动选择对应的加载器
      console.log(chalk.blue('正在加载文档...'));
      const docs = await loadDocument(path);
      console.log(chalk.gray(`  已加载 ${docs.length} 个文档`));
      
      // 第二步：文本分块
      // 将长文本分割成适合向量化的小块
      console.log(chalk.blue('正在分块...'));
      const splitDocs = await splitDocuments(docs);
      console.log(chalk.gray(`  已分割为 ${splitDocs.length} 个块`));
      
      // 第三步：存储到向量数据库
      // 将文档转换为向量并存储到 Qdrant
      console.log(chalk.blue('正在存储到向量数据库...'));
      const vectorStore = await getVectorStore();
      await vectorStore.addDocuments(splitDocs);
      
      // 完成：显示成功信息
      console.log(chalk.green(`✓ 成功导入 ${splitDocs.length} 个块: ${path}`));
    } catch (error) {
      // 错误处理：显示错误信息并退出
      console.error(chalk.red(`错误: ${error}`));
      process.exit(1);
    }
  });

/**
 * query 命令 - 查询知识库
 * 
 * 流程：向量化查询 → 检索相关文档 → 显示结果
 * 
 * @param {string} question - 要查询的问题
 * @param {Object} options - 命令选项
 * @param {string} options.topK - 返回结果数量，默认 4
 */
program
  .command('query')
  .description('查询知识库')
  .argument('<question>', '要查询的问题')
  .option('-k, --top-k <number>', '返回结果数量', '4')
  .action(async (question: string, options: { topK: string }) => {
    try {
      // 将 topK 参数从字符串转换为数字
      const topK = parseInt(options.topK, 10);
      
      // 执行检索
      // 将查询文本向量化，然后在向量数据库中搜索最相似的文档
      console.log(chalk.blue('正在搜索...'));
      const docs = await retrieve(question, topK);
      
      // 显示搜索结果
      console.log(chalk.green(`\n搜索结果 (共 ${docs.length} 条):\n`));
      
      // 遍历并显示每个结果
      docs.forEach((doc, i) => {
        // 显示结果序号和来源文件
        console.log(chalk.yellow(`[${i + 1}] 来源: ${doc.metadata.source || '未知'}`));
        
        // 显示文档内容（最多 200 字符）
        const content = doc.pageContent.slice(0, 200);
        console.log(`${content}...\n`);
      });
      
      // 如果没有找到结果，给出提示
      if (docs.length === 0) {
        console.log(chalk.gray('未找到相关文档。请确保已导入相关文档。'));
      }
    } catch (error) {
      // 错误处理：显示错误信息并退出
      console.error(chalk.red(`错误: ${error}`));
      process.exit(1);
    }
  });

// 解析命令行参数并执行对应的命令
program.parse();
