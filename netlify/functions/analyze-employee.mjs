import { createHash } from 'node:crypto';
import { jsonResponse, loadDotEnv, readJob, saveJob } from './_shared.mjs';

export const config = {
  path: '/api/analyze-employee'
};

function stableJobId(employee = {}) {
  const employeeKey = String(employee.id || employee.employeeNo || employee.name || 'employee')
    .replace(/[^\w-]/g, '-')
    .slice(0, 60);
  const signature = createHash('sha1')
    .update(JSON.stringify({
      id: employee.id,
      employeeNo: employee.employeeNo,
      name: employee.name,
      targetRole: employee.targetRole,
      targetDirection: employee.targetDirection,
      projects: employee.projects || [],
      performanceRecords: employee.performanceRecords || [],
      attendanceRecords: employee.attendanceRecords || [],
      education: employee.education || {},
      learning: employee.learning || {}
    }))
    .digest('hex')
    .slice(0, 12);
  return `employee-${employeeKey}-${signature}`;
}

function isFreshRunningJob(job) {
  if (!job || !['pending', 'running'].includes(job.status)) return false;
  const updatedAt = Date.parse(job.updatedAt || job.startedAt || job.createdAt || '');
  if (!Number.isFinite(updatedAt)) return true;
  return Date.now() - updatedAt < 25 * 60 * 1000;
}

export default async function handler(request) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204 });
  if (request.method !== 'POST') return jsonResponse({ error: 'Method not allowed' }, 405);

  try {
    loadDotEnv();

    if (!process.env.DIFY_API_KEY) {
      return jsonResponse({
        code: 'DIFY_API_KEY_MISSING',
        error: 'Netlify Functions 未读取到 DIFY_API_KEY，请确认环境变量 Scope 包含 Functions，并在保存后重新部署。'
      }, 500);
    }

    const body = await request.json();
    const employee = body.employee || body;
    const force = body.force === true;
    const jobId = force ? crypto.randomUUID() : stableJobId(employee);
    const now = new Date().toISOString();
    const existingJob = await readJob(jobId).catch(() => null);

    if (existingJob?.status === 'succeeded' && !force) {
      return jsonResponse({
        source: existingJob.source || existingJob.analysis?.source || 'dify-workflow',
        status: 'succeeded',
        jobId,
        analysis: existingJob.analysis
      });
    }

    if (isFreshRunningJob(existingJob)) {
      return jsonResponse({
        source: 'dify-workflow',
        status: existingJob.status,
        jobId
      }, 202);
    }

    await saveJob(jobId, {
      status: 'pending',
      employeeName: employee.name || '',
      createdAt: now
    });

    const workerUrl = new URL('/api/analyze-worker', request.url);
    const workerResponse = await fetch(workerUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jobId, employee })
    });

    if (!workerResponse.ok && workerResponse.status !== 202) {
      const text = await workerResponse.text();
      await saveJob(jobId, {
        status: 'failed',
        employeeName: employee.name || '',
        error: `后台分析任务启动失败：${text.slice(0, 300)}`
      });
      return jsonResponse({ error: 'Failed to start analysis job', jobId }, 500);
    }

    return jsonResponse({
      source: 'dify-workflow',
      status: 'pending',
      jobId
    }, 202);
  } catch (error) {
    return jsonResponse({ error: error.message || 'Invalid request' }, 400);
  }
}
