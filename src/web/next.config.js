/**
 * Next.js 配置文件
 * 
 * 该文件定义了 Next.js 应用的配置选项。
 * 
 * 配置说明：
 * - transpilePackages: 允许从父目录导入模块，确保 TypeScript 能正确解析
 *   项目根目录下的模块路径
 * 
 * @module next.config
 */

/** @type {import('next').NextConfig} */
const nextConfig = {
  // 允许从父目录导入模块
  // 当 Next.js 项目位于子目录时，需要此配置来解析父目录的模块
  transpilePackages: ['@/*'],
};

module.exports = nextConfig;
