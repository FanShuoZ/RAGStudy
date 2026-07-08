# RAG Study Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use compose:subagent (recommended) or compose:execute to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a TypeScript RAG application with multi-format document ingestion, OpenAI/Ollama dual-backend, CLI and Web UI.

**Architecture:** LangChain.js for RAG pipeline, Qdrant for vector storage, Next.js for Web UI, Commander for CLI. Core logic in `src/core/` with pluggable loaders, embeddings, and vector store.

**Tech Stack:** TypeScript, LangChain.js, Qdrant, Next.js, Vercel AI SDK, pdf-parse, mammoth, cheerio, commander, inquirer

## Global Constraints

- Node.js >= 18
- TypeScript strict mode
- ESM modules (`"type": "module"` in package.json)
- Environment variables via `.env` (OPENAI_API_KEY, LLM_PROVIDER, QDRANT_URL)
- All code in `src/` directory
- Tests in `tests/` directory

---

### Task 1: Project Scaffolding

**Covers:** Project initialization

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `.env.example`
- Create: `.gitignore`
- Create: `docker-compose.yml`
- Create: `src/core/config.ts`

**Interfaces:**
- Produces: `config` module with `getConfig()` function returning typed config

- [ ] **Step 1: Initialize npm project**

```bash
npm init -y
```

- [ ] **Step 2: Install dev dependencies**

```bash
npm install -D typescript ts-node @types/node @types/fs-extra
```

- [ ] **Step 3: Create tsconfig.json**

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "bundler",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "outDir": "dist",
    "rootDir": "src",
    "declaration": true,
    "resolveJsonModule": true,
    "isolatedModules": true
  },
  "include": ["src/**/*"],
  "exclude": ["node_modules", "dist"]
}
```

- [ ] **Step 4: Update package.json**

```json
{
  "type": "module",
  "scripts": {
    "build": "tsc",
    "dev": "ts-node src/cli/index.ts",
    "start": "node dist/cli/index.js",
    "ingest": "ts-node src/scripts/ingest.ts",
    "web": "next dev"
  }
}
```

- [ ] **Step 5: Create .env.example**

```env
# LLM Provider: openai | ollama
LLM_PROVIDER=ollama

# OpenAI (required if LLM_PROVIDER=openai)
OPENAI_API_KEY=your-api-key-here

# Ollama
OLLAMA_BASE_URL=http://localhost:11434

# Qdrant
QDRANT_URL=http://localhost:6333
QDRANT_API_KEY=

# Embedding model
EMBEDDING_MODEL=nomic-embed-text

# Chunking
CHUNK_SIZE=500
CHUNK_OVERLAP=100
```

- [ ] **Step 6: Create .gitignore**

```
node_modules/
dist/
.env
*.log
.next/
```

- [ ] **Step 7: Create docker-compose.yml**

```yaml
version: '3.8'
services:
  qdrant:
    image: qdrant/qdrant:latest
    ports:
      - "6333:6333"
      - "6334:6334"
    volumes:
      - qdrant_data:/qdrant/storage
    environment:
      - QDRANT__SERVICE__GRPC_PORT=6334

volumes:
  qdrant_data:
```

- [ ] **Step 8: Create src/core/config.ts**

```typescript
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const configSchema = z.object({
  llmProvider: z.enum(['openai', 'ollama']).default('ollama'),
  openaiApiKey: z.string().optional(),
  ollamaBaseUrl: z.string().default('http://localhost:11434'),
  qdrantUrl: z.string().default('http://localhost:6333'),
  qdrantApiKey: z.string().optional(),
  embeddingModel: z.string().default('nomic-embed-text'),
  chunkSize: z.number().default(500),
  chunkOverlap: z.number().default(100),
});

type Config = z.infer<typeof configSchema>;

let cachedConfig: Config | null = null;

