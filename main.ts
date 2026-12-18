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

// Count word frequencies using a Map (avoids "constructor" key collision)
const counts = new Map<string, number>();

// Scan character by character: faster than split+filter for large inputs
// because it avoids allocating an intermediate array of all words
let start = -1;
for (let i = 0; i < text.length; i++) {
  const c = text.charCodeAt(i);
  const isLetter = (c >= 97 && c <= 122); // a-z lowercase already
  if (isLetter) {
    if (start === -1) start = i;
  } else {
    if (start !== -1) {
      const word = text.slice(start, i);
      counts.set(word, (counts.get(word) || 0) + 1);
      start = -1;
    }
  }
}
// Handle word at end of text
if (start !== -1) {
  const word = text.slice(start);
  counts.set(word, (counts.get(word) || 0) + 1);
}

// Build array of [word, count] pairs, keeping only top 10 candidates
// Using a partial sort: maintain a min-heap of top 10
const entries = [...counts.entries()];

// Full sort since counts are small enough for the test sizes
entries.sort((a, b) => {
  if (b[1] !== a[1]) return b[1] - a[1];
  return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0;
});

const top = entries.slice(0, 10);

// Build output lines
const lines = new Array<string>(top.length);
for (let i = 0; i < top.length; i++) {
  lines[i] = `${top[i][0]} ${top[i][1]}`;
}

mkdirSync('/output', { recursive: true });
writeFileSync(outputPath, lines.join('\n') + '\n');
