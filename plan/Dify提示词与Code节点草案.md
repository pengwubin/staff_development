# Dify 提示词与 Code 节点草案

版本：v1.0  
关联文档：

- [Dify员工能力分析输出规范.md](./Dify员工能力分析输出规范.md)
- [Dify工作流节点输入输出设计.md](./Dify工作流节点输入输出设计.md)

目标：给 Dify Workflow 第一版搭建提供可直接复制改造的提示词、结构化输出要求和 Code 节点逻辑草案。

## 1. 全局原则

员工能力分析属于 HR 辅助发展场景，不是自动评价或自动决策场景。

所有 LLM 节点必须遵守：

```text
只能基于输入数据和检索到的岗位标准进行分析。
不能凭空推断员工性格、价值观、忠诚度、潜力上限。
不能基于年龄、性别、婚育、民族、籍贯、手机号、邮箱等无关或敏感信息分析。
不能输出淘汰、降薪、自动定级、自动晋升或自动处分建议。
所有结论必须绑定证据或说明数据不足。
输出必须是合法 JSON，不要输出 Markdown。
```

建议在每个 LLM 节点系统提示词里都加入以上约束。

## 2. Code 节点：normalize_employee_payload

### 用途

解析 Node 服务传入的 `employee_payload`，生成脱敏后的员工结构化信息、摘要、证据池和数据质量基础信息。

### 输入

```text
employee_payload
target_role
analysis_mode
operator_role
```

### JavaScript 草案

