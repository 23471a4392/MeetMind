export interface LintIssue {
  rule: string;
  message: string;
}

export function auditSourceQuality(filename: string, content: string): LintIssue[] {
  const issues: LintIssue[] = [];
  if (/\bdebugger\b/.test(content)) {
    issues.push({ rule: 'no-debugger', message: `Unexpected debugger statement in ${filename}` });
  }
  if (/\bghp_[A-Za-z0-9]{10,}|github_pat_[A-Za-z0-9_]{10,}/.test(content)) {
    issues.push({ rule: 'no-hardcoded-token', message: `Potential token leak in ${filename}` });
  }
  if (filename.endsWith('.ts') || filename.endsWith('.tsx')) {
    if (content.includes(': any') && !filename.includes('node-shims')) {
      issues.push({ rule: 'no-explicit-any', message: `Avoid ': any' annotation in ${filename}` });
    }
  }
  return issues;
}
