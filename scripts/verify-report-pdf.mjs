import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const pdfPath = 'tmp/pdfs/theossindex-executive-report.pdf';
const outputDirectory = 'tmp/pdfs/pages';
const textPath = 'tmp/pdfs/theossindex-executive-report.txt';

mkdirSync(outputDirectory, { recursive: true });
const info = execFileSync('pdfinfo', [pdfPath], { encoding: 'utf8' });
const pageCount = Number(info.match(/^Pages:\s+(\d+)$/m)?.[1] ?? 0);
if (pageCount !== 5) throw new Error(`External PDF verification failed: expected 5 pages, received ${pageCount}.`);

execFileSync('pdftotext', [pdfPath, textPath]);
const text = readFileSync(textPath, 'utf8').replace(/\s+/g, ' ');
const required = [
  'The Stability Triad Model',
  'Dual-Rhythm Architecture',
  'The OSS Index',
  'Traditional baseline',
  'Dual-Rhythm scenario',
  '3-month structural stabilization',
  '6-month operating rhythm integration',
  '12-month governance consolidation',
  '24-month structural advantage pathway',
  'not a prediction',
  '33/100 - Structural Instability',
  '6 months - score 60, RI 75',
  '12 months - score 60, RI 75',
  '24 months - score 100, RI 100',
];
const missing = required.filter((value) => !text.includes(value));
if (missing.length) throw new Error(`External PDF verification failed: missing text: ${missing.join(', ')}.`);

execFileSync('pdftoppm', ['-png', '-r', '120', pdfPath, join(outputDirectory, 'page')]);
const pages = readdirSync(outputDirectory).filter((name) => /^page-\d+\.png$/.test(name)).toSorted();
if (pages.length !== pageCount) throw new Error(`External PDF verification failed: rendered ${pages.length} PNG files for ${pageCount} pages.`);
for (const page of pages) {
  if (statSync(join(outputDirectory, page)).size < 10_000) throw new Error(`External PDF verification failed: ${page} is unexpectedly small.`);
}

console.log(JSON.stringify({ pdfPath, pageCount, renderedPages: pages, textVerified: required.length }));
