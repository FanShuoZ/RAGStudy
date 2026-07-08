# RAG Study 项目搭建计划

## 项目概述

搭建一个基于 TypeScript/Node.js 的 RAG（检索增强生成）应用，支持多种文档格式索引、OpenAI 和 Ollama 双后端切换，提供 CLI 和 Web UI 两种交互方式。

## 技术选型

| 层级 | 选择 | 理由 |
|------|------|------|
| **框架** | LangChain.js | 最完整的 RAG 管道支持，文档加载/分割/检索/生成一站式 |
| **向量数据库** | Qdrant (Docker 自托管) | 性能优秀，TypeScript SDK 完善，支持混合搜索 |
| **Web UI** | Next.js + Vercel AI SDK | 流式响应、React 组件、全栈框架 |
| **PDF 解析** | pdf-parse | 纯 JS，无需系统依赖 |
| **Word 解析** | mammoth | 成熟稳定，.docx → HTML/文本 |
| **网页解析** | cheerio | 服务端 HTML 解析，轻量高效 |
| **Embedding (云端)** | OpenAI text-embedding-3-small | 性价比最高 |
| **Embedding (本地)** | Ollama nomic-embed-text | 免费、快速、质量好 |
| **LLM (云端)** | OpenAI GPT-4o / GPT-4o-mini | 主流选择 |
| **LLM (本地)** | Ollama (Llama 3.3 / Qwen 2.5) | 免费、隐私安全 |

## 项目结构

```
RAGStudy/
├── src/
│   ├── core/                        # 核心 RAG 逻辑
│   │   ├── config.ts                # 统一配置（模型、DB、路径）
│   │   ├── loaders/                 # 文档加载器
│   │   │   ├── index.ts             # 自动检测文件类型并加载
│   │   │   ├── pdf.ts               # PDF 加载
│   │   │   ├── markdown.ts          # Markdown 加载
│   │   │   ├── docx.ts              # Word 文档加载
│   │   │   ├── code.ts              # 代码文件加载
│   │   │   └── web.ts               # 网页内容加载
│   │   ├── chunking/                # 文本分割
│   │   │   └── index.ts             # 分割策略配置
│   │   ├── embeddings/              # Embedding 抽象层
│   │   │   └── index.ts             # OpenAI / Ollama 切换
│   │   ├── vector-store/            # 向量数据库操作
│   │   │   ├── qdrant.ts            # Qdrant 客户端
│   │   │   └── collections.ts       # 集合管理
│   │   └── retrieval/               # 检索逻辑
│   │       ├── retriever.ts         # 基础检索
│   │       └── reranker.ts          # 可选重排序
│   ├── cli/                         # CLI 入口
│   │   └── index.ts                 # 命令行交互
│   ├── web/                         # Web API 路由 (Next.js)
│   │   ├── api/
│   │   │   ├── chat/route.ts        # 聊天接口（流式）
│   │   │   └── ingest/route.ts      # 文档导入接口
│   │   └── page.tsx                 # 聊天 UI
│   └── scripts/
│       └── ingest.ts                # 批量导入脚本
├── data/
│   └── documents/                   # 源文档存放目录
├── docker-compose.yml               # Qdrant 服务
├── package.json
├── tsconfig.json
├── .env.example                     # 环境变量模板
└── README.md                        # 使用说明
```

## 实现步骤

### Phase 1: 项目初始化与基础配置

1. **初始化项目**
   - `npm init -y`
   - 安装 TypeScript、ts-node、ESM 配置
   - 配置 `tsconfig.json`

2. **安装核心依赖**
   ```bash
   # LangChain 核心
   npm install langchain @langchain/core @langchain/openai @langchain/ollama @langchain/community

   # 文档加载
   npm install pdf-parse mammoth cheerio

   # 向量数据库
   npm install @qdrant/js-client-rest

   # CLI
   npm install commander inquirer chalk

   # 工具
   npm install dotenv glob
   ```

3. **创建环境配置**
   - `.env.example` 模板文件
   - `src/core/config.ts` 统一配置管理

