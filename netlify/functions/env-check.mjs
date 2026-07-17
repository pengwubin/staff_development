import { jsonResponse, loadDotEnv } from './_shared.mjs';

export const config = {
  path: '/api/env-check'
};

function hasValue(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function safeHost(url) {
  try {
    return new URL(url).host;
  } catch {
    return '';
  }
}

function difyTimeoutMs() {
  const configured = Number(process.env.DIFY_TIMEOUT_MS || 900000);
  return Number.isFinite(configured) ? Math.max(configured, 900000) : 900000;
}

export default async function handler(request) {
  if (request.method === 'OPTIONS') return new Response(null, { status: 204 });
  if (request.method !== 'GET') return jsonResponse({ error: 'Method not allowed' }, 405);

  loadDotEnv();

  const apiUrl = process.env.DIFY_API_URL || 'https://api.dify.ai/v1';

  return jsonResponse({
    hasDifyApiKey: hasValue(process.env.DIFY_API_KEY),
    hasDifyApiUrl: hasValue(apiUrl),
    hasDifyWorkflowId: hasValue(process.env.DIFY_WORKFLOW_ID),
    difyApiHost: safeHost(apiUrl),
    responseMode: process.env.DIFY_RESPONSE_MODE || 'streaming',
    timeoutMs: difyTimeoutMs(),
    deployContext: process.env.CONTEXT || '',
    checkedAt: new Date().toISOString()
  });
}
