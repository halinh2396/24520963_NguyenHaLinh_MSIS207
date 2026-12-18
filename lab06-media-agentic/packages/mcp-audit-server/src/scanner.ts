import * as fs from 'node:fs/promises';
import * as path from 'node:path';

export interface LeakFinding {
  file: string;
  rule: string;
  line: number;
}

const LEAK_PATTERNS: Array<{ rule: string; regex: RegExp }> = [
  { rule: 'DEAD_HEROKU_URL', regex: /https?:\/\/[a-z0-9-]+\.herokuapp\.com/i },
  { rule: 'DEPRECATED_GRIDFS', regex: /gridfs-stream|multer-gridfs-storage/i },
  { rule: 'DEPRECATED_REACTDOM_RENDER', regex: /ReactDOM\.render\s*\(/ },
  { rule: 'HARDCODED_SECRET_KEY', regex: /(R2_SECRET_ACCESS_KEY|CLOUDINARY_API_SECRET)\s*=\s*['"][^'"]+['"]/ },
];

async function collectFiles(dir: string, extensions: string[]): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const results: string[] = [];

  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name === '.git' || entry.name === 'dist') {
      continue;
    }
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await collectFiles(fullPath, extensions)));
    } else if (extensions.some((ext) => entry.name.endsWith(ext))) {
      results.push(fullPath);
    }
  }
  return results;
}

export async function scanEnvLeaks(targetDir: string): Promise<LeakFinding[]> {
  const files = await collectFiles(targetDir, ['.ts', '.tsx', '.js', '.jsx']);
  const findings: LeakFinding[] = [];

  for (const file of files) {
    const content = await fs.readFile(file, 'utf8');
    const lines = content.split('\n');
    lines.forEach((lineText, idx) => {
      for (const pattern of LEAK_PATTERNS) {
        if (pattern.regex.test(lineText)) {
          findings.push({
            file: path.relative(targetDir, file),
            rule: pattern.rule,
            line: idx + 1,
          });
        }
      }
    });
  }
  return findings;
}

export async function auditWcagButtons(targetDir: string): Promise<LeakFinding[]> {
  const files = await collectFiles(targetDir, ['.tsx', '.jsx']);
  const findings: LeakFinding[] = [];
  const clickableDivRegex = /<div\b[^>]*onClick\s*=/;

  for (const file of files) {
    const content = await fs.readFile(file, 'utf8');
    const lines = content.split('\n');
    lines.forEach((lineText, idx) => {
      if (clickableDivRegex.test(lineText)) {
        findings.push({
          file: path.relative(targetDir, file),
          rule: 'NON_SEMANTIC_CLICKABLE_DIV',
          line: idx + 1,
        });
      }
    });
  }
  return findings;
}
