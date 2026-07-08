# RAG Study

一个基于 TypeScript 的 RAG（检索增强生成）应用，支持多种文档格式、OpenAI/Ollama 双后端、CLI 和 Web UI。

## 功能特性

- **多格式文档支持**: PDF、Markdown、Word (.docx)、代码文件、网页内容
- **双 LLM 后端**: 支持 OpenAI 和 Ollama 本地模型
- **CLI 和 Web UI**: 命令行和浏览器两种交互方式
- **向量搜索**: 使用 Qdrant 进行高效的相似度搜索

## 环境要求

- Node.js >= 18
- Docker（用于运行 Qdrant）
- Ollama（用于本地 LLM）或 OpenAI API Key

## 快速开始

### 1. 克隆并安装

```bash
git clone https://github.com/FanShuoZ/RAGStudy.git
cd RAGStudy
npm install
```

### 2. 启动 Qdrant

```bash
docker-compose up -d
```

### 3. 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 文件，配置你的设置
```

### 4. 导入文档

```bash
# 导入单个文件
npm run ingest -- data/documents/sample.md

# 导入整个目录
npm run ingest -- data/documents/
```

### 5. 使用 CLI 查询

```bash
npm run dev -- query "你的问题"
```

### 6. 或使用 Web UI

```bash
cd src/web && npm run dev
```

然后在浏览器中打开 http://localhost:3000

## CLI 命令

- `rag ingest <path>` - 导入文件或目录
- `rag query <question>` - 查询知识库
  - `-k, --top-k <number>` - 返回结果数量（默认 4）

## 配置说明

| 变量 | 描述 | 默认值 |
|------|------|--------|
| LLM_PROVIDER | LLM 提供商: openai 或 ollama | ollama |
| OPENAI_API_KEY | OpenAI API 密钥 | - |
| OLLAMA_BASE_URL | Ollama 服务地址 | http://localhost:11434 |
| QDRANT_URL | Qdrant 服务地址 | http://localhost:6333 |
| EMBEDDING_MODEL | Embedding 模型名称 | nomic-embed-text |
| CHUNK_SIZE | 文本分块大小 | 500 |
| CHUNK_OVERLAP | 分块重叠大小 | 100 |

## 项目结构

```
RAGStudy/
├── src/
│   ├── core/                    # 核心 RAG 逻辑
│   │   ├── config.ts           # 配置管理
│   │   ├── loaders/            # 文档加载器
│   │   ├── chunking/           # 文本分块
│   │   ├── embeddings/         # Embedding 抽象层
│   │   ├── vector-store/       # 向量数据库
│   │   └── retrieval/          # 检索模块
│   ├── cli/                     # 命令行界面
│   ├── web/                     # Web UI (Next.js)
│   └── scripts/                 # 脚本工具
├── data/                        # 文档存储
├── tests/                       # 测试文件
└── docker-compose.yml           # Qdrant 服务配置
```

## 技术栈

- **框架**: LangChain.js
- **向量数据库**: Qdrant
- **Web UI**: Next.js + Vercel AI SDK
- **Embedding**: OpenAI / Ollama
- **LLM**: OpenAI GPT-4o / Ollama Llama 3.2

## License

MIT