export function getConfig(): Config {
  if (cachedConfig) return cachedConfig;
  
  cachedConfig = configSchema.parse({
    llmProvider: process.env.LLM_PROVIDER,
    openaiApiKey: process.env.OPENAI_API_KEY,
    ollamaBaseUrl: process.env.OLLAMA_BASE_URL,
    qdrantUrl: process.env.QDRANT_URL,
    qdrantApiKey: process.env.QDRANT_API_KEY,
    embeddingModel: process.env.EMBEDDING_MODEL,
    chunkSize: process.env.CHUNK_SIZE ? Number(process.env.CHUNK_SIZE) : undefined,
    chunkOverlap: process.env.CHUNK_OVERLAP ? Number(process.env.CHUNK_OVERLAP) : undefined,
  });
  
  return cachedConfig;
}
```

- [ ] **Step 9: Install zod**

```bash
npm install zod dotenv
```

- [ ] **Step 10: Create data/documents directory**

```bash
mkdir -p data/documents
```

- [ ] **Step 11: Verify config loads**

```bash
npx ts-node -e "import { getConfig } from './src/core/config.js'; console.log(getConfig());"
```

Expected: Config object printed with defaults

- [ ] **Step 12: Commit**

```bash
git init
git add .
git commit -m "feat: project scaffolding with config, docker, and typescript setup"
```

---

### Task 2: Document Loaders

**Covers:** PDF, Markdown, Word, Code, Web content loading

**Files:**
- Create: `src/core/loaders/pdf.ts`
- Create: `src/core/loaders/markdown.ts`
- Create: `src/core/loaders/docx.ts`
- Create: `src/core/loaders/code.ts`
- Create: `src/core/loaders/web.ts`
- Create: `src/core/loaders/index.ts`
- Create: `tests/loaders.test.ts`

**Interfaces:**
- Produces: `loadDocument(filePath: string): Promise<Document[]>` function
- Produces: `loadUrl(url: string): Promise<Document[]>` function

- [ ] **Step 1: Install loader dependencies**

```bash
npm install pdf-parse mammoth cheerio langchain @langchain/core
```

- [ ] **Step 2: Create src/core/loaders/pdf.ts**

```typescript
import { Document } from '@langchain/core/documents';
import fs from 'fs/promises';
import pdf from 'pdf-parse';

export async function loadPdf(filePath: string): Promise<Document[]> {
  const buffer = await fs.readFile(filePath);
  const data = await pdf(buffer);
  
  return data.text.split('\n\n').filter(Boolean).map((page, i) => ({
    pageContent: page,
    metadata: {
      source: filePath,
      page: i + 1,
      fileType: 'pdf',
    },
  }));
}
```

- [ ] **Step 3: Create src/core/loaders/markdown.ts**

```typescript
import { Document } from '@langchain/core/documents';
import fs from 'fs/promises';

export async function loadMarkdown(filePath: string): Promise<Document[]> {
  const content = await fs.readFile(filePath, 'utf-8');
  
  return [{
    pageContent: content,
    metadata: {
      source: filePath,
      fileType: 'markdown',
    },
  }];
}
```

- [ ] **Step 4: Create src/core/loaders/docx.ts**

```typescript
import { Document } from '@langchain/core/documents';
import mammoth from 'mammoth';
import fs from 'fs/promises';

export async function loadDocx(filePath: string): Promise<Document[]> {
  const buffer = await fs.readFile(filePath);
  const result = await mammoth.extractRawText({ buffer });
  
  return [{
    pageContent: result.value,
    metadata: {
      source: filePath,
      fileType: 'docx',
    },
  }];
}
```

- [ ] **Step 5: Create src/core/loaders/code.ts**

```typescript
import { Document } from '@langchain/core/documents';
import fs from 'fs/promises';
import path from 'path';

const CODE_EXTENSIONS = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.py', '.java', '.go', '.rs',
  '.cpp', '.c', '.h', '.cs', '.rb', '.php', '.swift', '.kt',
]);

export async function loadCode(filePath: string): Promise<Document[]> {
  const ext = path.extname(filePath);
  if (!CODE_EXTENSIONS.has(ext)) {
    throw new Error(`Unsupported code file extension: ${ext}`);
  }
  
  const content = await fs.readFile(filePath, 'utf-8');
  
  return [{
    pageContent: content,
    metadata: {
      source: filePath,
      fileType: 'code',
      language: ext.slice(1),
    },
  }];
}
```

- [ ] **Step 6: Create src/core/loaders/web.ts**

```typescript
import { Document } from '@langchain/core/documents';
import * as cheerio from 'cheerio';

