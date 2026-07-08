/**
 * 根布局组件
 * 
 * Next.js App Router 的根布局。
 * 定义页面的 HTML 结构和元数据。
 * 
 * 该组件是所有页面的父组件，负责：
 * 1. 设置 HTML 文档结构
 * 2. 定义页面元数据（标题、描述等）
 * 3. 提供全局样式和上下文
 * 
 * @module layout
 * 
 * @example
 * ```tsx
 * // 该组件会自动包裹所有页面组件
 * // 无需手动导入，Next.js 会自动应用
 * ```
 */

import type { Metadata } from 'next';

/**
 * 页面元数据配置
 * 
 * 定义页面的标题和描述，用于 SEO 和浏览器标签
 */
export const metadata: Metadata = {
  title: 'RAG Study',
  description: '基于 RAG 的智能问答系统',
};

/**
 * 根布局组件
 * 
 * @param {Object} props - 组件属性
 * @param {React.ReactNode} props.children - 子组件（页面内容）
 * @returns {JSX.Element} 根布局 JSX 元素
 * 
 * @example
 * ```tsx
 * // 自动应用到所有页面
 * // 页面内容会作为 children 传入
 * <RootLayout>
 *   <Chat />
 * </RootLayout>
 * ```
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
