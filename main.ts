import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// Get the test ID from argv or discover from /input directory
let id = process.argv[2];
if (!id) {
  const inputDir = '/input';
  const files = readdirSync(inputDir).filter(f => f.endsWith('.in'));
  if (files.length === 0) {
    process.stderr.write('no .in files found in /input\n');
    process.exit(1);
  }
  id = files[0]!.replace(/\.in$/, '');
}

const inputPath = join('/input', `${id}.in`);
const outputPath = join('/output', `${id}.out`);

const text = readFileSync(inputPath, 'utf8');

// Split by any non-letter character (a-z only in this contest)
const words = text.toLowerCase().split(/[^a-z]+/).filter(w => w.length > 0);

// Use Map to avoid the "constructor" key issue with plain objects
const counts = new Map<string, number>();
for (const w of words) {
  counts.set(w, (counts.get(w) || 0) + 1);
}

// Sort by count descending, then word ascending (lexicographic)
const sorted = [...counts.entries()].sort((a, b) => {
  if (b[1] !== a[1]) return b[1] - a[1];
  return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0;
});

// Take top 10
const top = sorted.slice(0, 10);

// Write output
const output = top.map(([word, count]) => `${word} ${count}`).join('\n');
mkdirSync('/output', { recursive: true });
writeFileSync(outputPath, output + '\n');