export async function loadUrl(url: string): Promise<Document[]> {
  const response = await fetch(url);
  const html = await response.text();
  
  const $ = cheerio.load(html);
  $('script, style, nav, footer, header').remove();
  
  const text = $('body').text().replace(/\s+/g, ' ').trim();
  
  return [{
    pageContent: text,
    metadata: {
      source: url,
      fileType: 'web',
    },
  }];
}
```

- [ ] **Step 7: Create src/core/loaders/index.ts**

```typescript
import path from 'path';
import { Document } from '@langchain/core/documents';
import { loadPdf } from './pdf.js';
import { loadMarkdown } from './markdown.js';
import { loadDocx } from './docx.js';
import { loadCode } from './code.js';
import { loadUrl } from './web.js';

export async function loadDocument(filePath: string): Promise<Document[]> {
  if (filePath.startsWith('http://') || filePath.startsWith('https://')) {
    return loadUrl(filePath);
  }
  
  const ext = path.extname(filePath).toLowerCase();
  
  switch (ext) {
    case '.pdf':
      return loadPdf(filePath);
    case '.md':
    case '.markdown':
      return loadMarkdown(filePath);
    case '.docx':
      return loadDocx(filePath);
    default:
      return loadCode(filePath);
  }
}

export { loadUrl } from './web.js';
```

- [ ] **Step 8: Create tests/loaders.test.ts**

```typescript
import { describe, it, expect } from 'vitest';
import { loadMarkdown } from '../src/core/loaders/markdown.js';
import fs from 'fs/promises';
import path from 'path';

describe('loaders', () => {
  it('loads markdown files', async () => {
    const testFile = path.join(process.cwd(), 'test-sample.md');
    await fs.writeFile(testFile, '# Hello\n\nThis is a test.');
    
    const docs = await loadMarkdown(testFile);
    expect(docs).toHaveLength(1);
    expect(docs[0].pageContent).toContain('Hello');
    expect(docs[0].metadata.fileType).toBe('markdown');
    
    await fs.unlink(testFile);
  });
});
```

- [ ] **Step 9: Install vitest and run tests**

```bash
npm install -D vitest
npx vitest run tests/loaders.test.ts
```

Expected: 1 test passed

- [ ] **Step 10: Commit**

```bash
git add .
git commit -m "feat: document loaders for pdf, markdown, docx, code, and web"
```

---

### Task 3: Text Chunking

**Covers:** Text splitting with configurable chunk size and overlap

**Files:**
- Create: `src/core/chunking/index.ts`
- Create: `tests/chunking.test.ts`

**Interfaces:**
- Consumes: `getConfig()` from Task 1
- Produces: `splitDocuments(docs: Document[]): Promise<Document[]>` function

- [ ] **Step 1: Install langchain text splitters**

```bash
npm install langchain
```

- [ ] **Step 2: Create src/core/chunking/index.ts**

```typescript
import { Document } from '@langchain/core/documents';
import { RecursiveCharacterTextSplitter } from 'langchain/text_splitter';
import { getConfig } from '../config.js';

export async function splitDocuments(docs: Document[]): Promise<Document[]> {
  const config = getConfig();
  
  const splitter = new RecursiveCharacterTextSplitter({
    chunkSize: config.chunkSize,
    chunkOverlap: config.chunkOverlap,
    separators: ['\n\n', '\n', ' ', ''],
  });
  
  const splitDocs = await splitter.splitDocuments(docs);
  
  return splitDocs.map(doc => ({
    ...doc,
    metadata: {
      ...doc.metadata,
      chunkIndex: splitDocs.indexOf(doc),
    },
  }));
}
```

- [ ] **Step 3: Create tests/chunking.test.ts**

```typescript
import { describe, it, expect } from 'vitest';
import { splitDocuments } from '../src/core/chunking/index.js';
import { Document } from '@langchain/core/documents';

describe('chunking', () => {
  it('splits large documents into chunks', async () => {
    const longText = 'word '.repeat(1000);
    const docs = [{ pageContent: longText, metadata: { source: 'test' } }];
    
    const split = await splitDocuments(docs);
    expect(split.length).toBeGreaterThan(1);
    expect(split[0].metadata.chunkIndex).toBe(0);
  });
});
```

- [ ] **Step 4: Run tests**

```bash
npx vitest run tests/chunking.test.ts
```

Expected: 1 test passed

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: text chunking with configurable size and overlap"
```