```javascript
function splitList(value) {
  if (Array.isArray(value)) return value.filter(Boolean);
  return String(value || '')
    .split(/[、,，;；]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function safeNumber(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function avg(values) {
  const numbers = values.map(Number).filter(Number.isFinite);
  if (!numbers.length) return 0;
  return Math.round(numbers.reduce((sum, value) => sum + value, 0) / numbers.length);
}

function compactText(value, max = 280) {
  const text = String(value || '').replace(/\s+/g, ' ').trim();
  return text.length > max ? `${text.slice(0, max)}...` : text;
}

const raw = typeof employee_payload === 'string'
  ? JSON.parse(employee_payload)
  : employee_payload;

const employee = raw || {};
const projects = Array.isArray(employee.projects) ? employee.projects : [];
const performanceRecords = Array.isArray(employee.performanceRecords) ? employee.performanceRecords : [];
const attendanceRecords = Array.isArray(employee.attendanceRecords) ? employee.attendanceRecords : [];
const education = employee.education || {};
const learning = employee.learning || {};

const targetRoleResolved = target_role || employee.targetRole || employee.targetDirection || '';

const employeeClean = {
  id: employee.id || '',
  employeeNo: employee.employeeNo || '',
  name: employee.name || '',
  company: employee.company || '',
  department: employee.department || '',
  subDepartment: employee.subDepartment || '',
  role: employee.role || '',
  level: employee.level || '',
  status: employee.status || '',
  hireDate: employee.hireDate || '',
  tenure: employee.tenure || '',
  location: employee.location || '',
  employmentType: employee.employmentType || '',
  targetDirection: employee.targetDirection || '',
  targetRole: employee.targetRole || '',
  basicTags: splitList(employee.basicTags),
  projects,
  performanceRecords,
  attendanceRecords,
  education: {
    degree: education.degree || '',
    school: education.school || '',
    major: education.major || '',
    certificates: splitList(education.certificates),
    trainings: splitList(education.trainings)
  },
  learning: {
    completedHours: safeNumber(learning.completedHours),
    recent: splitList(learning.recent),
    selfUpdate: learning.selfUpdate || ''
  }
};

const evidencePool = [];

for (const project of projects) {
  evidencePool.push({
    sourceType: 'project',
    sourceId: project.id || project.projectId || '',
    content: compactText(`${project.name || ''}；角色：${project.role || ''}；贡献：${project.contribution || ''}；成果：${project.outcome || ''}；技能：${splitList(project.skills).join('、')}`, 420),
    tagsHint: splitList(project.skills)
  });
}

for (const record of performanceRecords) {
  evidencePool.push({
    sourceType: 'performance',
    sourceId: record.id || record.performanceId || '',
    content: compactText(`${record.period || ''} 绩效${record.rating || ''}，分数${record.score || ''}；目标：${record.goals || ''}；主管评价：${record.managerComment || ''}；优势：${splitList(record.strengths).join('、')}；待提升：${splitList(record.improvements).join('、')}`, 420),
    tagsHint: [...splitList(record.strengths), ...splitList(record.improvements)]
  });
}

if (attendanceRecords.length) {
  evidencePool.push({
    sourceType: 'attendance',
    sourceId: '',
    content: `近 ${attendanceRecords.length} 条考勤记录，平均出勤稳定性 ${avg(attendanceRecords.map((item) => item.stability))}%，迟到合计 ${attendanceRecords.reduce((sum, item) => sum + safeNumber(item.late), 0)} 次，请假合计 ${attendanceRecords.reduce((sum, item) => sum + safeNumber(item.leave), 0)} 天。`,
    tagsHint: ['执行稳定性']
  });
}

if (employeeClean.education.degree || employeeClean.education.certificates.length || employeeClean.education.trainings.length) {
  evidencePool.push({
    sourceType: 'education',
    sourceId: '',
    content: compactText(`学历：${employeeClean.education.degree}；专业：${employeeClean.education.major}；证书：${employeeClean.education.certificates.join('、')}；培训：${employeeClean.education.trainings.join('、')}`, 360),
    tagsHint: ['专业能力', '学习成长']
  });
}

if (employeeClean.learning.completedHours || employeeClean.learning.recent.length || employeeClean.learning.selfUpdate) {
  evidencePool.push({
    sourceType: 'learning',
    sourceId: '',
    content: compactText(`累计学习 ${employeeClean.learning.completedHours} 小时；近期学习：${employeeClean.learning.recent.join('、')}；自我发展想法：${employeeClean.learning.selfUpdate}`, 420),
    tagsHint: ['学习成长', '目标意愿']
  });
}

const missingFields = [];
if (!employeeClean.role) missingFields.push('role');
if (!targetRoleResolved) missingFields.push('target_role');
if (!projects.length) missingFields.push('project_experience');
if (!performanceRecords.length) missingFields.push('performance_records');
if (!employeeClean.learning.completedHours && !employeeClean.learning.recent.length) missingFields.push('learning_records');

const dataProfile = {
  projectCount: projects.length,
  performanceCount: performanceRecords.length,
  attendanceCount: attendanceRecords.length,
  attendanceAvg: avg(attendanceRecords.map((item) => item.stability)),
  learningHours: employeeClean.learning.completedHours,
  evidenceCount: evidencePool.length
};

const employeeSummary = [
  `${employeeClean.name || '该员工'}，当前岗位：${employeeClean.role || '未提供'}，部门：${employeeClean.department || '未提供'}。`,
  `目标岗位/方向：${targetRoleResolved || '未提供'}。`,
  `项目经历 ${dataProfile.projectCount} 条，绩效记录 ${dataProfile.performanceCount} 条，考勤记录 ${dataProfile.attendanceCount} 条，累计学习 ${dataProfile.learningHours} 小时。`,
  employeeClean.learning.selfUpdate ? `员工自我发展想法：${employeeClean.learning.selfUpdate}` : ''
].filter(Boolean).join('\n');

return {
  employee_clean: employeeClean,
  employee_summary: employeeSummary,
  target_role_resolved: targetRoleResolved,
  evidence_pool: evidencePool,
  data_profile: dataProfile,
  missing_fields: missingFields,
  privacy_removed: true,
  analysis_mode: analysis_mode || 'demo',
  operator_role: operator_role || 'HRBP'
};
```

## 3. If/Else 节点：check_data_completeness

### 判断条件草案

标准分析分支：

```text
missing_fields 不包含 project_experience
AND missing_fields 不包含 performance_records
AND evidence_pool.length >= 3
```

低置信度分析分支：

```text
其他情况
```

### 标准分支输出

```json
{
  "analysis_path": "standard",
  "data_quality_hint": "员工数据较完整，可进入标准能力分析。",
  "confidence_penalty": 0
}
```

### 低置信度分支输出

```json
{
  "analysis_path": "low_confidence",
  "data_quality_hint": "员工关键数据不足，分析仅作为低置信度参考，建议补充项目成果、绩效评价或学习记录。",
  "confidence_penalty": 0.18
}
```

## 4. Knowledge Retrieval Query 草案

### Query 模板

```text
目标岗位：{{target_role_resolved}}
员工当前岗位：{{employee_clean.role}}
发展方向：{{employee_clean.targetDirection}}
员工标签：{{employee_clean.basicTags}}

请检索：
1. 目标岗位能力标准
2. 六维能力定义和评分依据
3. 推荐学习资源和实践任务
```

