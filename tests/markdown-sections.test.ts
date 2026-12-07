import { describe, expect, it } from 'vitest';
import {
  countMarkdownHeadings,
  parseMarkdownSections,
} from '../src/utils/markdownSections';

describe('Markdown Section Parser', () => {
  it('parses level-2 sections and counts headings accurately', () => {
    const md = '# Title\n## 1. Summary\nDone.\n## 2. Risks\n- None';
    const blocks = parseMarkdownSections(md);
    expect(blocks).toHaveLength(2);
    expect(blocks[0].heading).toBe('1. Summary');
    expect(countMarkdownHeadings(md)).toBe(3);
  });
});