---

### Task 4: Embedding Abstraction

**Covers:** OpenAI and Ollama embedding support

**Files:**
- Create: `src/core/embeddings/index.ts`
- Create: `tests/embeddings.test.ts`

**Interfaces:**
- Consumes: `getConfig()` from Task 1
- Produces: `getEmbeddings(): Embeddings` function returning LangChain Embeddings instance

- [ ] **Step 1: Install embedding dependencies**

```bash
npm install @langchain/openai @langchain/ollama
```

- [ ] **Step 2: Create src/core/embeddings/index.ts**

```typescript
import { Embeddings } from '@langchain/core/embeddings';
import { OpenAIEmbeddings } from '@langchain/openai';
import { OllamaEmbeddings } from '@langchain/ollama';
import { getConfig } from '../config.js';

export function getEmbeddings(): Embeddings {
  const config = getConfig();
  
  if (config.llmProvider === 'openai') {
    return new OpenAIEmbeddings({
      modelName: config.embeddingModel,
      apiKey: config.openaiApiKey,
    });
  }
  
  return new OllamaEmbeddings({
    model: config.embeddingModel,
    baseUrl: config.ollamaBaseUrl,
  });
}
```

- [ ] **Step 3: Create tests/embeddings.test.ts**

```typescript
import { describe, it, expect } from 'vitest';
import { getEmbeddings } from '../src/core/embeddings/index.js';

describe('embeddings', () => {
  it('returns embeddings instance based on config', () => {
    const embeddings = getEmbeddings();
    expect(embeddings).toBeDefined();
    expect(typeof embeddings.embedQuery).toBe('function');
  });
});
```

- [ ] **Step 4: Run tests**

```bash
npx vitest run tests/embeddings.test.ts
```

Expected: 1 test passed

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: embedding abstraction for OpenAI and Ollama"
```

---

### Task 5: Vector Store (Qdrant)

**Covers:** Qdrant integration for vector storage and retrieval

**Files:**
- Create: `src/core/vector-store/qdrant.ts`
- Create: `src/core/vector-store/collections.ts`
- Create: `src/core/vector-store/index.ts`
- Create: `tests/vector-store.test.ts`

**Interfaces:**
- Consumes: `getConfig()` from Task 1, `getEmbeddings()` from Task 4
- Produces: `getVectorStore(): QdrantVectorStore` function
- Produces: `ensureCollection(name: string): Promise<void>` function

- [ ] **Step 1: Install Qdrant client**

```bash
npm install @qdrant/js-client-rest @langchain/community
```

- [ ] **Step 2: Create src/core/vector-store/qdrant.ts**

```typescript
import { QdrantClient } from '@qdrant/js-client-rest';
import { getConfig } from '../config.js';

let client: QdrantClient | null = null;

export function getQdrantClient(): QdrantClient {
  if (client) return client;
  
  const config = getConfig();
  client = new QdrantClient({
    url: config.qdrantUrl,
    apiKey: config.qdrantApiKey,
  });
  
  return client;
}
```

- [ ] **Step 3: Create src/core/vector-store/collections.ts**

```typescript
import { getQdrantClient } from './qdrant.js';
import { getEmbeddings } from '../embeddings/index.js';

const COLLECTION_NAME = 'rag_documents';

export async function ensureCollection(): Promise<void> {
  const client = getQdrantClient();
  const embeddings = getEmbeddings();
  
  const collections = await client.getCollections();
  const exists = collections.collections.some(c => c.name === COLLECTION_NAME);
  
  if (!exists) {
    const vectorSize = 768; // nomic-embed-text dimension
    
    await client.createCollection(COLLECTION_NAME, {
      vectors: {
        size: vectorSize,
        distance: 'Cosine',
      },
    });
  }
}
```

- [ ] **Step 4: Create src/core/vector-store/index.ts**

```typescript
import { QdrantVectorStore } from '@langchain/community/vectorstores/qdrant';
import { getEmbeddings } from '../embeddings/index.js';
import { getQdrantClient } from './qdrant.js';
import { ensureCollection } from './collections.js';

let vectorStore: QdrantVectorStore | null = null;

