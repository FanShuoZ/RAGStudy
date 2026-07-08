import { describe, it, expect } from 'vitest';
import { getEmbeddings } from '../src/core/embeddings/index.js';

describe('embeddings', () => {
  it('returns embeddings instance based on config', () => {
    const embeddings = getEmbeddings();
    expect(embeddings).toBeDefined();
    expect(typeof embeddings.embedQuery).toBe('function');
  });
});
