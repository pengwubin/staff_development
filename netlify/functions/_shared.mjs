import { getStore } from '@netlify/blobs';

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
  await store.setJSON(jobId, {
    ...data,
    updatedAt: new Date().toISOString()
  });
}

export async function readJob(jobId) {
  const store = jobStore();
  return store.get(jobId, { type: 'json' });
}