export async function getVectorStore(): Promise<QdrantVectorStore> {
  if (vectorStore) return vectorStore;
  
  await ensureCollection();
  
  const embeddings = getEmbeddings();
  const client = getQdrantClient();
  
  vectorStore = new QdrantVectorStore(client, embeddings, {
    collectionName: 'rag_documents',
  });
  
  return vectorStore;
}
```

- [ ] **Step 5: Create tests/vector-store.test.ts**

```typescript
import { describe, it, expect } from 'vitest';
import { getQdrantClient } from '../src/core/vector-store/qdrant.js';

describe('vector store', () => {
  it('creates qdrant client', () => {
    const client = getQdrantClient();
    expect(client).toBeDefined();
  });
});
```

- [ ] **Step 6: Run tests**

```bash
npx vitest run tests/vector-store.test.ts
```

Expected: 1 test passed

- [ ] **Step 7: Commit**

```bash
git add .
git commit -m "feat: Qdrant vector store integration"
```

---

### Task 6: Retrieval Logic

**Covers:** Document retrieval from vector store

**Files:**
- Create: `src/core/retrieval/retriever.ts`
- Create: `src/core/retrieval/index.ts`
- Create: `tests/retrieval.test.ts`

**Interfaces:**
- Consumes: `getVectorStore()` from Task 5
- Produces: `retrieve(query: string, k?: number): Promise<Document[]>` function

- [ ] **Step 1: Create src/core/retrieval/retriever.ts**

```typescript
import { Document } from '@langchain/core/documents';
import { getVectorStore } from '../vector-store/index.js';

export async function retrieve(query: string, k: number = 4): Promise<Document[]> {
  const vectorStore = await getVectorStore();
  const retriever = vectorStore.asRetriever({
    searchKwargs: { k },
  });
  
  return retriever.invoke(query);
}
```

- [ ] **Step 2: Create src/core/retrieval/index.ts**

```typescript
export { retrieve } from './retriever.js';
```

- [ ] **Step 3: Create tests/retrieval.test.ts**

```typescript
import { describe, it, expect } from 'vitest';
import { retrieve } from '../src/core/retrieval/index.js';

describe('retrieval', () => {
  it('retrieve function exists', () => {
    expect(typeof retrieve).toBe('function');
  });
});
```

- [ ] **Step 4: Run tests**

```bash
npx vitest run tests/retrieval.test.ts
```

Expected: 1 test passed

- [ ] **Step 5: Commit**

```bash
git add .
git commit -m "feat: retrieval logic with configurable top-k"
```

---

### Task 7: Ingest Script

**Covers:** Batch document ingestion pipeline

**Files:**
- Create: `src/scripts/ingest.ts`

**Interfaces:**
- Consumes: `loadDocument()` from Task 2, `splitDocuments()` from Task 3, `getVectorStore()` from Task 5

- [ ] **Step 1: Create src/scripts/ingest.ts**

```typescript
import { loadDocument } from '../core/loaders/index.js';
import { splitDocuments } from '../core/chunking/index.js';
import { getVectorStore } from '../core/vector-store/index.js';
import fs from 'fs/promises';
import path from 'path';

async function ingestFile(filePath: string): Promise<number> {
  console.log(`Loading: ${filePath}`);
  const docs = await loadDocument(filePath);
  
  console.log(`Splitting into chunks...`);
  const splitDocs = await splitDocuments(docs);
  
  console.log(`Storing ${splitDocs.length} chunks...`);
  const vectorStore = await getVectorStore();
  await vectorStore.addDocuments(splitDocs);
  
  return splitDocs.length;
}

async function ingestDirectory(dirPath: string): Promise<number> {
  const entries = await fs.readdir(dirPath, { withFileTypes: true });
  let totalChunks = 0;
  
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isFile()) {
      totalChunks += await ingestFile(fullPath);
    }
  }
  
  return totalChunks;
}

async function main() {
  const target = process.argv[2];
  
  if (!target) {
    console.error('Usage: ts-node src/scripts/ingest.ts <file-or-directory>');
    process.exit(1);
  }
  
  const stat = await fs.stat(target);
  const totalChunks = stat.isDirectory()
    ? await ingestDirectory(target)
    : await ingestFile(target);
  
  console.log(`Done! Ingested ${totalChunks} chunks.`);
}

