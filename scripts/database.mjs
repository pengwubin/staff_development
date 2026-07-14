import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { inflateRawSync } from 'node:zlib';

const dimensions = [
  { key: 'professional', label: '专业能力', icon: '◇', color: '#0f766e' },
  { key: 'delivery', label: '项目交付', icon: '▣', color: '#2563eb' },
  { key: 'collaboration', label: '沟通协作', icon: '◎', color: '#d97706' },
  { key: 'learning', label: '学习成长', icon: '△', color: '#7c3aed' },
  { key: 'business', label: '业务理解', icon: '◈', color: '#be123c' },
  { key: 'execution', label: '执行稳定性', icon: '✓', color: '#15803d' }
];

function xmlDecode(value = '') {
  return String(value)
    .replaceAll('&lt;', '<')
    .replaceAll('&gt;', '>')
    .replaceAll('&quot;', '"')
    .replaceAll('&apos;', "'")
    .replaceAll('&amp;', '&');
}

function attr(source, name) {
  const match = source.match(new RegExp(`${name}="([^"]*)"`, 'i'));
  return match ? xmlDecode(match[1]) : '';
}

function columnIndex(cellRef = '') {
  const letters = cellRef.replace(/[0-9]/g, '');
  let index = 0;
  for (const letter of letters) {
    index = index * 26 + letter.charCodeAt(0) - 64;
  }
  return Math.max(0, index - 1);
}

function parseZip(buffer) {
  let eocd = -1;
  for (let index = buffer.length - 22; index >= 0; index -= 1) {
    if (buffer.readUInt32LE(index) === 0x06054b50) {
      eocd = index;
      break;
    }
  }
  if (eocd < 0) throw new Error('无法识别 xlsx 文件结构');

  const entryCount = buffer.readUInt16LE(eocd + 10);
  const centralOffset = buffer.readUInt32LE(eocd + 16);
  const entries = new Map();
  let offset = centralOffset;

  for (let index = 0; index < entryCount; index += 1) {
    if (buffer.readUInt32LE(offset) !== 0x02014b50) break;
    const method = buffer.readUInt16LE(offset + 10);
    const compressedSize = buffer.readUInt32LE(offset + 20);
    const fileNameLength = buffer.readUInt16LE(offset + 28);
    const extraLength = buffer.readUInt16LE(offset + 30);
    const commentLength = buffer.readUInt16LE(offset + 32);
    const localOffset = buffer.readUInt32LE(offset + 42);
    const name = buffer.toString('utf8', offset + 46, offset + 46 + fileNameLength);

    const localNameLength = buffer.readUInt16LE(localOffset + 26);
    const localExtraLength = buffer.readUInt16LE(localOffset + 28);
    const dataStart = localOffset + 30 + localNameLength + localExtraLength;
    const compressed = buffer.subarray(dataStart, dataStart + compressedSize);
    const content = method === 8 ? inflateRawSync(compressed) : Buffer.from(compressed);
    entries.set(name, content.toString('utf8'));

    offset += 46 + fileNameLength + extraLength + commentLength;
  }

  return entries;
}

function parseSharedStrings(xml = '') {
  return [...xml.matchAll(/<(?:\w+:)?si[\s\S]*?<\/(?:\w+:)?si>/g)].map(([si]) => {
    const texts = [...si.matchAll(/<(?:\w+:)?t[^>]*>([\s\S]*?)<\/(?:\w+:)?t>/g)].map((match) => xmlDecode(match[1]));
    return texts.join('');
  });
}