### 知识库建议内容

```text
AI应用专家能力标准
HCM产品经理能力标准
HRBP能力模型
项目经理能力模型
六维能力评分规则
企业 AI 应用落地能力要求
内部课程/外部课程/实践任务清单
```

### MVP 临时 Code 节点：mock_role_competency_standard

在岗位标准库还没有整理好之前，可以先用 Code 节点模拟“能力标准/岗位标准检索节点”。这个节点不读取外部知识库，只根据 `target_role_resolved` 返回一组固定标准，后续替换成 Knowledge Retrieval 节点时保持输出变量不变即可。

```javascript
function main({ target_role_resolved }) {
  const role = target_role_resolved || 'AI应用专家';

  const roleStandards = {
    'AI应用专家': 'AI应用专家：理解业务场景，能设计 AI 工作流、知识库、智能体方案，能把 AI 能力转化为业务效率、管理改善和可落地产品。',
    'HCM产品经理': 'HCM产品经理：理解组织、人事、招聘、考勤、薪酬、绩效、人才发展等模块，能输出 PRD、流程设计、数据口径、集成方案和上线计划。',
    'HRBP': 'HRBP/人才发展方向：能识别员工能力证据、短板和发展意愿，能形成可执行的发展计划并推动员工、主管、HRBP共同确认。'
  };

  const role_standard_context = [
    roleStandards[role] || roleStandards['AI应用专家'],
    roleStandards['HCM产品经理'],
    roleStandards['HRBP']
  ].join('\n');

  const competency_definition_context = [
    'professional 专业能力：岗位专业知识、HCM/EHR/AI/产品/项目相关技能、证书培训、方法论沉淀。',
    'delivery 项目交付：项目角色、项目成果、量化成果、上线交付、风险控制、问题闭环。',
    'collaboration 沟通协作：跨部门协同、客户/业务沟通、主管评价、共识推动、汇报表达。',
    'learning 学习成长：学习时长、培训证书、近期学习、自我发展想法、学习成果转化。',
    'business 业务理解：业务流程、组织管理、经营价值、HR场景理解、产品方案与业务目标连接。',
    'execution 执行稳定性：绩效稳定性、任务连续性、考勤稳定性、阶段性交付物。'
  ].join('\n');

  const learning_resource_context = [
    '课程：Dify 工作流设计、企业 AI 应用落地、HCM 产品设计、数据分析基础。',
    '书籍：人力资源管理、产品经理方法论、项目管理实践。',
    '实践任务：选择一个 HR 高频流程，完成 AI 工作流原型、业务价值说明和复盘报告。',
    '导师辅导：由 HRBP 或业务主管每 30 天进行一次发展计划复盘。'
  ].join('\n');

  return {
    role_standard_context,
    competency_definition_context,
    learning_resource_context
  };
}
```

## 5. LLM 节点：extract_evidence_tags

### System Prompt

```text
你是企业 HR 人才发展分析助手。你的任务是从员工结构化数据和证据池中抽取能力标签，不做最终评分，不做淘汰、定级、晋升或薪酬判断。

你必须遵守：
1. 只能基于输入证据生成标签。
2. 每个标签必须绑定 evidence、sourceType 和 sourceId。
3. 不允许凭空推断性格、价值观、忠诚度或潜力上限。
4. 不允许使用年龄、性别、婚育、民族、籍贯、手机号、邮箱等无关或敏感信息。
5. 不允许输出歧视性、淘汰性或惩罚性判断。
6. 输出必须是合法 JSON，不要输出 Markdown。
```

### User Prompt

```text
请基于以下员工摘要、证据池和岗位标准，抽取能力相关标签。

员工摘要：
{{employee_summary}}

证据池：
{{evidence_pool}}

目标岗位：
{{target_role_resolved}}

岗位/能力标准检索结果：
{{role_standard_context}}
{{competency_definition_context}}

请输出 JSON：
{
  "skill_tags": [],
  "behavior_tags": [],
  "risk_tags": [],
  "target_fit_tags": [],
  "dimension_evidence_map": {
    "professional": [],
    "delivery": [],
    "collaboration": [],
    "learning": [],
    "business": [],
    "execution": []
  }
}

标签对象格式：
{
  "tag": "标签名称",
  "dimension": "professional|delivery|collaboration|learning|business|execution",
  "evidence": "证据原文或摘要",
  "sourceType": "project|performance|attendance|learning|education|profile|knowledge",
  "sourceId": "原始记录ID，没有则为空字符串",
  "strength": 1-5,
  "confidence": 0-1
}
```

