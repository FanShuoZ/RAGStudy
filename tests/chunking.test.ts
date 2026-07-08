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
