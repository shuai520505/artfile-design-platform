import fs from 'fs';
import path from 'path';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const ignoreDirs = new Set(['node_modules', 'dist', '.git', '.vscode', '.idea', 'api/dist']);
const exts = new Set(['.ts', '.tsx', '.js', '.jsx', '.html', '.css']);

const mappings = [
  { from: /\bJUMENG PREVIEW\b/g, to: '画档Artfile PREVIEW' },
  { from: /\bJUMENG\b/g, to: '画档Artfile' },
  { from: /\b绘梦文渊\b/g, to: '画档Artfile' },
  { from: /\b绘梦文渊 PREVIEW\b/g, to: '画档Artfile PREVIEW' },
];

function shouldProcess(file) {
  const ext = path.extname(file);
  if (!exts.has(ext)) return false;
  const rel = path.relative(root, file).replace(/\\/g, '/');
  if (rel.startsWith('api/dist') || rel.startsWith('dist/')) return false;
  return true;
}

function walk(dir, files = []) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (!ignoreDirs.has(e.name)) walk(full, files);
    } else {
      if (shouldProcess(full)) files.push(full);
    }
  }
  return files;
}

function replaceInFile(file) {
  const input = fs.readFileSync(file, 'utf8');
  let output = input;
  for (const m of mappings) {
    output = output.replace(m.from, m.to);
  }
  if (output !== input) {
    fs.writeFileSync(file, output, 'utf8');
    return true;
  }
  return false;
}

function main() {
  const targetDirs = [path.join(root, 'src'), path.join(root, 'api', 'src'), path.join(root)];
  let files = [];
  for (const d of targetDirs) {
    if (fs.existsSync(d)) files.push(...walk(d));
  }
  let changed = 0;
  for (const f of files) {
    if (replaceInFile(f)) {
      changed += 1;
      process.stdout.write(`updated: ${path.relative(root, f)}\n`);
    }
  }
  process.stdout.write(`done. files changed: ${changed}\n`);
}

main();