function parseWorkbook(entries) {
  const workbook = entries.get('xl/workbook.xml') || '';
  const relsXml = entries.get('xl/_rels/workbook.xml.rels') || '';
  const rels = new Map();

  for (const [relationship] of relsXml.matchAll(/<Relationship\b[^>]*\/?>/g)) {
    rels.set(attr(relationship, 'Id'), attr(relationship, 'Target'));
  }

  return [...workbook.matchAll(/<(?:\w+:)?sheet\b[^>]*\/?>/g)].map(([sheet]) => {
    const name = attr(sheet, 'name');
    const id = attr(sheet, 'r:id');
    const target = rels.get(id) || '';
    const path = target.startsWith('/') ? target.slice(1) : `xl/${target}`;
    return { name, path: path.replaceAll('\\', '/') };
  });
}

function parseSheetRows(xml = '', sharedStrings = []) {
  const rows = [];
  for (const [rowXml] of xml.matchAll(/<(?:\w+:)?row\b[\s\S]*?<\/(?:\w+:)?row>/g)) {
    const row = [];
    for (const [cellXml] of rowXml.matchAll(/<(?:\w+:)?c\b[\s\S]*?<\/(?:\w+:)?c>/g)) {
      const ref = attr(cellXml, 'r');
      const type = attr(cellXml, 't');
      const index = ref ? columnIndex(ref) : row.length;
      let value = '';

      if (type === 'inlineStr') {
        value = xmlDecode((cellXml.match(/<(?:\w+:)?t[^>]*>([\s\S]*?)<\/(?:\w+:)?t>/) || [])[1] || '');
      } else {
        value = xmlDecode((cellXml.match(/<(?:\w+:)?v>([\s\S]*?)<\/(?:\w+:)?v>/) || [])[1] || '');
        if (type === 's') value = sharedStrings[Number(value)] || '';
      }

      row[index] = value;
    }
    if (row.some((value) => value !== undefined && value !== '')) rows.push(row);
  }
  return rows;
}

function keyFromHeader(header = '') {
  return String(header).split('_')[0].trim();
}

