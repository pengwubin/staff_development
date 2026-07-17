import { analyzeEmployeeLocally } from '../../scripts/database.mjs';
import { callDifyWorkflow } from '../../scripts/dify-client.mjs';
import { jsonResponse, readJob, saveJob } from './_shared.mjs';

export const config = {
  path: '/api/analyze-worker',
  background: true
};

export default async function handler(request) {
  if (request.method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405);

  const { jobId, employee } = await request.json();
  if (!jobId || !employee) return jsonResponse({ error: 'Missing jobId or employee' }, 400);

  const currentJob = await readJob(jobId).catch(() => null);
  if (currentJob?.status === 'succeeded') {
    return jsonResponse({ ok: true, skipped: 'already-succeeded' });
  }
  if (currentJob?.status === 'running' && currentJob.workerRunId) {
    return jsonResponse({ ok: true, skipped: 'already-running' });
  }

  const workerRunId = crypto.randomUUID();
  await saveJob(jobId, {
    status: 'running',
    employeeName: employee.name || '',
    startedAt: currentJob?.startedAt || new Date().toISOString(),
    workerRunId
  });

  try {
    const analysis = await callDifyWorkflow(employee, process.cwd());
    await saveJob(jobId, {
      status: 'succeeded',
      employeeName: employee.name || '',
      source: analysis.source,
      finishedAt: new Date().toISOString(),
      analysis
    });
  } catch (error) {
    const analysis = analyzeEmployeeLocally(employee);
    await saveJob(jobId, {
      status: 'succeeded',
      employeeName: employee.name || '',
      source: analysis.source,
      fallbackReason: error.message,
      finishedAt: new Date().toISOString(),
      analysis: {
        ...analysis,
        fallbackReason: error.message
      }
    });
  }

  return jsonResponse({ ok: true });
}
