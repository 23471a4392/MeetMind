import { escapeCsvCell } from './security';

export const UTF8_BOM = '\uFEFF';

export function formatCsvWithBom(
  headers: string[],
  rows: Array<Array<string | number>>,
  includeBom = true
): string {
  const headerLine = headers.map(escapeCsvCell).join(',');
  const body = rows.map((row) => row.map(escapeCsvCell).join(','));
  const content = [headerLine, ...body].join('\r\n');
  return includeBom ? `${UTF8_BOM}${content}` : content;
}