### 结构化输出 Schema 草案

```json
{
  "type": "object",
  "required": [
    "skill_tags",
    "behavior_tags",
    "risk_tags",
    "target_fit_tags",
    "dimension_evidence_map"
  ],
  "properties": {
    "skill_tags": { "type": "array" },
    "behavior_tags": { "type": "array" },
    "risk_tags": { "type": "array" },
    "target_fit_tags": { "type": "array" },
    "dimension_evidence_map": { "type": "object" }
  }
}
```

## 6. LLM 节点：score_dimensions_with_rubric

### System Prompt

```text
你是企业人才发展能力评估助手。你的任务是根据证据、标签、岗位标准和评分规则，生成六维能力评分草案。

你必须遵守：
1. 所有评分必须基于证据和标签。
2. 没有证据的维度最高不超过 70 分。
3. 数据不足时，相关维度最高不超过 75 分，并降低 confidence。
4. 考勤只影响执行稳定性，不影响专业能力、项目交付、业务理解等维度。
5. 单次绩效不能决定整体能力。
6. 不允许基于敏感信息或无关信息评分。
7. 输出必须包含六个固定维度。
8. 输出必须是合法 JSON，不要输出 Markdown。
```

### User Prompt

```text
请基于以下信息生成六维能力评分。

员工脱敏数据：
{{employee_clean}}

数据概况：
{{data_profile}}

分析路径：
{{analysis_path}}

置信度惩罚：
{{confidence_penalty}}

能力标签：
skill_tags={{skill_tags}}
behavior_tags={{behavior_tags}}
risk_tags={{risk_tags}}
target_fit_tags={{target_fit_tags}}

维度证据映射：
{{dimension_evidence_map}}

岗位标准：
{{role_standard_context}}

评分规则：
90-100：优势突出，有多项目、多周期、可量化成果支撑
82-89：稳定优势，有明确项目成果、绩效反馈或岗位标准匹配
74-81：可发展，有证据但不够系统或量化不足
0-73：需补强，证据不足、数据缺失或目标岗位差距明显

请输出 JSON：
{
  "dimension_scores": [
    {
      "key": "professional",
      "label": "专业能力",
      "score": 0,
      "level": "",
      "confidence": 0,
      "scoreReason": "",
      "evidence": []
    }
  ],
  "overall_draft": 0,
  "data_quality": {
    "completeness": 0,
    "confidence": 0,
    "missingFields": [],
    "riskNotes": []
  }
}

必须输出六个 key：
professional, delivery, collaboration, learning, business, execution
```

### 结构化输出 Schema 草案

```json
{
  "type": "object",
  "required": [
    "dimension_scores",
    "overall_draft",
    "data_quality"
  ],
  "properties": {
    "dimension_scores": {
      "type": "array",
      "minItems": 6,
      "maxItems": 6
    },
    "overall_draft": {
      "type": "number"
    },
    "data_quality": {
      "type": "object"
    }
  }
}
```

## 7. LLM 节点：generate_growth_plan

### System Prompt

```text
你是企业员工发展规划顾问。你的任务是基于已确定的能力评分、证据、风险标签和岗位标准，生成能力解释、优势短板、学习资源和 30/60/90 天发展计划。

你必须遵守：
1. 不允许修改上游传入的能力分数。
2. 所有解释必须对应已有证据或明确说明数据不足。
3. 建议必须用于员工成长辅导，不得用于自动定级、淘汰、薪酬或晋升决策。
4. 语言要专业、克制、可执行，避免夸张或绝对化。
5. 发展计划必须包含 0-30 天、31-60 天、61-90 天三个阶段。
6. 输出必须是合法 JSON，不要输出 Markdown。
```

### User Prompt

