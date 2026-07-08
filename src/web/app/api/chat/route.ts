/**
 * 聊天 API 路由
 * 
 * 处理聊天请求，执行 RAG 流程：
 * 1. 从向量数据库检索相关文档
 * 2. 使用 LLM 生成回答
 * 
 * 该路由是 RAG 系统的核心 API，负责：
 * - 接收用户消息
 * - 执行文档检索
 * - 构建上下文
 * - 调用 LLM 生成回答
 * - 返回流式响应
 * 
 * @module api/chat
 * 
 * @example
 * ```typescript
 * // POST 请求示例
 * const response = await fetch('/api/chat', {
 *   method: 'POST',
 *   headers: { 'Content-Type': 'application/json' },
 *   body: JSON.stringify({
 *     messages: [{ role: 'user', content: '什么是 RAG？' }]
 *   })
 * });
 * 
 * // 返回流式响应
 * const reader = response.body.getReader();
 * ```
 */

import { openai } from '@ai-sdk/openai';
import { ollama } from 'ollama-ai-provider';
import { streamText } from 'ai';
import { retrieve } from '../../../../core/retrieval/index.js';
import { getConfig } from '../../../../core/config.js';

/**
 * POST 请求处理函数
 * 
 * 处理来自前端的聊天请求，执行完整的 RAG 流程。
 * 
 * 处理流程：
 * 1. 解析请求体，获取消息历史
 * 2. 提取用户最后一条消息作为查询
 * 3. 使用查询从向量数据库检索相关文档
 * 4. 将检索到的文档作为上下文注入系统提示
 * 5. 调用 LLM 生成流式回答
 * 
 * @param {Request} req - 请求对象，包含 messages 数组
 * @returns {Response} 流式响应，包含 AI 生成的回答
 * 
 * @example
 * ```typescript
 * // 请求格式
 * {
 *   messages: [
 *     { role: 'user', content: '什么是 RAG？' },
 *     { role: 'assistant', content: 'RAG 是...' },
 *     { role: 'user', content: '它有什么优势？' }
 *   ]
 * }
 * 
 * // 响应：流式文本响应
 * ```
 */
export async function POST(req: Request) {
  // 解析请求体，获取消息历史
  const { messages } = await req.json();
  
  // 获取项目配置
  const config = getConfig();
  
  // 获取用户最后一条消息作为查询
  // 使用最后一条消息是因为它代表了用户当前的意图
  const question = messages[messages.length - 1].content;
  
  // 从向量数据库检索相关文档
  // retrieve 函数会执行向量相似性搜索，返回最相关的文档
  const docs = await retrieve(question);
  
  // 将检索到的文档内容拼接为上下文字符串
  // 使用双换行符分隔不同文档，便于 LLM 理解
  const context = docs.map(d => d.pageContent).join('\n\n');
  
  // 根据配置选择 LLM 模型
  // 支持 OpenAI 和 Ollama 两种提供商
  const model = config.llmProvider === 'openai'
    ? openai('gpt-4o-mini')
    : ollama('llama3.2');
  
  // 使用流式响应生成回答
  // streamText 函数会创建一个流式文本生成器
  // 系统提示中注入了检索到的上下文，让 LLM 基于文档回答问题
  const result = streamText({
    model,
    system: `你是一个有用的助手。请根据以下上下文回答问题：\n\n${context}`,
    messages,
  });
  
  // 返回流式响应
  // toDataStreamResponse() 将结果转换为可流式传输的 HTTP 响应
  return result.toDataStreamResponse();
}