main().catch(console.error);
```

- [ ] **Step 2: Test with a sample file**

Create `data/documents/sample.md`:
```markdown
# Sample Document

This is a test document for RAG ingestion.

## Section 1

The quick brown fox jumps over the lazy dog.

## Section 2

Lorem ipsum dolor sit amet, consectetur adipiscing elit.
```

Run:
```bash
npx ts-node src/scripts/ingest.ts data/documents/sample.md
```

Expected: "Done! Ingested N chunks."

- [ ] **Step 3: Commit**

```bash
git add .
git commit -m "feat: batch ingestion script for documents"
```

---

### Task 8: CLI Interface

**Covers:** Command-line interface for RAG operations

**Files:**
- Create: `src/cli/index.ts`

**Interfaces:**
- Consumes: `loadDocument()` from Task 2, `splitDocuments()` from Task 3, `getVectorStore()` from Task 5, `retrieve()` from Task 6

- [ ] **Step 1: Install CLI dependencies**

```bash
npm install commander inquirer chalk
```

- [ ] **Step 2: Create src/cli/index.ts**

```typescript
import { Command } from 'commander';
import { loadDocument } from '../core/loaders/index.js';
import { splitDocuments } from '../core/chunking/index.js';
import { getVectorStore } from '../core/vector-store/index.js';
import { retrieve } from '../core/retrieval/index.js';
import chalk from 'chalk';

const program = new Command();

program
  .name('rag')
  .description('RAG Study CLI')
  .version('1.0.0');

program
  .command('ingest')
  .description('Ingest a document or directory')
  .argument('<path>', 'File or directory path')
  .action(async (path: string) => {
    try {
      console.log(chalk.blue('Loading document...'));
      const docs = await loadDocument(path);
      
      console.log(chalk.blue('Splitting into chunks...'));
      const splitDocs = await splitDocuments(docs);
      
      console.log(chalk.blue('Storing in vector database...'));
      const vectorStore = await getVectorStore();
      await vectorStore.addDocuments(splitDocs);
      
      console.log(chalk.green(`✓ Ingested ${splitDocs.length} chunks from ${path}`));
    } catch (error) {
      console.error(chalk.red(`Error: ${error}`));
      process.exit(1);
    }
  });

program
  .command('query')
  .description('Query the knowledge base')
  .argument('<question>', 'Question to ask')
  .option('-k, --top-k <number>', 'Number of results', '4')
  .action(async (question: string, options: { topK: string }) => {
    try {
      console.log(chalk.blue('Searching...'));
      const docs = await retrieve(question, parseInt(options.topK));
      
      console.log(chalk.green('\nResults:\n'));
      docs.forEach((doc, i) => {
        console.log(chalk.yellow(`[${i + 1}] ${doc.metadata.source}`));
        console.log(doc.pageContent.slice(0, 200) + '...\n');
      });
    } catch (error) {
      console.error(chalk.red(`Error: ${error}`));
      process.exit(1);
    }
  });

program.parse();
```

- [ ] **Step 3: Test CLI**

```bash
npx ts-node src/cli/index.ts --help
npx ts-node src/cli/index.ts ingest data/documents/sample.md
npx ts-node src/cli/index.ts query "What is the sample document about?"
```

Expected: CLI shows help, ingests file, returns search results

- [ ] **Step 4: Commit**

```bash
git add .
git commit -m "feat: CLI interface with ingest and query commands"
```

---

### Task 9: Next.js Web UI

**Covers:** Web interface for chat and document management

**Files:**
- Create: `src/web/app/layout.tsx`
- Create: `src/web/app/page.tsx`
- Create: `src/web/app/api/chat/route.ts`
- Create: `src/web/app/api/ingest/route.ts`

**Interfaces:**
- Consumes: All core modules from Tasks 1-6

- [ ] **Step 1: Initialize Next.js**

```bash
npx create-next-app@latest src/web --typescript --app --no-tailwind --no-eslint --no-src-dir
```

- [ ] **Step 2: Install AI SDK**

```bash
cd src/web && npm install ai @ai-sdk/openai @ai-sdk/ollama
```

- [ ] **Step 3: Create src/web/app/api/chat/route.ts**

```typescript
import { openai } from '@ai-sdk/openai';
import { ollama } from 'ollama-ai-provider';
import { streamText } from 'ai';
import { retrieve } from '../../../core/retrieval/index.js';
import { getConfig } from '../../../core/config.js';