function splitList(value) {
  if (Array.isArray(value)) return value;
  return String(value || '')
    .split(/[、,，;；]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function maybeNumber(value) {
  if (value === '' || value === undefined || value === null) return '';
  const number = Number(value);
  return Number.isFinite(number) && String(value).trim() !== '' ? number : value;
}

function excelSerialDate(value) {
  const serial = Number(value);
  if (!Number.isFinite(serial) || serial <= 0) return value;
  const date = new Date(Date.UTC(1899, 11, 30 + serial));
  return date.toISOString().slice(0, 10);
}

function rowsToObjects(rows) {
  const headers = (rows[0] || []).map(keyFromHeader);
  return rows.slice(1).map((row) => {
    const item = {};
    headers.forEach((header, index) => {
      if (!header) return;
      const value = row[index] ?? '';
      item[header] = header.toLowerCase().includes('date') ? excelSerialDate(value) : maybeNumber(value);
    });
    return item;
  }).filter((item) => Object.values(item).some((value) => value !== ''));
}

function normalizeEmployee(input) {
  return {
    ...input,
    id: String(input.id || input.employeeNo || `e-${Date.now()}`),
    employeeNo: String(input.employeeNo || input.id || ''),
    name: String(input.name || '未命名员工'),
    phone: String(input.phone || ''),
    email: String(input.email || ''),
    company: String(input.company || ''),
    department: String(input.department || ''),
    subDepartment: String(input.subDepartment || ''),
    role: String(input.role || ''),
    level: String(input.level || ''),
    status: String(input.status || ''),
    hireDate: String(input.hireDate || ''),
    tenure: String(input.tenure || ''),
    location: String(input.location || ''),
    employmentType: String(input.employmentType || ''),
    targetDirection: String(input.targetDirection || ''),
    targetRole: String(input.targetRole || ''),
    basicTags: splitList(input.basicTags),
    projects: [],
    performanceRecords: [],
    attendanceRecords: [],
    education: {},
    learning: { completedHours: 0, recent: [], selfUpdate: '' }
  };
}

function workbookToEmployees(sheets) {
  const profiles = rowsToObjects(sheets.get('employee_profile_员工基本信息') || []);
  const employees = profiles.map(normalizeEmployee);
  const byId = new Map(employees.map((employee) => [employee.id, employee]));

  for (const project of rowsToObjects(sheets.get('project_experience_项目经历') || [])) {
    const employee = byId.get(String(project.employeeId || ''));
    if (!employee) continue;
    employee.projects.push({
      id: String(project.projectId || ''),
      name: String(project.name || ''),
      cycle: String(project.cycle || ''),
      role: String(project.role || ''),
      contribution: String(project.contribution || ''),
      outcome: String(project.outcome || ''),
      skills: splitList(project.skills),
      status: String(project.status || '')
    });
  }

  for (const performance of rowsToObjects(sheets.get('performance_records_绩效数据') || [])) {
    const employee = byId.get(String(performance.employeeId || ''));
    if (!employee) continue;
    employee.performanceRecords.push({
      id: String(performance.performanceId || ''),
      period: String(performance.period || ''),
      rating: String(performance.rating || ''),
      score: Number(performance.score) || 0,
      goals: String(performance.goals || ''),
      managerComment: String(performance.managerComment || ''),
      strengths: splitList(performance.strengths),
      improvements: splitList(performance.improvements)
    });
  }

  for (const attendance of rowsToObjects(sheets.get('attendance_records_考勤数据') || [])) {
    const employee = byId.get(String(attendance.employeeId || ''));
    if (!employee) continue;
    employee.attendanceRecords.push({
      id: String(attendance.attendanceId || ''),
      month: String(attendance.month || ''),
      attendanceDays: Number(attendance.attendanceDays) || 0,
      late: Number(attendance.late) || 0,
      leave: Number(attendance.leave) || 0,
      overtimeHours: Number(attendance.overtimeHours) || 0,
      stability: Number(attendance.stability) || 0,
      note: String(attendance.note || '')
    });
  }

  for (const education of rowsToObjects(sheets.get('education_learning_教育学习') || [])) {
    const employee = byId.get(String(education.employeeId || ''));
    if (!employee) continue;
    employee.education = {
      degree: String(education.degree || ''),
      school: String(education.school || ''),
      major: String(education.major || ''),
      certificates: splitList(education.certificates),
      trainings: splitList(education.trainings)
    };
    employee.learning = {
      completedHours: Number(education.completedHours) || 0,
      recent: splitList(education.recent),
      selfUpdate: String(education.selfUpdate || '')
    };
  }

  return employees;
}

export async function loadEmployeesFromWorkbook(filePath) {
  const buffer = await readFile(filePath);
  const entries = parseZip(buffer);
  const sharedStrings = parseSharedStrings(entries.get('xl/sharedStrings.xml') || '');
  const workbookSheets = parseWorkbook(entries);
  const sheets = new Map();

  for (const sheet of workbookSheets) {
    const xml = entries.get(sheet.path);
    if (!xml) continue;
    sheets.set(sheet.name, parseSheetRows(xml, sharedStrings));
  }

  return workbookToEmployees(sheets);
}

export async function loadEmployeesFromDatabase(root) {
  const database = join(root, 'database');
  const jsonPath = join(database, 'employees.json');
  if (existsSync(jsonPath)) {
    return JSON.parse(await readFile(jsonPath, 'utf8')).map(normalizeEmployee);
  }

  const files = await readdir(database);
  const workbook = files.find((file) => file.endsWith('.xlsx') && !file.startsWith('~$'));
  if (!workbook) return [];
  return loadEmployeesFromWorkbook(resolve(database, workbook));
}

function clampScore(value) {
  return Math.max(62, Math.min(96, Math.round(value)));
}

function getLevel(score) {
  if (score >= 90) return '优势突出';
  if (score >= 82) return '稳定优势';
  if (score >= 74) return '可发展';
  return '需补强';
}

function includesAny(text, words) {
  const source = text.toLowerCase();
  return words.some((word) => source.includes(word.toLowerCase()));
}

function latestPerformance(employee) {
  return employee.performanceRecords?.[0] || { rating: 'B', score: 80, strengths: [], improvements: [], managerComment: '' };
}

function averageAttendance(employee) {
  const records = employee.attendanceRecords || [];
  if (!records.length) return 85;
  return Math.round(records.reduce((sum, item) => sum + (Number(item.stability) || 0), 0) / records.length);
}

export function analyzeEmployeeLocally(employee) {
  const perf = latestPerformance(employee);
  const source = JSON.stringify(employee);
  const projectCount = employee.projects?.length || 0;
  const trainingCount = employee.education?.trainings?.length || 0;
  const certCount = employee.education?.certificates?.length || 0;
  const learningHours = employee.learning?.completedHours || 0;
  const attendance = averageAttendance(employee);
  const rating = perf.rating || 'B';
  const ratingBoost = rating.includes('A') ? 7 : rating.includes('B+') ? 3 : rating.includes('B') ? 1 : -2;
  const hasData = includesAny(source, ['数据', '分析', '看板', '治理', '量化']);
  const hasAi = includesAny(source, ['AI', 'Prompt', 'Dify', '智能体', '知识库', '自动化']);
  const hasHr = includesAny(source, ['招聘', '员工关系', '劳动', 'HR', 'HCM', 'EHR', '人力']);
  const hasPM = includesAny(source, ['项目', 'PMO', '需求', '风险', '上线', '实施']);
  const hasCommunication = includesAny(source, ['沟通', '协调', '跨部门', '汇报', '表达', '客户']);
  const hasBusiness = includesAny(source, ['业务', '经营', '客户', '制造业', '流程', '组织']);

  const scores = {
    professional: clampScore(70 + ratingBoost + certCount * 2 + (hasHr || hasAi ? 10 : 3)),
    delivery: clampScore(68 + ratingBoost + projectCount * 3 + (hasPM ? 10 : 4)),
    collaboration: clampScore(66 + ratingBoost + (hasCommunication ? 12 : 4)),
    learning: clampScore(64 + Math.min(12, Math.round(learningHours / 8)) + trainingCount * 2 + (hasAi ? 8 : 2)),
    business: clampScore(63 + ratingBoost + (hasBusiness ? 12 : 4) + (hasData ? 4 : 0)),
    execution: clampScore(58 + Math.round(attendance * 0.32) + ratingBoost)
  };

  const copy = {
    professional: {
      summary: '专业能力主要来自 HCM/EHR 项目、产品设计、系统实施与 AI 工具实践的复合经验。',
      evidence: [
        `${employee.education?.degree || '学历待补充'} / ${employee.education?.major || '专业待补充'}`,
        `证书与培训：${[...(employee.education?.certificates || []), ...(employee.education?.trainings || [])].slice(0, 4).join('、') || '暂无记录'}`,
        `项目技能：${employee.projects?.flatMap((p) => p.skills || []).slice(0, 6).join('、') || '暂无项目技能'}`
      ],
      risk: '建议把经验沉淀为标准方法论、能力模型和可复用产品方案。'
    },
    delivery: {
      summary: '项目交付能力来自多个人力资源数字化项目的需求调研、方案设计、测试验收和上线交付。',
      evidence: employee.projects?.slice(0, 3).map((p) => `${p.name}：${p.outcome}`) || [],
      risk: '后续可加强里程碑、投入产出和上线后运营指标的量化呈现。'
    },
    collaboration: {
      summary: '沟通协作能力由跨部门需求确认、客户沟通、开发测试协同和业务方推进记录综合判断。',
      evidence: [perf.managerComment || '暂无主管评价', `优势项：${perf.strengths?.join('、') || '暂无'}`],
      risk: '建议进一步提升面向高层或业务负责人的结构化汇报能力。'
    },
    learning: {
      summary: '学习成长能力体现在持续补充 Dify 工作流、AI 应用、低代码和 HCM 产品规划能力。',
      evidence: [`累计学习：${learningHours} 小时`, `近期学习：${employee.learning?.recent?.join('、') || '暂无'}`, employee.learning?.selfUpdate || '暂无自我发展描述'],
      risk: '建议把学习成果转化为可演示作品、复盘文档和业务场景解决方案。'
    },
    business: {
      summary: '业务理解来自对组织、人事、考勤、薪酬、绩效、人才发展等 HCM 模块的端到端理解。',
      evidence: [employee.projects?.[0]?.contribution || '暂无项目贡献', employee.projects?.[0]?.outcome || '暂无项目成果', `目标岗位：${employee.targetRole || '待填写'}`],
      risk: '下一步需要把 HR 业务理解进一步升级为企业管理和经营价值表达。'
    },
    execution: {
      summary: '执行稳定性结合绩效记录、出勤稳定性和项目推进记录，仅作为辅助维度。',
      evidence: [`近期绩效：${rating}`, `平均出勤稳定性：${attendance}%`, employee.attendanceRecords?.[0]?.note || '暂无考勤备注'],
      risk: '考勤数据只作为辅助信号，不直接代表能力水平。'
    }
  };

  const items = dimensions.map((dimension) => ({
    ...dimension,
    score: scores[dimension.key],
    level: getLevel(scores[dimension.key]),
    ...copy[dimension.key]
  }));
  const top = [...items].sort((a, b) => b.score - a.score).slice(0, 2);
  const gaps = [...items].sort((a, b) => a.score - b.score).slice(0, 2);
  const target = employee.targetRole || employee.targetDirection || '目标岗位';

  return {
    source: 'local-database-model',
    overall: Math.round(items.reduce((sum, item) => sum + item.score, 0) / items.length),
    dimensions: items,
    strengths: top.map((item) => `${item.label}：${item.summary}`),
    gaps: gaps.map((item) => `${item.label}：${item.risk}`),
    priorities: gaps.map((item) => item.label),
    recommendation: `建议围绕「${target}」建立 AI+HR 方向的成长路径：用现有 HCM 项目经验作为业务底座，补齐 ${gaps.map((gap) => gap.label).join('、')} 的证据，并形成可演示、可复用、可汇报的项目成果。`,
    learningResources: [
      'Dify 工作流编排与企业知识库实战',
      'AI+HR 场景设计：能力模型、人才发展、绩效分析',
      'HCM 产品经理方法论：PRD、流程建模、数据口径、集成方案',
      '项目复盘与高层汇报：价值量化、风险控制、收益表达'
    ],
    developmentPlan: [
      {
        phase: '0-30 天',
        focus: '作品化与标准化',
        actions: ['完成员工发展规划 Demo 的数据读取与能力分析闭环', '整理 HCM 项目案例库和能力证据清单', '输出一版 AI+HR 场景说明文档'],
        output: '可演示 Demo、项目案例包、能力证据清单'
      },
      {
        phase: '31-60 天',
        focus: 'AI 工作流能力提升',
        actions: ['接入 Dify 能力分析工作流', '沉淀标准 JSON 输出规范', '补充员工发展计划、学习推荐和主管确认机制'],
        output: 'Dify 工作流、结构化分析结果、30/60/90 天发展计划'
      },
      {
        phase: '61-90 天',
        focus: '业务价值表达',
        actions: ['增加 HR 汇总看板和团队能力短板分析', '将个人项目经验包装为企业 AI 应用落地方案', '准备面试演示话术和关键问答'],
        output: 'HR 看板、AI+企业管理方案、面试演示材料'
      }
    ],
    caution: '当前分析基于本地标准数据和规则模型生成，适合 Demo 演示；正式应用时建议由 Dify/大模型工作流输出并由员工、主管、HRBP 共同确认。'
  };
}
