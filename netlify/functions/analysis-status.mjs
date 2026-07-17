import { jsonResponse, readJob } from './_shared.mjs';

export const config = {
  path: '/api/analysis-status'
};

export default async function handler(request) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204 });
  if (request.method !== 'GET') return jsonResponse({ error: 'Method not allowed' }, 405);

  const url = new URL(request.url);
  const jobId = url.searchParams.get('jobId');
  if (!jobId) return jsonResponse({ error: 'Missing jobId' }, 400);

  const job = await readJob(jobId);
  if (!job) return jsonResponse({ error: 'Job not found' }, 404);

  return jsonResponse({ jobId, ...job });
}
