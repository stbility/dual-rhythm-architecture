import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const pdfPath = 'tmp/pdfs/theossindex-executive-report.pdf';
const outputDirectory = 'tmp/pdfs/pages';
const textPath = 'tmp/pdfs/theossindex-executive-report.txt';
const snapshotPath = 'tmp/pdfs/theossindex-runtime-snapshot.json';

mkdirSync(outputDirectory, { recursive: true });
const info = execFileSync('pdfinfo', [pdfPath], { encoding: 'utf8' });
const pageCount = Number(info.match(/^Pages:\s+(\d+)$/m)?.[1] ?? 0);
if (pageCount !== 5) throw new Error(`External PDF verification failed: expected 5 pages, received ${pageCount}.`);

execFileSync('pdftotext', [pdfPath, textPath]);
const text = readFileSync(textPath, 'utf8').replace(/\s+/g, ' ');
const snapshot = JSON.parse(readFileSync(snapshotPath, 'utf8'));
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
  `${snapshot.index.theossindex}/100 - ${snapshot.index.riskZone}`,
  snapshot.assessmentId,
  `ER ${snapshot.index.er}`,
  `PR ${snapshot.index.pr}`,
  `RI ${snapshot.index.ri}`,
  `A ${snapshot.index.a}`,
  `Full precision audit value ${snapshot.index.theossindexAudit}`,
  'It is not a productivity tool. It is a system for designing organizational rhythm.',
  'Controlled action instruction',
  'Guidance version 1.0.0',
  '6 months - score 60, RI 75',
  '12 months - score 60, RI 75',
  '24 months - score 100, RI 100',
];
for (const canvasModule of snapshot.canvas.modules) {
  required.push(canvasModule.label, canvasModule.definition, ...canvasModule.observableSignals);
  for (const indicatorId of canvasModule.indicatorIds) {
    const indicator = snapshot.measurement.raw[indicatorId];
    const normalized = snapshot.measurement.normalized[indicatorId];
    if (indicator === undefined || normalized === undefined) throw new Error(`Runtime snapshot is missing ${indicatorId}.`);
  }
}
const missing = required.filter((value) => !text.includes(value));
if (missing.length) throw new Error(`External PDF verification failed: missing text: ${missing.join(', ')}.`);

execFileSync('pdftoppm', ['-png', '-r', '120', pdfPath, join(outputDirectory, 'page')]);
const pages = readdirSync(outputDirectory).filter((name) => /^page-\d+\.png$/.test(name)).toSorted();
if (pages.length !== pageCount) throw new Error(`External PDF verification failed: rendered ${pages.length} PNG files for ${pageCount} pages.`);
for (const page of pages) {
  if (statSync(join(outputDirectory, page)).size < 10_000) throw new Error(`External PDF verification failed: ${page} is unexpectedly small.`);
}

console.log(JSON.stringify({ pdfPath, pageCount, renderedPages: pages, textVerified: required.length }));
