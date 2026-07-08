import { describe, it, expect } from 'vitest';
import { loadMarkdown } from '../src/core/loaders/markdown.js';
import { loadCode } from '../src/core/loaders/code.js';
import { loadDocument } from '../src/core/loaders/index.js';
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

  it('loads code files', async () => {
    const testFile = path.join(process.cwd(), 'test-sample.ts');
    await fs.writeFile(testFile, 'export const hello = "world";');
    
    const docs = await loadCode(testFile);
    expect(docs).toHaveLength(1);
    expect(docs[0].pageContent).toContain('hello');
    expect(docs[0].metadata.fileType).toBe('code');
    expect(docs[0].metadata.language).toBe('ts');
    
    await fs.unlink(testFile);
  });

  it('loadDocument dispatches to correct loader', async () => {
    const testFile = path.join(process.cwd(), 'test-sample.md');
    await fs.writeFile(testFile, '# Test Dispatch\n\nContent here.');
    
    const docs = await loadDocument(testFile);
    expect(docs).toHaveLength(1);
    expect(docs[0].metadata.fileType).toBe('markdown');
    
    await fs.unlink(testFile);
  });

  it('loadDocument handles unknown extensions as code', async () => {
    const testFile = path.join(process.cwd(), 'test-sample.xyz');
    await fs.writeFile(testFile, 'Some content');
    
    await expect(loadDocument(testFile)).rejects.toThrow('Unsupported code file extension');
    
    await fs.unlink(testFile);
  });
});
