#!/usr/bin/env node

import { readFileSync, writeFileSync } from 'node:fs';

const UNITS =  ({ latency: 'ms', throughput: 'ops/s' });
const DECIMALS = { latency: 6, throughput: 2 };

function toIdentity(benchName, taskName) {
  const [suiteName = '', ...rest] = benchName.split('>').map((part) => part.trim());
  const component = suiteName.replace(/\s+benchmarks?$/, '') || suiteName;
  return [component, ...rest.filter(Boolean), taskName].filter(Boolean).join(' · ');
}

function toEntry(identity, kind, stats) {
  const value = Number(stats.mean.toFixed(DECIMALS[kind]));
  if (!Number.isFinite(value)) {
    throw new Error(`${identity} (${kind}): mean is not a finite number`);
  }
  return {
    name: `${identity} · ${kind}`,
    unit: UNITS[kind],
    value,
    extra: `±${Number(stats.moe.toFixed(DECIMALS[kind]))} ${UNITS[kind]} (rme ${stats.rme.toFixed(2)}%, n=${stats.samplesCount})`,
  };
}

function transform(report) {
  const entries = [];
  for (const file of report.testResults ?? []) {
    for (const assertion of file.assertionResults ?? []) {
      for (const bench of assertion.benchmarks ?? []) {
        for (const task of bench.tasks ?? []) {
          const identity = toIdentity(bench.name ?? '', task.name ?? '');
          for (const kind of  (Object.keys(UNITS))) {
            const stats = task[kind];
            if (!stats || typeof stats.mean !== 'number') continue;
            entries.push(toEntry(identity, kind, stats));
          }
        }
      }
    }
  }
  return entries;
}

function validate(entries) {
  if (entries.length === 0) {
    throw new Error('no benchmark entries found — did vitest bench change its JSON schema?');
  }
  for (const entry of entries) {
    if (!entry.name || typeof entry.name !== 'string') throw new Error(`bad name: ${JSON.stringify(entry)}`);
    if (!(entry.unit in { ms: 1, 'ops/s': 1 }) || typeof entry.unit !== 'string') {
      throw new Error(`bad unit on ${entry.name}: ${entry.unit}`);
    }
    if (typeof entry.value !== 'number' || !Number.isFinite(entry.value)) {
      throw new Error(`bad value on ${entry.name}: ${entry.value}`);
    }
  }
}

const [inputPath = 'bench.json', outputPath = 'bench-report.json'] = process.argv.slice(2);
const report = JSON.parse(readFileSync(inputPath, 'utf8'));
const entries = transform(report);
validate(entries);
writeFileSync(outputPath, `${JSON.stringify(entries, null, 2)}\n`);
console.log(`bench-report: ${entries.length} entries written to ${outputPath}`);
for (const entry of entries) {
  console.log(`  ${entry.name} = ${entry.value} ${entry.unit} ${entry.extra}`);
}
