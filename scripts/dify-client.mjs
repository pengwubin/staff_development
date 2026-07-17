import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const dimensionMeta = {
  professional: { label: '专业能力', icon: '◇', color: '#0f766e' },
  delivery: { label: '项目交付', icon: '▣', color: '#2563eb' },
  collaboration: { label: '沟通协作', icon: '◎', color: '#d97706' },
  learning: { label: '学习成长', icon: '△', color: '#7c3aed' },
  business: { label: '业务理解', icon: '◈', color: '#be123c' },
  execution: { label: '执行稳定性', icon: '✓', color: '#15803d' }
};

const dimensionOrder = Object.keys(dimensionMeta);

function loadDotEnv(root) {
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

function config(root) {
  loadDotEnv(root);
  const configuredTimeoutMs = Number(process.env.DIFY_TIMEOUT_MS || 900000);
  return {
    apiKey: process.env.DIFY_API_KEY || '',
    apiUrl: (process.env.DIFY_API_URL || 'https://api.dify.ai/v1').replace(/\/+$/, ''),
    workflowId: process.env.DIFY_WORKFLOW_ID || '',
    userPrefix: process.env.DIFY_USER || 'employee-growth-demo',
    analysisMode: process.env.DIFY_ANALYSIS_MODE || 'demo',
    operatorRole: process.env.DIFY_OPERATOR_ROLE || 'HRBP',
    timeoutMs: Number.isFinite(configuredTimeoutMs) ? Math.max(configuredTimeoutMs, 900000) : 900000,
    responseMode: process.env.DIFY_RESPONSE_MODE || 'streaming'
  };
}

function compactObject(input) {
  return Object.fromEntries(Object.entries(input).filter(([, value]) => {
    if (value === undefined || value === null) return false;
    if (typeof value === 'string' && value.trim() === '') return false;
    return true;
  }));
}

function sanitizeEmployeeForDify(employee = {}) {
  return compactObject({
    id: employee.id,
    employeeNo: employee.employeeNo,
    name: employee.name,
    company: employee.company,
    department: employee.department,
    subDepartment: employee.subDepartment,
    role: employee.role,
    level: employee.level,
    status: employee.status,
    hireDate: employee.hireDate,
    tenure: employee.tenure,
    location: employee.location,
    employmentType: employee.employmentType,
    targetDirection: employee.targetDirection,
    targetRole: employee.targetRole,
    basicTags: employee.basicTags || [],
    projects: employee.projects || [],
    performanceRecords: employee.performanceRecords || [],
    attendanceRecords: employee.attendanceRecords || [],
    education: employee.education || {},
    learning: employee.learning || {}
  });
}

function safeUserId(prefix, employee = {}) {
  const source = String(employee.id || employee.employeeNo || employee.name || 'employee');
  return `${prefix}-${source}`.replace(/[^\w-]/g, '-').slice(0, 80);
}

function stripJsonFence(text) {
  return String(text || '')
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
}

function parseAnalysis(raw) {
  if (!raw) throw new Error('Dify 未返回 analysis 输出变量');
  if (typeof raw === 'object') return raw;
  const text = stripJsonFence(raw);
  try {
    return JSON.parse(text);
  } catch {
    const start = text.indexOf('{');
    const end = text.lastIndexOf('}');
    if (start >= 0 && end > start) return JSON.parse(text.slice(start, end + 1));
    throw new Error('Dify analysis 不是合法 JSON');
  }
}

function parseJsonLike(text) {
  if (typeof text !== 'string') return null;
  const trimmed = stripJsonFence(text);
  if (!trimmed || !/^[\[{]/.test(trimmed)) return null;
  try {
    return JSON.parse(trimmed);
  } catch {
    return null;
  }
}

function sanitizeInternalRefs(text) {
  return String(text || '')
    .replace(/[（(]?\b(?:p|pf|att)-\d+\b[）)]?/gi, '')
    .replace(/[（(]?\be-\d+-(?:edu|learn)\b[）)]?/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/（\s*）|\(\s*\)/g, '')
    .trim();
}

function firstSentence(text) {
  return sanitizeInternalRefs(String(text || '').split(/[。；;.!?？]/)[0]);
}

function sourceRefText(item) {
  if (!item || typeof item !== 'object' || (!item.sourceType && !item.sourceId)) return '';
  const sourceTypeMap = {
    project: '项目',
    performance: '绩效',
    attendance: '考勤',
    learning: '学习',
    education: '教育'
  };
  const label = sourceTypeMap[item.sourceType] || item.sourceType || '证据';
  return `${label}证据：${item.sourceId || '未标注'}`;
}

function isReferenceOnlyText(text) {
  const value = String(text || '').trim();
  if (!value) return true;
  if (/sourceType|sourceId/.test(value)) return true;
  if (/^(项目|绩效|考勤|学习|教育)证据：/.test(value)) return true;
  if (/^(p|pf|att)-\d+$/i.test(value)) return true;
  if (/^e-\d+-(edu|learn)$/i.test(value)) return true;
  if (/^(education|learning)$/i.test(value)) return true;
  return false;
}

function readableEvidenceList(item = {}) {
  const rawEvidence = Array.isArray(item.evidence) ? item.evidence.map(evidenceText).filter(Boolean) : [];
  const readable = rawEvidence.filter((evidence) => !isReferenceOnlyText(evidence));
  if (readable.length) return readable;

  const summary = firstSentence(item.summary);
  const suggestion = firstSentence(item.suggestion);
  const evidence = [];
  if (summary) evidence.push(`分析依据：${summary}`);
  if (suggestion && suggestion !== summary) evidence.push(`发展建议：${suggestion}`);
  return evidence;
}

function deriveRisk(item = {}, score = 0) {
  if (item.risk) return item.risk;
  const label = item.label || '该维度';
  const summary = firstSentence(item.summary);
  if (/缺乏|不足|待加强|需提升|不够|风险/.test(summary)) return summary;
  if (score < 74) return `${label}当前证据相对不足，建议补充可验证的项目成果、绩效反馈或主管评价。`;
  if (score < 82) return `${label}已有一定基础，但与目标岗位要求相比仍需补充更直接、可量化的成果证据。`;
  return item.suggestion ? `建议持续沉淀${label}的方法和量化成果，避免能力判断只停留在经验描述。` : '';
}

function evidenceText(item) {
  if (!item) return '';
  if (typeof item === 'string') {
    const parsed = parseJsonLike(item);
    if (Array.isArray(parsed)) return parsed.map(evidenceText).filter(Boolean).join('、');
    if (parsed && typeof parsed === 'object') return evidenceText(parsed);
    return sanitizeInternalRefs(item);
  }
  const evidence = item.content || item.evidenceText || item.text || item.summary || item.title || item.reason || item.description;
  if (evidence) return Array.isArray(evidence) ? evidence.map(evidenceText).filter(Boolean).join('、') : sanitizeInternalRefs(evidence);
  return sourceRefText(item) || JSON.stringify(item);
}

function listText(item) {
  if (!item) return '';
  if (typeof item === 'string') {
    const parsed = parseJsonLike(item);
    if (Array.isArray(parsed)) return parsed.map(evidenceText).filter(Boolean).join('、');
    if (parsed && typeof parsed === 'object') return listText(parsed);
    return sanitizeInternalRefs(item);
  }
  if (item.priority) {
    const actions = Array.isArray(item.actions) ? item.actions.map(listText).filter(Boolean).join('；') : '';
    const meta = [item.importance ? `重要性：${item.importance}` : '', item.urgency ? `紧急度：${item.urgency}` : ''].filter(Boolean).join('，');
    return [item.priority, meta, actions].filter(Boolean).join('。');
  }
  if (item.resourceName) {
    const detail = [item.type, item.duration].filter(Boolean).join(' / ');
    const description = item.description || item.reason || '';
    return [item.resourceName, detail, description].filter(Boolean).join('：');
  }
  if (item.title && item.reason) return `${item.title}：${item.reason}`;
  if (item.title && item.description) return `${item.title}：${item.description}`;
  return item.content || item.summary || item.label || item.name || item.description || item.title || sourceRefText(item) || JSON.stringify(item);
}

function normalizeDimension(item = {}, index = 0) {
  const key = item.key || dimensionOrder[index] || 'professional';
  const meta = dimensionMeta[key] || {};
  const score = Number(item.score ?? item.currentScore ?? item.scoreValue ?? item.dimensionScore);
  return {
    ...item,
    key,
    label: item.label || meta.label || key,
    icon: item.icon || meta.icon || '◇',
    color: item.color || meta.color || '#2563eb',
    score: Number.isFinite(score) ? Math.max(0, Math.min(100, Math.round(score))) : 0,
    level: item.level || '',
    summary: item.summary || '',
    evidence: readableEvidenceList(item),
    risk: deriveRisk(item, Number.isFinite(score) ? Math.max(0, Math.min(100, Math.round(score))) : 0),
    suggestion: item.suggestion || ''
  };
}

function normalizePlanItem(item = {}) {
  return {
    phase: item.phase || '',
    focus: item.focus || '',
    actions: Array.isArray(item.actions) ? item.actions.map(listText).filter(Boolean) : [],
    output: item.output || '',
    owner: item.owner || 'employee',
    reviewMethod: item.reviewMethod || ''
  };
}

function normalizeTextList(rawItems, fallbackItems = []) {
  const items = Array.isArray(rawItems) ? rawItems : [];
  const normalized = items
    .map(listText)
    .filter((item) => item && !isReferenceOnlyText(item));
  return normalized.length ? normalized : fallbackItems;
}

export function normalizeDifyAnalysis(rawAnalysis) {
  const analysis = parseAnalysis(rawAnalysis);
  const scoreDimensions = Array.isArray(analysis.dimension_scores) ? analysis.dimension_scores : [];
  const analysisDimensions = Array.isArray(analysis.dimension_analysis) ? analysis.dimension_analysis : [];
  const dimensions = Array.isArray(analysis.dimensions) ? analysis.dimensions : scoreDimensions;
  const normalizedDimensions = dimensionOrder.map((key, index) => {
    const scoreItem = scoreDimensions.find((dimension) => dimension?.key === key) || {};
    const analysisItem = analysisDimensions.find((dimension) => dimension?.key === key) || {};
    const item = dimensions.find((dimension) => dimension?.key === key) || dimensions[index] || { key };
    const merged = { ...scoreItem, ...item, ...analysisItem, key };
    if (!merged.evidence && scoreItem.evidence) merged.evidence = scoreItem.evidence;
    if (!merged.summary && scoreItem.scoreReason) merged.summary = scoreItem.scoreReason;
    return normalizeDimension(merged, index);
  });
  const overall = Number(analysis.overall ?? analysis.overall_draft);
  const topDimensions = [...normalizedDimensions].sort((a, b) => b.score - a.score).slice(0, 3);
  const gapDimensions = [...normalizedDimensions].sort((a, b) => a.score - b.score).slice(0, 3);
  const strengthFallback = topDimensions.map((item) => `${item.label}：${firstSentence(item.summary) || item.level}`).filter(Boolean);
  const gapFallback = gapDimensions.map((item) => `${item.label}：${firstSentence(item.risk || item.suggestion || item.summary) || item.level}`).filter(Boolean);

  return {
    ...analysis,
    source: analysis.source || 'dify-workflow',
    overall: Number.isFinite(overall)
      ? Math.round(overall)
      : Math.round(normalizedDimensions.reduce((sum, item) => sum + item.score, 0) / normalizedDimensions.length),
    dimensions: normalizedDimensions,
    strengths: normalizeTextList(analysis.strengths, strengthFallback),
    gaps: normalizeTextList(analysis.gaps, gapFallback),
    priorities: normalizeTextList(analysis.priorities, gapDimensions.slice(0, 3).map((item) => item.label)),
    learningResources: normalizeTextList(analysis.learningResources),
    developmentPlan: Array.isArray(analysis.developmentPlan) ? analysis.developmentPlan.map(normalizePlanItem) : []
  };
}

function analysisFromPayload(payload) {
  if (payload.data?.status && payload.data.status !== 'succeeded') {
    throw new Error(payload.data.error || `Dify workflow status: ${payload.data.status}`);
  }

  const outputs = payload.data?.outputs || payload.outputs || {};
  const outputValues = Object.values(outputs);
  const rawAnalysis = outputs.analysis ?? outputs.result ?? outputs.text ?? outputs.output ?? outputValues[0];
  const analysis = normalizeDifyAnalysis(rawAnalysis);

  return {
    ...analysis,
    source: 'dify-workflow',
    workflowRunId: payload.workflow_run_id || payload.data?.workflow_run_id || payload.data?.id || ''
  };
}

async function parseStreamingWorkflow(response) {
  const reader = response.body?.getReader();
  if (!reader) throw new Error('Dify streaming response body is unavailable');

  const decoder = new TextDecoder();
  let buffer = '';
  let finalPayload = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const chunks = buffer.split(/\n\n/);
    buffer = chunks.pop() || '';

    for (const chunk of chunks) {
      const dataLines = chunk
        .split(/\n/)
        .filter((line) => line.startsWith('data:'))
        .map((line) => line.replace(/^data:\s?/, '').trim())
        .filter(Boolean);

      if (!dataLines.length) continue;
      const data = dataLines.join('\n');
      if (data === '[DONE]') continue;

      let event;
      try {
        event = JSON.parse(data);
      } catch {
        continue;
      }

      if (event.event === 'error') {
        throw new Error(event.message || event.data?.error || 'Dify streaming workflow failed');
      }

      if (event.event === 'workflow_finished') {
        finalPayload = event;
      }
    }
  }

  if (!finalPayload) throw new Error('Dify streaming did not return workflow_finished');
  return finalPayload;
}

export async function callDifyWorkflow(employee, root) {
  const options = config(root);
  if (!options.apiKey) throw new Error('未配置 DIFY_API_KEY，已跳过 Dify 调用');

  const targetRole = employee.targetRole || employee.targetDirection || employee.role || 'AI应用专家';
  const endpoint = options.workflowId
    ? `${options.apiUrl}/workflows/${options.workflowId}/run`
    : `${options.apiUrl}/workflows/run`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${options.apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        inputs: {
          employee_payload: sanitizeEmployeeForDify(employee),
          target_role: targetRole,
          analysis_mode: options.analysisMode,
          operator_role: options.operatorRole
        },
        response_mode: options.responseMode,
        user: safeUserId(options.userPrefix, employee)
      }),
      signal: controller.signal
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Dify HTTP ${response.status}: ${text.slice(0, 300)}`);
    }

    if (options.responseMode === 'streaming') {
      const payload = await parseStreamingWorkflow(response);
      return analysisFromPayload(payload);
    }

    const text = await response.text();
    const payload = text ? JSON.parse(text) : {};
    return analysisFromPayload(payload);
  } finally {
    clearTimeout(timeout);
  }
}
