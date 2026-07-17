import { getStore } from '@netlify/blobs';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export const jsonHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store'
};

export function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: jsonHeaders });
}

export function jobStore() {
  return getStore('employee-analysis-jobs');
}

export async function saveJob(jobId, data) {
  const store = jobStore();
  const current = await store.get(jobId, { type: 'json' }).catch(() => null);
  await store.setJSON(jobId, {
    ...(current || {}),
    ...data,
    updatedAt: new Date().toISOString()
  });
}

export async function readJob(jobId) {
  const store = jobStore();
  return store.get(jobId, { type: 'json' });
}

export function loadDotEnv(root = process.cwd()) {
  const file = join(root, '.env');
  if (!existsSync(file)) return;

  const content = readFileSync(file, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const index = trimmed.indexOf('=');
    if (index < 1) continue;

    const key = trimmed.slice(0, index).trim();
    const value = trimmed.slice(index + 1).trim().replace(/^['"]|['"]$/g, '');
    if (!process.env[key]) process.env[key] = value;
  }
}