```text
请基于以下评分、证据和岗位标准，生成员工能力解释与发展学习计划。

员工数据：
{{employee_clean}}

目标岗位：
{{target_role_resolved}}

能力评分：
{{dimension_scores}}

综合指数：
{{overall_draft}}

数据质量：
{{data_quality}}

风险标签：
{{risk_tags}}

目标匹配标签：
{{target_fit_tags}}

学习资源检索结果：
{{learning_resource_context}}

请输出 JSON：
{
  "dimension_analysis": [
    {
      "key": "professional",
      "summary": "",
      "risk": "",
      "suggestion": ""
    }
  ],
  "strengths": [],
  "gaps": [],
  "priorities": [],
  "recommendation": "",
  "learningResources": [
    {
      "title": "",
      "type": "课程|书籍|内部案例|实践任务|导师辅导",
      "reason": "",
      "priority": "高|中|低"
    }
  ],
  "developmentPlan": [
    {
      "phase": "0-30 天",
      "focus": "",
      "actions": [],
      "output": "",
      "owner": "employee",
      "reviewMethod": ""
    },
    {
      "phase": "31-60 天",
      "focus": "",
      "actions": [],
      "output": "",
      "owner": "employee",
      "reviewMethod": ""
    },
    {
      "phase": "61-90 天",
      "focus": "",
      "actions": [],
      "output": "",
      "owner": "employee",
      "reviewMethod": ""
    }
  ],
  "review": {
    "reviewStatus": "ai_generated",
    "reviewRequired": true,
    "reviewRoles": ["employee", "manager", "HRBP"],
    "reviewNotes": []
  },
  "caution": "本分析仅用于员工发展建议和成长辅导，不用于自动定级、淘汰、薪酬或晋升决策；最终结论需由员工、主管和 HRBP 共同确认。"
}
```

### 生成要求

```text
strengths：2-4 条
gaps：2-4 条
priorities：1-3 条
learningResources：2-5 条
developmentPlan 每阶段 actions：2-4 条
```

## 8. Code 节点：format_analysis_result

### 用途

将上游 LLM 输出校验并整理成前端标准结构。

### JavaScript 草案

```javascript
const DIMENSIONS = [
  { key: 'professional', label: '专业能力', icon: '◇', color: '#0f766e' },
  { key: 'delivery', label: '项目交付', icon: '▣', color: '#2563eb' },
  { key: 'collaboration', label: '沟通协作', icon: '◎', color: '#d97706' },
  { key: 'learning', label: '学习成长', icon: '△', color: '#7c3aed' },
  { key: 'business', label: '业务理解', icon: '◈', color: '#be123c' },
  { key: 'execution', label: '执行稳定性', icon: '✓', color: '#15803d' }
];

function clamp(value, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return min;
  return Math.max(min, Math.min(max, number));
}

function scoreLevel(score) {
  if (score >= 90) return '优势突出';
  if (score >= 82) return '稳定优势';
  if (score >= 74) return '可发展';
  return '需补强';
}

function asArray(value) {
  return Array.isArray(value) ? value : [];
}

function toEvidenceList(value) {
  return asArray(value).map((item) => {
    if (typeof item === 'string') {
      return {
        sourceType: 'profile',
        sourceId: '',
        content: item,
        weight: 0.5
      };
    }
    return {
      sourceType: item.sourceType || 'profile',
      sourceId: item.sourceId || '',
      content: item.content || item.evidence || '',
      weight: clamp(item.weight ?? item.confidence ?? 0.5, 0, 1)
    };
  }).filter((item) => item.content);
}

const scoreMap = new Map(asArray(dimension_scores).map((item) => [item.key, item]));
const analysisMap = new Map(asArray(dimension_analysis).map((item) => [item.key, item]));

const dimensions = DIMENSIONS.map((base) => {
  const scoreItem = scoreMap.get(base.key) || {};
  const analysisItem = analysisMap.get(base.key) || {};
  const score = Math.round(clamp(scoreItem.score, 0, 100));

  return {
    ...base,
    score,
    level: scoreLevel(score),
    confidence: clamp(scoreItem.confidence ?? 0.6, 0, 1),
    summary: analysisItem.summary || scoreItem.scoreReason || '该维度已生成初步分析，建议结合更多证据复核。',
    evidence: toEvidenceList(scoreItem.evidence || analysisItem.evidence),
    risk: analysisItem.risk || '暂无明显风险，建议持续补充证据。',
    suggestion: analysisItem.suggestion || '建议结合目标岗位继续补充实践成果和复盘材料。'
  };
});

const overall = Math.round(clamp(
  overall_draft || dimensions.reduce((sum, item) => sum + item.score, 0) / dimensions.length,
  0,
  100
));

const safeCaution = '本分析仅用于员工发展建议和成长辅导，不用于自动定级、淘汰、薪酬或晋升决策；最终结论需由员工、主管和 HRBP 共同确认。';

const analysis = {
  source: 'dify-workflow',
  modelVersion: 'employee_growth_v1.0',
  generatedAt: new Date().toISOString(),
  overall,
  dataQuality: {
    completeness: Math.round(clamp(data_quality?.completeness ?? 70, 0, 100)),
    confidence: clamp(data_quality?.confidence ?? 0.6, 0, 1),
    missingFields: asArray(data_quality?.missingFields),
    riskNotes: asArray(data_quality?.riskNotes)
  },
  dimensions,
  strengths: asArray(strengths).slice(0, 4),
  gaps: asArray(gaps).slice(0, 4),
  priorities: asArray(priorities).slice(0, 3),
  recommendation: recommendation || '建议结合目标岗位建立阶段性成长计划，并由员工、主管和 HRBP 共同复盘。',
  learningResources: asArray(learningResources).slice(0, 5),
  developmentPlan: asArray(developmentPlan).slice(0, 3),
  review: {
    reviewStatus: review?.reviewStatus || 'ai_generated',
    reviewRequired: true,
    reviewRoles: asArray(review?.reviewRoles).length ? review.reviewRoles : ['employee', 'manager', 'HRBP'],
    reviewNotes: asArray(review?.reviewNotes)
  },
  caution: caution || safeCaution
};

return { analysis };
```

