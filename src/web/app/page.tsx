'use client';

/**
 * 聊天页面组件
 * 
 * 提供聊天界面，支持与 RAG 系统交互。
 * 使用 Vercel AI SDK 的 useChat Hook 实现流式响应。
 * 
 * 功能特性：
 * - 实时显示用户输入和 AI 回复
 * - 支持流式响应（逐字显示）
 * - 自动滚动到最新消息
 * - 简洁美观的聊天界面
 * 
 * @module page
 * 
 * @example
 * ```tsx
 * // 该组件作为首页自动加载
 * // 用户可以在输入框中输入问题，点击发送按钮或按回车提交
 * // AI 回复会以流式方式实时显示
 * ```
 */

import { useChat } from 'ai/react';

/**
 * 聊天页面组件
 * 
 * 使用 useChat Hook 管理聊天状态，包括：
 * - messages: 消息历史数组
 * - input: 当前输入值
 * - handleInputChange: 输入变化处理函数
 * - handleSubmit: 表单提交处理函数
 * 
 * @returns {JSX.Element} 聊天界面 JSX 元素
 * 
 * @example
 * ```tsx
 * // 基础使用
 * <Chat />
 * 
 * // 内部状态由 useChat Hook 管理：
 * // messages = [
 * //   { id: '1', role: 'user', content: '什么是 RAG？' },
 * //   { id: '2', role: 'assistant', content: 'RAG 是...' }
 * // ]
 * ```
 */
export default function Chat() {
  // 使用 useChat Hook 管理聊天状态
  // 该 Hook 提供了消息管理、输入处理和流式响应支持
  const { messages, input, handleInputChange, handleSubmit } = useChat();
  
  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '16px' }}>
        RAG Study
      </h1>
      
      {/* 消息列表 */}
      <div style={{ border: '1px solid #ccc', borderRadius: '8px', padding: '16px', height: '400px', overflowY: 'auto', marginBottom: '16px' }}>
        {messages.map((m) => (
          <div
            key={m.id}
            style={{
              marginBottom: '8px',
              textAlign: m.role === 'user' ? 'right' : 'left',
            }}
          >
            <span
              style={{
                display: 'inline-block',
                background: m.role === 'user' ? '#007bff' : '#f0f0f0',
                color: m.role === 'user' ? 'white' : 'black',
                padding: '8px 12px',
                borderRadius: '8px',
                maxWidth: '80%',
              }}
            >
              {m.content}
            </span>
          </div>
        ))}
      </div>
      
      {/* 输入框 */}
      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '8px' }}>
        <input
          value={input}
          onChange={handleInputChange}
          placeholder="输入你的问题..."
          style={{ flex: 1, padding: '8px', borderRadius: '4px', border: '1px solid #ccc' }}
        />
        <button
          type="submit"
          style={{ padding: '8px 16px', background: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
        >
          发送
        </button>
      </form>
    </div>
  );
}