4. **启动 Qdrant**
   - 创建 `docker-compose.yml`
   - `docker-compose up -d`

### Phase 2: 核心 RAG 管道

5. **文档加载器** (`src/core/loaders/`)
   - 实现 PDF 加载器（pdf-parse）
   - 实现 Markdown 加载器（fs + marked）
   - 实现 Word 加载器（mammoth）
   - 实现代码文件加载器（原生 fs）
   - 实现网页加载器（cheerio + fetch）
   - 统一入口：根据文件扩展名自动选择加载器

6. **文本分割** (`src/core/chunking/`)
   - 使用 LangChain 的 `RecursiveCharacterTextSplitter`
   - 配置 chunk size: 500 tokens, overlap: 100 tokens
   - 代码文件使用语言感知的分隔符

7. **Embedding 抽象层** (`src/core/embeddings/`)
   - 定义统一接口
   - 实现 OpenAI embedding（text-embedding-3-small）
   - 实现 Ollama embedding（nomic-embed-text）
   - 通过配置切换

8. **向量数据库** (`src/core/vector-store/`)
   - Qdrant 客户端初始化
   - 集合创建/管理
   - 向量插入与查询
   - 元数据过滤支持

9. **检索逻辑** (`src/core/retrieval/`)
   - 基础向量相似度检索
   - 可选：混合检索（向量 + 关键词）
   - 可选：重排序（reranker）

### Phase 3: CLI 工具

10. **CLI 入口** (`src/cli/index.ts`)
    - `rag ingest <path>` — 导入文档/目录
    - `rag query <question>` — 交互式问答
    - `rag list` — 列出已导入的文档
    - `rag delete <id>` — 删除文档
    - 使用 commander 解析命令，inquirer 交互

### Phase 4: Web UI

11. **Next.js 应用** (`src/web/`)
    - 创建 Next.js 项目（App Router）
    - 安装 Vercel AI SDK (`ai`, `@ai-sdk/openai`)
    - 实现聊天 API 路由（流式响应）
    - 实现文档导入 API 路由
    - 聊天界面组件（消息列表、输入框）
    - 文档管理界面（上传、列表、删除）

### Phase 5: 整合与测试

12. **端到端测试**
    - 导入示例 PDF → 查询验证
    - 导入示例 Markdown → 查询验证
    - 导入示例代码 → 查询验证
    - OpenAI / Ollama 双后端切换测试

13. **编写 README**
    - 环境要求
    - 快速开始
    - 配置说明
    - API 文档

## 关键设计决策

### 1. 双后端切换策略
通过 `LLM_PROVIDER` 环境变量控制：
- `openai`：使用 OpenAI API（需要 API Key）
- `ollama`：使用本地 Ollama（需要运行 Ollama 服务）

### 2. 元数据存储
每个向量存储时附带元数据：
```typescript
{
  source: "文件路径",
  page: "页码（PDF）",
  section: "章节标题",
  fileType: "pdf|md|docx|code|web",
  createdAt: "导入时间"
}
```

### 3. 文档去重
基于文件路径 + 内容哈希判断重复导入，避免重复索引。

## 验证方案

1. **CLI 验证**
   ```bash
   # 导入示例文档
   node dist/cli/index.js ingest ./data/documents/sample.pdf
   node dist/cli/index.js ingest ./data/documents/README.md

   # 查询测试
   node dist/cli/index.js query "这个文档的主要内容是什么？"
   ```

2. **Web UI 验证**
   - 启动 Next.js 开发服务器
   - 在浏览器中打开聊天界面
   - 上传文档并提问

3. **双后端验证**
   - 切换 `LLM_PROVIDER=ollama` 测试本地模型
   - 切换 `LLM_PROVIDER=openai` 测试云端模型

## 注意事项

- 首次运行需要下载 Ollama 模型（约 2-4GB）
- Qdrant 需要 Docker 环境
- OpenAI API 需要有效的 API Key 和余额
- 大文件导入可能需要较长时间，建议异步处理