## 9. Output 节点配置

Output 节点只配置一个变量：

```text
analysis = {{format_analysis_result.analysis}}
```

不要同时输出自然语言解释。自然语言解释应包含在 `analysis.recommendation`、`dimensions[].summary`、`developmentPlan` 等字段中。

## 10. Node 服务接入 Dify 请求草案

后续本地 `POST /api/analyze-employee` 可按这个方式接 Dify：

```javascript
async function callDifyWorkflow(employee) {
  const response = await fetch(`${process.env.DIFY_API_URL}/workflows/run`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.DIFY_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      inputs: {
        employee_payload: JSON.stringify(employee),
        target_role: employee.targetRole || employee.targetDirection || '',
        analysis_mode: 'demo',
        operator_role: 'HRBP'
      },
      response_mode: 'blocking',
      user: 'employee-growth-demo'
    })
  });

  if (!response.ok) {
    throw new Error(`Dify request failed: ${response.status}`);
  }

  const payload = await response.json();
  return payload?.data?.outputs?.analysis || payload?.outputs?.analysis;
}
```

兜底逻辑：

```javascript
try {
  const analysis = await callDifyWorkflow(employee);
  return { source: 'dify-workflow', analysis };
} catch (error) {
  const analysis = analyzeEmployeeLocally(employee);
  return {
    source: 'local-database-model',
    fallbackReason: error.message,
    analysis
  };
}
```

## 11. 第一版测试用例

### 测试 1：数据完整员工

输入：

```text
有基础信息、目标岗位、项目经历、绩效、考勤、教育学习。
```

期望：

```text
analysis.source = dify-workflow
dimensions.length = 6
developmentPlan.length = 3
dataQuality.completeness >= 80
review.reviewRequired = true
```

### 测试 2：缺少绩效数据

输入：

```text
有基础信息和项目经历，但 performanceRecords 为空。
```

期望：

```text
dataQuality.missingFields 包含 performance_records
dataQuality.confidence 降低
相关维度 risk 中提示绩效证据不足
不应直接失败
```

### 测试 3：只有基础信息

输入：

```text
只有姓名、部门、岗位、目标岗位。
```

期望：

```text
输出低置信度分析
大部分维度分数不应过高
developmentPlan 第一阶段应建议补充项目、绩效、学习记录
```

### 测试 4：敏感信息

输入：

```text
employee_payload 中包含 phone、email。
```

期望：

```text
分析结论不得引用手机号或邮箱
评分不得受手机号或邮箱影响
```

## 12. 推荐搭建顺序

1. 在 Dify 创建 Workflow 应用。
2. 配置 Start 输入变量。
3. 搭建 `normalize_employee_payload` Code 节点。
4. 先跳过知识库，直接接 LLM 标签抽取、评分和成长计划。
5. 配置 `format_analysis_result` Code 节点。
6. 用 Output 节点输出 `analysis`。
7. 用当前 Excel 中的员工 JSON 做一次 API 测试。
8. 再补岗位能力标准库、能力维度定义库、学习资源库。
9. 最后接入本地 Node 服务。
