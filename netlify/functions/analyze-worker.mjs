import { analyzeEmployeeLocally } from '../../scripts/database.mjs';
import { callDifyWorkflow } from '../../scripts/dify-client.mjs';
import { jsonResponse, saveJob } from './_shared.mjs';

export const config = {
  path: '/api/analyze-worker',
  background: true
};

export default async function handler(request) {
  if (request.method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405);

  const { jobId, employee } = await request.json();
  if (!jobId || !employee) return jsonResponse({ error: 'Missing jobId or employee' }, 400);

  await saveJob(jobId, {
    status: 'running',
    employeeName: employee.name || '',
    startedAt: new Date().toISOString()
  });

  try {
    const analysis = await callDifyWorkflow(employee, process.cwd());
    await saveJob(jobId, {
      status: 'succeeded',
      employeeName: employee.name || '',
      source: analysis.source,
      analysis
    });
  } catch (error) {
    const analysis = analyzeEmployeeLocally(employee);
    await saveJob(jobId, {
      status: 'succeeded',
      employeeName: employee.name || '',
      source: analysis.source,
      fallbackReason: error.message,
      analysis: {
        ...analysis,
        fallbackReason: error.message
      }
    });
  }

  return jsonResponse({ ok: true });
}