export async function POST(req: Request) {
  const { messages } = await req.json();
  const config = getConfig();
  
  const question = messages[messages.length - 1].content;
  const docs = await retrieve(question);
  const context = docs.map(d => d.pageContent).join('\n\n');
  
  const model = config.llmProvider === 'openai'
    ? openai('gpt-4o-mini')
    : ollama('llama3.2');
  
  const result = streamText({
    model,
    system: `You are a helpful assistant. Use the following context to answer questions:\n\n${context}`,
    messages,
  });
  
  return result.toDataStreamResponse();
}
```

- [ ] **Step 4: Create src/web/app/page.tsx**

```typescript
'use client';

import { useChat } from 'ai/react';

export default function Chat() {
  const { messages, input, handleInputChange, handleSubmit } = useChat();
  
  return (
    <div className="max-w-2xl mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">RAG Study</h1>
      
      <div className="border rounded-lg p-4 h-96 overflow-y-auto mb-4">
        {messages.map((m) => (
          <div key={m.id} className={`mb-2 ${m.role === 'user' ? 'text-right' : ''}`}>
            <span className="inline-block bg-gray-100 rounded px-2 py-1">
              {m.content}
            </span>
          </div>
        ))}
      </div>
      
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          value={input}
          onChange={handleInputChange}
          placeholder="Ask a question..."
          className="flex-1 border rounded px-2 py-1"
        />
        <button type="submit" className="bg-blue-500 text-white px-4 py-1 rounded">
          Send
        </button>
      </form>
    </div>
  );
}
```

- [ ] **Step 5: Test web UI**

```bash
cd src/web && npm run dev
```

Open http://localhost:3000 and test chat interface

- [ ] **Step 6: Commit**

```bash
git add .
git commit -m "feat: Next.js web UI with chat interface"
```

---

### Task 10: Documentation

**Covers:** README and setup instructions

**Files:**
- Create: `README.md`

- [ ] **Step 1: Create README.md**

```markdown
# RAG Study

A TypeScript RAG (Retrieval-Augmented Generation) application with multi-format document support.

## Features

- **Multi-format ingestion**: PDF, Markdown, Word (.docx), code files, web content
- **Dual LLM backend**: OpenAI and Ollama support
- **CLI and Web UI**: Command-line and browser interfaces
- **Vector search**: Qdrant for efficient similarity search

## Prerequisites

- Node.js >= 18
- Docker (for Qdrant)
- Ollama (for local LLM) or OpenAI API key

## Quick Start

1. **Clone and install**

```bash
git clone <repo-url>
cd rag-study
npm install
```

2. **Start Qdrant**

```bash
docker-compose up -d
```

3. **Configure environment**

```bash
cp .env.example .env
# Edit .env with your settings
```

4. **Ingest documents**

```bash
npm run ingest -- data/documents/
```

5. **Query via CLI**

```bash
npm run dev -- query "Your question here"
```

6. **Or use Web UI**

```bash
cd src/web && npm run dev
```

## CLI Commands

- `rag ingest <path>` - Ingest file or directory
- `rag query <question>` - Search knowledge base

## Configuration

| Variable | Description | Default |
|----------|-------------|---------|
| LLM_PROVIDER | openai or ollama | ollama |
| OPENAI_API_KEY | OpenAI API key | - |
| OLLAMA_BASE_URL | Ollama server URL | http://localhost:11434 |
| QDRANT_URL | Qdrant server URL | http://localhost:6333 |
| EMBEDDING_MODEL | Embedding model name | nomic-embed-text |

## License

MIT
```

- [ ] **Step 2: Commit**

```bash
git add .
git commit -m "docs: add README with setup instructions"
```

---

## Verification

After all tasks complete, run end-to-end verification:

```bash
# 1. Start services
docker-compose up -d

# 2. Ingest sample document
npm run ingest -- data/documents/sample.md

# 3. Query via CLI
npm run dev -- query "What is this document about?"

# 4. Start web UI
cd src/web && npm run dev

# 5. Open browser and test chat
```

Expected: All commands succeed, chat returns relevant answers.
