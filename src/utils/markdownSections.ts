export interface MarkdownSectionBlock {
  heading: string;
  body: string;
}

export function parseMarkdownSections(markdown: string): MarkdownSectionBlock[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: MarkdownSectionBlock[] = [];
  let currentHeading = '';
  let buffer: string[] = [];

  for (const line of lines) {
    const match = line.match(/^##\s+(.+)$/);
    if (match) {
      if (currentHeading) {
        blocks.push({ heading: currentHeading, body: buffer.join('\n').trim() });
      }
      currentHeading = match[1].trim();
      buffer = [];
    } else if (currentHeading) {
      buffer.push(line);
    }
  }
  if (currentHeading) {
    blocks.push({ heading: currentHeading, body: buffer.join('\n').trim() });
  }
  return blocks;
}

export function countMarkdownHeadings(markdown: string): number {
  return markdown.split('\n').filter((l) => /^#{1,3}\s+/.test(l)).length;
}
