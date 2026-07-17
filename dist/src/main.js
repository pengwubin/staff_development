const employees = [
  {
    id: 'e-001',
    employeeNo: 'HR2026001',
    name: '林悦',
    phone: '13901680126',
    email: 'linyue@example.com',
    company: '和惠源集团',
    department: '人力资源中心',
    subDepartment: '招聘与员工关系组',
    role: '招聘与员工关系专员',
    level: 'P2',
    status: '在职',
    hireDate: '2024-03-18',
    tenure: '2年4个月',
    location: '深圳总部',
    employmentType: '全日制合同工',
    targetDirection: 'HRBP 方向',
    targetRole: '业务型 HRBP',
    basicTags: ['制造业', '校招', '员工关系', '跨部门沟通'],
    projects: [
      {
        name: '2026 届校招流程优化',
        cycle: '2025.09-2026.01',
        role: '项目执行负责人',
        contribution: '主导岗位画像模板、面试邀约节奏和候选人反馈闭环。',
        outcome: '将简历筛选到面试邀约周期从 5 天压缩至 2 天，沉淀岗位画像模板 12 份。',
        skills: ['招聘运营', '流程优化', '数据看板', '跨部门协作'],
        status: '已结项'
      },
      {
        name: '一线员工关系问题闭环',
        cycle: '2025.03-2025.12',
        role: 'HR 协调人',
        contribution: '跟进咨询、访谈记录、问题分类和处理清单。',
        outcome: '完成 38 起员工咨询与冲突跟进，形成常见问题处理清单。',
        skills: ['员工沟通', '劳动法规', '问题跟进'],
        status: '进行中'
      }
    ],
    education: {
      degree: '本科',
      major: '人力资源管理',
      school: '华南师范大学',
      certificates: ['企业人力资源管理师三级', '劳动关系协调专题培训'],
      trainings: ['HR 数据分析入门', '结构化面试工作坊']
    },
    performanceRecords: [
      {
        period: '2026 H1',
        rating: 'A-',
        score: 88,
        goals: '校招周期压缩、员工关系闭环、招聘数据看板维护',
        managerComment: '执行稳定，能主动推动跨部门事项。对业务经营指标的理解还可以继续加强，建议增加业务复盘和组织诊断训练。',
        strengths: ['执行推进', '沟通协调', '流程沉淀'],
        improvements: ['业务理解', '数据洞察', '方案影响力']
      },
      {
        period: '2025 H2',
        rating: 'B+',
        score: 84,
        goals: '员工咨询响应、校招执行支持、入职材料优化',
        managerComment: '基础工作质量稳定，响应及时，后续可增强对业务部门的主动洞察。',
        strengths: ['响应效率', '材料规范'],
        improvements: ['业务复盘', '数据分析']
      }
    ],
    attendanceRecords: [
      { month: '2026-01', attendanceDays: 21, late: 0, leave: 0, overtimeHours: 16, stability: 96, note: '校招复盘期加班较多' },
      { month: '2026-02', attendanceDays: 18, late: 1, leave: 0.5, overtimeHours: 8, stability: 90, note: '春节后补充半天事假' },
      { month: '2026-03', attendanceDays: 22, late: 1, leave: 0, overtimeHours: 11, stability: 91, note: '无旷工记录' }
    ],
    learning: {
      completedHours: 26,
      recent: ['完成 HR 数据分析入门课程', '参与结构化面试校准会'],
      selfUpdate: '希望从招聘执行角色逐步转向能支持业务部门的人力资源伙伴角色。'
    }
  },
  {
    id: 'e-002',
    employeeNo: 'DT2024018',
    name: '周明',
    phone: '13611860384',
    email: 'zhouming@example.com',
    company: '和惠源集团',
    department: '数字化转型办公室',
    subDepartment: '流程与数据项目组',
    role: '项目管理专员',
    level: 'P3',
    status: '在职',
    hireDate: '2023-06-01',
    tenure: '3年1个月',
    location: '深圳总部',
    employmentType: '全日制合同工',
    targetDirection: '复合型项目管理',
    targetRole: 'AI 项目经理',
    basicTags: ['项目管理', '数据治理', '系统上线', '供应链'],
    projects: [
      {
        name: '供应链报表自动化',
        cycle: '2025.08-2026.02',
        role: '项目 PMO',
        contribution: '拆解里程碑、组织需求澄清、维护上线风险清单。',
        outcome: '协调 IT、财务、供应链三方完成 8 张核心报表上线，月度汇总时间减少 60%。',
        skills: ['项目计划', '需求澄清', '数据治理', '风险管理'],
        status: '已结项'
      },
      {
        name: 'AI 知识库试点',
        cycle: '2026.03-2026.06',
        role: '业务接口人',
        contribution: '梳理高频问答、标签口径和灰度反馈流程。',
        outcome: '收集 240 条高频问答，完成标签分类和灰度反馈，推动 2 个部门试用。',
        skills: ['AI 应用', '知识库整理', '用户反馈'],
        status: '进行中'
      }
    ],
    education: {
      degree: '硕士',
      major: '管理科学与工程',
      school: '暨南大学',
      certificates: ['PMP 备考中', '数据分析师基础认证'],
      trainings: ['敏捷项目管理', '低代码流程搭建']
    },
    performanceRecords: [
      {
        period: '2026 H1',
        rating: 'B+',
        score: 85,
        goals: '报表自动化上线、AI 知识库试点、项目风险管理',
        managerComment: '项目计划意识较强，能跟进复杂事项。需要提升向上汇报的结构化表达，并加强对业务价值的量化呈现。',
        strengths: ['项目推进', '系统思维', '学习意愿'],
        improvements: ['高层汇报', '价值量化', '团队影响力']
      },
      {
        period: '2025 H2',
        rating: 'B',
        score: 81,
        goals: '数据治理需求整理、供应链报表需求澄清',
        managerComment: '计划跟进较稳，但关键节点的风险预判还需提前。',
        strengths: ['需求澄清', '跟进意识'],
        improvements: ['风险预判', '资源协调']
      }
    ],
    attendanceRecords: [
      { month: '2026-01', attendanceDays: 21, late: 1, leave: 0, overtimeHours: 18, stability: 88, note: '上线准备期加班明显' },
      { month: '2026-02', attendanceDays: 18, late: 1, leave: 1, overtimeHours: 7, stability: 86, note: '一次病假已备案' },
      { month: '2026-03', attendanceDays: 22, late: 1, leave: 0, overtimeHours: 13, stability: 87, note: '考勤异常集中在项目上线期' }
    ],
    learning: {
      completedHours: 38,
      recent: ['完成敏捷项目管理训练营', '自学 Prompt 工作流设计'],
      selfUpdate: '想把项目管理经验和 AI 工具结合，未来负责企业 AI 应用落地项目。'
    }
  },
  {
    id: 'e-003',
    employeeNo: 'CS2022056',
    name: '陈安',
    phone: '13710062580',
    email: 'chenan@example.com',
    company: '和惠源集团',
    department: '客户运营部',
    subDepartment: '重点客户经营组',
    role: '高级客户成功顾问',
    level: 'P4',
    status: '在职',
    hireDate: '2021-12-06',
    tenure: '4年7个月',
    location: '广州分部',
    employmentType: '全日制合同工',
    targetDirection: '专家路线',
    targetRole: '客户经营专家',
    basicTags: ['客户成功', '续约', '方案呈现', '知识沉淀'],
    projects: [
      {
        name: '重点客户续约专项',
        cycle: '2025.07-2026.03',
        role: '客户经营负责人',
        contribution: '主导客户问题诊断、续约风险识别和方案呈现。',
        outcome: '维护 18 家重点客户，续约率 94%，输出行业客户问题地图。',
        skills: ['客户经营', '商业谈判', '方案呈现', '问题诊断'],
        status: '已结项'
      },
      {
        name: '客户知识库搭建',
        cycle: '2026.01-2026.06',
        role: '内容负责人',
        contribution: '整理客户场景、问题分类、答复模板和新人培训材料。',
        outcome: '整理 120 个客户问题案例，形成客户问题分类和答复模板。',
        skills: ['知识沉淀', '培训赋能', '业务理解'],
        status: '进行中'
      }
    ],
    education: {
      degree: '本科',
      major: '市场营销',
      school: '广东财经大学',
      certificates: ['客户成功管理认证'],
      trainings: ['商业表达', '行业解决方案设计']
    },
    performanceRecords: [
      {
        period: '2026 H1',
        rating: 'A',
        score: 92,
        goals: '重点客户续约、客户知识库、行业问题地图',
        managerComment: '客户理解和方案表达突出，能承担关键客户沟通。建议进一步沉淀方法论，并带教新人形成可复制能力。',
        strengths: ['客户洞察', '业务理解', '方案表达'],
        improvements: ['带教新人', '方法论沉淀', '数据化复盘']
      },
      {
        period: '2025 H2',
        rating: 'A-',
        score: 89,
        goals: '客户经营方案、续约风险跟进、内部经验分享',
        managerComment: '客户经营结果稳定，经验输出可以更系统。',
        strengths: ['关键客户沟通', '续约推动'],
        improvements: ['方法沉淀', '团队赋能']
      }
    ],
    attendanceRecords: [
      { month: '2026-01', attendanceDays: 21, late: 0, leave: 0, overtimeHours: 9, stability: 97, note: '客户拜访 2 次' },
      { month: '2026-02', attendanceDays: 18, late: 0, leave: 0, overtimeHours: 5, stability: 96, note: '无异常' },
      { month: '2026-03', attendanceDays: 22, late: 0, leave: 0.5, overtimeHours: 8, stability: 95, note: '客户拜访 2 次，半天调休' }
    ],
    learning: {
      completedHours: 18,
      recent: ['参加行业解决方案设计课程'],
      selfUpdate: '希望成为客户经营专家，同时希望有机会承担内部培训和新人带教。'
    }
  }
];

const dimensions = [
  { key: 'professional', label: '专业能力', icon: '◇', color: '#0f766e' },
  { key: 'delivery', label: '项目交付', icon: '▣', color: '#2563eb' },
  { key: 'collaboration', label: '沟通协作', icon: '◎', color: '#d97706' },
  { key: 'learning', label: '学习成长', icon: '△', color: '#7c3aed' },
  { key: 'business', label: '业务理解', icon: '◈', color: '#be123c' },
  { key: 'execution', label: '执行稳定性', icon: '✓', color: '#15803d' }
];

const importTemplate = JSON.stringify([
  {
    name: '张力华',
    employeeNo: 'HR2026032',
    phone: '13991686345',
    email: 'pp@163.com',
    company: '深圳市和惠源电子科技有限公司',
    department: '深圳集团总部',
    subDepartment: '厂务管理',
    role: '人事专员',
    level: 'P2',
    status: '在职',
    hireDate: '2025-09-01',
    employmentType: '全日制合同工',
    targetRole: '员工关系专员',
    projects: [
      {
        name: '入职流程材料规范化',
        cycle: '2026.01-2026.03',
        role: '执行人',
        contribution: '整理入职材料清单并跟进异常补齐。',
        outcome: '新员工材料一次性提交完整率提升至 93%。',
        skills: ['流程执行', '材料审核'],
        status: '已结项'
      }
    ],
    performanceRecords: [
      {
        period: '2026 H1',
        rating: 'B+',
        score: 84,
        goals: '员工档案维护、入职材料审核、考勤异常跟进',
        managerComment: '基础工作稳定，后续可增强跨部门沟通和数据复盘。',
        strengths: ['执行稳定', '材料规范'],
        improvements: ['沟通协作', '数据复盘']
      }
    ],
    attendanceRecords: [
      { month: '2026-03', attendanceDays: 22, late: 0, leave: 0, overtimeHours: 6, stability: 95, note: '无异常' }
    ],
    education: {
      degree: '本科',
      major: '工商管理',
      school: '深圳大学',
      certificates: ['人力资源基础实务'],
      trainings: ['员工档案管理']
    },
    learning: {
      completedHours: 12,
      recent: ['员工档案管理'],
      selfUpdate: '希望提升员工关系处理和数据分析能力。'
    }
  }
], null, 2);

let state = {
  view: 'list',
  selectedId: employees[0].id,
  employees: [...employees],
  dataSource: '内置演示数据',
  importDraft: importTemplate,
  importMode: 'append',
  importError: '',
  importResult: '',
  detailTab: 'projects',
  analysisById: {},
  analysisJobById: {},
  analysisLoadingId: '',
  analysisError: ''
};

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function uniqueId() {
  return `e-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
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

function selectedEmployee() {
  return state.employees.find((item) => item.id === state.selectedId) || state.employees[0];
}

function latestPerformance(employee) {
  if (employee.performanceRecords?.length) return employee.performanceRecords[0];
  if (employee.performance) {
    return {
      period: '最近周期',
      rating: employee.performance.rating || '-',
      score: employee.performance.score || 82,
      goals: '',
      managerComment: employee.performance.managerComment || '',
      strengths: employee.performance.strengths || [],
      improvements: employee.performance.improvements || []
    };
  }
  return { period: '-', rating: '-', score: 0, goals: '', managerComment: '', strengths: [], improvements: [] };
}

function averageAttendance(employee) {
  const records = employee.attendanceRecords || [];
  if (records.length) {
    return Math.round(records.reduce((sum, item) => sum + (Number(item.stability) || 0), 0) / records.length);
  }
  return Number(employee.attendance?.stability) || 0;
}

function normalizeEmployee(input) {
  const item = { ...input };
  item.id = item.id || uniqueId();
  item.employeeNo = item.employeeNo || item.code || `EMP${String(state.employees.length + 1).padStart(4, '0')}`;
  item.name = item.name || '未命名员工';
  item.company = item.company || '和惠源集团';
  item.department = item.department || '部门待补充';
  item.subDepartment = item.subDepartment || '';
  item.role = item.role || '岗位待补充';
  item.level = item.level || '';
  item.status = item.status || '在职';
  item.hireDate = item.hireDate || '';
  item.tenure = item.tenure || '';
  item.location = item.location || '';
  item.employmentType = item.employmentType || '';
  item.targetDirection = item.targetDirection || '';
  item.targetRole = item.targetRole || '';
  item.basicTags = Array.isArray(item.basicTags) ? item.basicTags : [];
  item.projects = Array.isArray(item.projects) ? item.projects : [];
  item.performanceRecords = Array.isArray(item.performanceRecords) ? item.performanceRecords : [];
  item.attendanceRecords = Array.isArray(item.attendanceRecords) ? item.attendanceRecords : [];
  item.education = item.education || {};
  item.learning = item.learning || { completedHours: 0, recent: [], selfUpdate: '' };
  return item;
}

function parseCsvRows(text) {
  const rows = [];
  let row = [];
  let current = '';
  let quoted = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];

    if (char === '"' && quoted && next === '"') {
      current += '"';
      index += 1;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === ',' && !quoted) {
      row.push(current.trim());
      current = '';
    } else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && next === '\n') index += 1;
      row.push(current.trim());
      if (row.some(Boolean)) rows.push(row);
      row = [];
      current = '';
    } else {
      current += char;
    }
  }

  row.push(current.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

function parseImport(text) {
  const trimmed = text.trim();
  if (!trimmed) throw new Error('导入内容为空');

  if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
    const parsed = JSON.parse(trimmed);
    return (Array.isArray(parsed) ? parsed : [parsed]).map(normalizeEmployee);
  }

  const rows = parseCsvRows(trimmed);
  const headers = rows.shift()?.map((item) => item.trim()) || [];
  if (!headers.length) throw new Error('CSV 缺少表头');
  return rows.map((row) => {
    const item = {};
    headers.forEach((header, index) => {
      item[header] = row[index] || '';
    });
    return normalizeEmployee(item);
  });
}

function includesAny(text, words) {
  const source = text.toLowerCase();
  return words.some((word) => source.includes(word.toLowerCase()));
}

function createAnalysis(employee) {
  const perf = latestPerformance(employee);
  const source = JSON.stringify(employee);
  const projectCount = employee.projects?.length || 0;
  const trainingCount = employee.education?.trainings?.length || 0;
  const certCount = employee.education?.certificates?.length || 0;
  const learningHours = employee.learning?.completedHours || 0;
  const attendance = averageAttendance(employee) || 80;
  const rating = perf.rating || 'B';
  const ratingBoost = rating.includes('A') ? 7 : rating.includes('B+') ? 3 : rating.includes('B') ? 1 : -2;

  const hasData = includesAny(source, ['数据', '分析', '看板', '治理', '量化']);
  const hasAi = includesAny(source, ['AI', 'Prompt', '知识库', '自动化']);
  const hasHr = includesAny(source, ['招聘', '员工关系', '劳动', 'HR', '人力']);
  const hasCustomer = includesAny(source, ['客户', '续约', '方案', '经营']);
  const hasPM = includesAny(source, ['项目', 'PMO', '敏捷', '风险', '上线']);
  const hasTraining = includesAny(source, ['培训', '带教', '学习', '课程']);
  const hasCommunication = includesAny(source, ['沟通', '协调', '跨部门', '汇报', '表达', '谈判']);
  const hasBusiness = includesAny(source, ['业务', '经营', '客户', '供应链', '价值', '组织诊断']);

  const scores = {
    professional: clampScore(70 + ratingBoost + certCount * 2 + (hasHr || hasAi || hasCustomer ? 8 : 3)),
    delivery: clampScore(68 + ratingBoost + projectCount * 4 + (hasPM ? 9 : 4)),
    collaboration: clampScore(66 + ratingBoost + (hasCommunication ? 12 : 4)),
    learning: clampScore(64 + Math.min(10, Math.round(learningHours / 5)) + trainingCount * 3 + (hasTraining || hasAi ? 7 : 2)),
    business: clampScore(63 + ratingBoost + (hasBusiness ? 12 : 4) + (hasData ? 4 : 0)),
    execution: clampScore(58 + Math.round(attendance * 0.32) + ratingBoost)
  };

  const copy = {
    professional: {
      summary: '从岗位经历、证书和项目技能看，专业基础已能支撑当前岗位工作。',
      evidence: [
        `${employee.education?.degree || '学历'} / ${employee.education?.major || '专业信息待补充'}`,
        `证书与培训：${[...(employee.education?.certificates || []), ...(employee.education?.trainings || [])].slice(0, 3).join('、') || '暂无记录'}`,
        `项目技能：${employee.projects?.flatMap((p) => p.skills || []).slice(0, 4).join('、') || '暂无项目技能'}`
      ],
      risk: scores.professional < 78 ? '专业证据较分散，建议补充可验证的成果材料。' : '建议继续沉淀方法论，避免能力只停留在经验描述。'
    },
    delivery: {
      summary: '项目交付能力主要来自跨部门项目、流程优化或客户专项中的结果表现。',
      evidence: employee.projects?.map((p) => `${p.name}：${p.outcome}`).slice(0, 3) || [],
      risk: scores.delivery < 78 ? '缺少独立负责完整项目的证据，后续可安排小型项目主责。' : '可进一步补充项目复盘与量化收益，让交付价值更清晰。'
    },
    collaboration: {
      summary: '沟通协作能力由跨部门事项、客户沟通、员工关系或汇报反馈综合推断。',
      evidence: [perf.managerComment || '暂无主管评语', `优势标签：${perf.strengths?.join('、') || '暂无'}`],
      risk: scores.collaboration < 78 ? '协作反馈仍偏间接，建议增加主管或项目干系人评价。' : '下一步可从执行协调提升到影响他人和推动共识。'
    },
    learning: {
      summary: '学习成长能力结合学习时长、近期课程、证书计划和自我发展表述判断。',
      evidence: [`累计学习：${learningHours} 小时`, `近期学习：${employee.learning?.recent?.join('、') || '暂无'}`, `自我更新：${employee.learning?.selfUpdate || '暂无'}`],
      risk: scores.learning < 78 ? '学习输入有记录，但与目标岗位的连接还不够明确。' : '建议将学习成果转化为项目实践或内部分享。'
    },
    business: {
      summary: '业务理解来自对经营指标、客户问题、组织需求或业务流程的表达深度。',
      evidence: [employee.projects?.[0]?.outcome || '暂无项目成果', perf.managerComment || '暂无主管评语', `目标方向：${employee.targetDirection || '待填写'}`],
      risk: scores.business < 78 ? '业务价值表达不够量化，建议加入经营指标或业务场景复盘。' : '可继续把业务理解转化为可复制方案和培训材料。'
    },
    execution: {
      summary: '执行稳定性结合绩效等级、考勤稳定性和项目跟进记录，仅作为辅助维度。',
      evidence: [`绩效等级：${rating}`, `考勤稳定性：${attendance}%`, employee.attendanceRecords?.[0]?.note || employee.attendance?.abnormal || '暂无异常摘要'],
      risk: employee.attendance?.note || '考勤数据仅用于辅助分析，不直接代表能力。'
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
    overall: Math.round(items.reduce((sum, item) => sum + item.score, 0) / items.length),
    dimensions: items,
    strengths: top.map((item) => `${item.label}：${item.summary}`),
    gaps: gaps.map((item) => `${item.label}：${item.risk}`),
    priorities: gaps.map((item) => item.label),
    recommendation: `建议围绕「${target}」建立一个 90 天成长闭环：先补齐 ${gaps.map((gap) => gap.label).join('、')} 的证据，再选择一个可验证的实践任务，由主管或 HRBP 在月度复盘中确认进展。`,
    learningResources: [`${gaps[0].label}专项课程或内部案例包`, `${target}岗位能力对标清单`, '项目复盘模板与主管反馈记录表'],
    developmentPlan: [
      {
        phase: '0-30 天',
        focus: `${gaps[0].label}证据补齐`,
        actions: ['整理关键项目复盘材料', '补充能力证据与量化成果', '与主管确认目标岗位能力要求'],
        output: '能力证据清单和项目复盘文档'
      },
      {
        phase: '31-60 天',
        focus: `${gaps[1].label}专项提升`,
        actions: ['选择一门专项课程或内部案例包', '承担一个可验证的实践任务', '每两周记录一次进展反馈'],
        output: '专项学习记录和实践任务成果'
      },
      {
        phase: '61-90 天',
        focus: `${target}路径验证`,
        actions: ['完成一次阶段汇报', '沉淀可复用模板或方法论', '由 HRBP、主管和员工共同复盘下一阶段计划'],
        output: '90 天发展复盘和下一阶段行动计划'
      }
    ],
    caution: '本模型用于发展建议，不用于自动定级、淘汰或薪酬决策；结论需由 HRBP、主管和员工本人共同确认。'
  };
}

function metric(label, value, tone = '') {
  return `<span class="metric-pill ${tone}"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value || '-')}</strong></span>`;
}

function field(label, value, required = false) {
  return `<div class="info-field"><span>${required ? '<b>*</b>' : ''}${escapeHtml(label)}</span><strong>${escapeHtml(value || '-')}</strong></div>`;
}

function tagList(items) {
  return (items || []).map((tag) => `<span>${escapeHtml(tag)}</span>`).join('');
}

function navButton(view, label, icon) {
  return `<button type="button" class="nav-button ${state.view === view ? 'active' : ''}" data-view="${view}" aria-label="${escapeHtml(label)}"><span>${icon}</span><b>${escapeHtml(label)}</b></button>`;
}

function renderRadar(items) {
  const size = 280;
  const center = size / 2;
  const maxRadius = 104;
  const points = items.map((item, index) => {
    const angle = (Math.PI * 2 * index) / items.length - Math.PI / 2;
    const radius = (item.score / 100) * maxRadius;
    return { x: center + Math.cos(angle) * radius, y: center + Math.sin(angle) * radius };
  });
  const polygon = points.map((point) => `${point.x},${point.y}`).join(' ');
  const rings = [0.25, 0.5, 0.75, 1].map((ring) => {
    const ringPoints = items.map((_, index) => {
      const angle = (Math.PI * 2 * index) / items.length - Math.PI / 2;
      return `${center + Math.cos(angle) * maxRadius * ring},${center + Math.sin(angle) * maxRadius * ring}`;
    });
    return `<polygon points="${ringPoints.join(' ')}" class="radar-ring"></polygon>`;
  }).join('');
  const axes = items.map((item, index) => {
    const angle = (Math.PI * 2 * index) / items.length - Math.PI / 2;
    const axisEnd = { x: center + Math.cos(angle) * maxRadius, y: center + Math.sin(angle) * maxRadius };
    const label = { x: center + Math.cos(angle) * (maxRadius + 28), y: center + Math.sin(angle) * (maxRadius + 28) };
    return `<g><line x1="${center}" y1="${center}" x2="${axisEnd.x}" y2="${axisEnd.y}" class="radar-axis"></line><text x="${label.x}" y="${label.y}" text-anchor="middle" dominant-baseline="middle" class="radar-label">${escapeHtml(item.label)}</text></g>`;
  }).join('');
  const dots = points.map((point) => `<circle cx="${point.x}" cy="${point.y}" r="4.5" class="radar-dot"></circle>`).join('');
  return `<div class="radar-shell" aria-label="能力雷达图"><svg viewBox="0 0 ${size} ${size}" role="img">${rings}${axes}<polygon points="${polygon}" class="radar-area"></polygon>${dots}</svg></div>`;
}

function table(headers, rows, emptyText) {
  if (!rows.length) return `<div class="empty-table">${escapeHtml(emptyText)}</div>`;
  return `
    <div class="table-wrap">
      <table>
        <thead><tr>${headers.map((header) => `<th>${escapeHtml(header)}</th>`).join('')}</tr></thead>
        <tbody>${rows.join('')}</tbody>
      </table>
    </div>
  `;
}

function renderDevelopmentPlan(plan = []) {
  if (!plan.length) return '';
  return `
    <section class="learning-box">
      <div class="section-heading"><span class="title-icon">▦</span><h3>发展学习计划</h3></div>
      <div class="plan-list">
        ${plan.map((item) => `
          <article class="plan-item">
            <span>${escapeHtml(item.phase)}</span>
            <h4>${escapeHtml(item.focus)}</h4>
            <ul>${(item.actions || []).map((action) => `<li>${escapeHtml(action)}</li>`).join('')}</ul>
            <p>${escapeHtml(item.output || '')}</p>
          </article>
        `).join('')}
      </div>
    </section>
  `;
}

function evidenceLabel(item) {
  if (!item) return '';
  if (typeof item === 'string') return item;
  return item.content || item.evidence || item.summary || item.title || JSON.stringify(item);
}

function parseInlineJson(value) {
  if (typeof value !== 'string') return null;
  const text = value.trim();
  if (!text || !/^[\[{]/.test(text)) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function displayText(item) {
  if (!item) return '';
  if (typeof item === 'string') {
    const parsed = parseInlineJson(item);
    if (Array.isArray(parsed)) return parsed.map(displayText).filter(Boolean).join('；');
    if (parsed && typeof parsed === 'object') return displayText(parsed);
    return item;
  }
  if (Array.isArray(item)) return item.map(displayText).filter(Boolean).join('；');
  if (item.priority) {
    const actions = Array.isArray(item.actions) ? item.actions.map(displayText).filter(Boolean).join('；') : '';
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
  return item.content || item.summary || item.label || item.name || item.description || item.title || '';
}

function resourceLabel(item) {
  return displayText(item);
}

function renderShell(content) {
  return `
    <main class="app">
      <header class="topbar compact">
        <div>
          <p class="eyebrow">AI Talent Growth Console</p>
          <h1>员工发展规划 Demo</h1>
        </div>
        <nav class="view-nav" aria-label="页面导航">
          ${navButton('list', '档案列表', '▤')}
          ${navButton('detail', '档案详情', '▥')}
          ${navButton('analysis', '能力分析', '◇')}
        </nav>
      </header>
      ${content}
    </main>
  `;
}

function renderListPage() {
  const totalProjects = state.employees.reduce((sum, item) => sum + (item.projects?.length || 0), 0);
  const totalPerf = state.employees.reduce((sum, item) => sum + (item.performanceRecords?.length || 0), 0);
  const totalAttendance = state.employees.reduce((sum, item) => sum + (item.attendanceRecords?.length || 0), 0);

  const rows = state.employees.map((employee) => {
    const perf = latestPerformance(employee);
    return `
      <tr>
        <td>
          <button type="button" class="employee-link" data-open-detail="${employee.id}">
            <span class="mini-avatar">${escapeHtml(employee.name.slice(0, 1))}</span>
            <span><strong>${escapeHtml(employee.name)}</strong><small>${escapeHtml(employee.employeeNo)}</small></span>
          </button>
        </td>
        <td>${escapeHtml(employee.department)}<small>${escapeHtml(employee.subDepartment || employee.location || '')}</small></td>
        <td>${escapeHtml(employee.role)}<small>${escapeHtml(employee.level || '-')}</small></td>
        <td>${metric('项目', employee.projects?.length || 0)}${metric('绩效', perf.rating || '-')} ${metric('考勤', `${averageAttendance(employee)}%`)}</td>
        <td><div class="tag-wrap compact-tags">${tagList(employee.basicTags?.slice(0, 3))}</div></td>
        <td class="row-actions"><button type="button" class="icon-button" data-open-detail="${employee.id}" title="查看详情">▥</button><button type="button" class="icon-button" data-open-analysis="${employee.id}" title="能力分析">◇</button></td>
      </tr>
    `;
  });

  return renderShell(`
    <section class="page-grid list-layout">
      <div class="panel page-panel">
        <div class="panel-title split">
          <div class="title-inline"><span class="title-icon">▤</span><div><h2>员工档案列表</h2><p>${state.employees.length} 名员工</p></div></div>
          <div class="top-actions">${metric('数据来源', state.dataSource)}${metric('项目记录', totalProjects)}${metric('绩效记录', totalPerf)}${metric('考勤记录', totalAttendance)}</div>
        </div>
        ${table(['员工', '组织', '岗位', '关键数据', '标签', '操作'], rows, '暂无员工档案')}
      </div>
      <aside class="panel import-panel">
        <div class="panel-title">
          <span class="title-icon">⇧</span>
          <div><h2>数据导入</h2><p>JSON / CSV</p></div>
        </div>
        <div class="segmented" role="group" aria-label="导入模式">
          <button type="button" class="${state.importMode === 'append' ? 'active' : ''}" data-import-mode="append">追加</button>
          <button type="button" class="${state.importMode === 'replace' ? 'active' : ''}" data-import-mode="replace">替换</button>
        </div>
        <textarea id="import-data" class="json-editor import-editor" spellcheck="false">${escapeHtml(state.importDraft)}</textarea>
        ${state.importError ? `<p class="json-error">${escapeHtml(state.importError)}</p>` : ''}
        ${state.importResult ? `<p class="json-success">${escapeHtml(state.importResult)}</p>` : ''}
        <div class="button-row">
          <button type="button" class="primary-button" id="apply-import"><span>⇧</span>导入</button>
          <button type="button" class="ghost-button" id="load-template"><span>↻</span>模板</button>
        </div>
      </aside>
    </section>
  `);
}

function renderDetailPage() {
  const employee = selectedEmployee();
  const perf = latestPerformance(employee);
  const detailTabs = [
    ['projects', '项目经历'],
    ['performance', '绩效数据'],
    ['attendance', '考勤数据'],
    ['education', '教育培训']
  ];

  const bodyByTab = {
    projects: table(
      ['项目名称', '周期', '角色', '主要贡献', '成果', '技能', '状态'],
      (employee.projects || []).map((item) => `<tr><td>${escapeHtml(item.name)}</td><td>${escapeHtml(item.cycle)}</td><td>${escapeHtml(item.role)}</td><td>${escapeHtml(item.contribution)}</td><td>${escapeHtml(item.outcome)}</td><td>${escapeHtml((item.skills || []).join('、'))}</td><td>${escapeHtml(item.status)}</td></tr>`),
      '暂无项目经历'
    ),
    performance: table(
      ['周期', '等级', '分数', '目标', '主管评价', '优势', '待提升'],
      (employee.performanceRecords || []).map((item) => `<tr><td>${escapeHtml(item.period)}</td><td>${escapeHtml(item.rating)}</td><td>${escapeHtml(item.score)}</td><td>${escapeHtml(item.goals)}</td><td>${escapeHtml(item.managerComment)}</td><td>${escapeHtml((item.strengths || []).join('、'))}</td><td>${escapeHtml((item.improvements || []).join('、'))}</td></tr>`),
      '暂无绩效数据'
    ),
    attendance: table(
      ['月份', '出勤天数', '迟到', '请假', '加班小时', '稳定性', '备注'],
      (employee.attendanceRecords || []).map((item) => `<tr><td>${escapeHtml(item.month)}</td><td>${escapeHtml(item.attendanceDays)}</td><td>${escapeHtml(item.late)}</td><td>${escapeHtml(item.leave)}</td><td>${escapeHtml(item.overtimeHours)}</td><td>${escapeHtml(item.stability)}%</td><td>${escapeHtml(item.note)}</td></tr>`),
      '暂无考勤数据'
    ),
    education: table(
      ['学历', '学校', '专业', '证书', '培训记录', '学习小时', '发展想法'],
      [`<tr><td>${escapeHtml(employee.education?.degree)}</td><td>${escapeHtml(employee.education?.school)}</td><td>${escapeHtml(employee.education?.major)}</td><td>${escapeHtml((employee.education?.certificates || []).join('、'))}</td><td>${escapeHtml((employee.education?.trainings || []).join('、'))}</td><td>${escapeHtml(employee.learning?.completedHours || 0)}</td><td>${escapeHtml(employee.learning?.selfUpdate || '')}</td></tr>`],
      '暂无教育培训数据'
    )
  };

  return renderShell(`
    <section class="panel page-panel detail-page">
      <div class="detail-toolbar">
        <button type="button" class="ghost-button" data-view="list"><span>‹</span>返回列表</button>
        <button type="button" class="primary-button" data-view="analysis"><span>◇</span>生成能力分析</button>
      </div>
      <div class="profile-summary">
        <div class="profile-identity">
          <div class="avatar large">${escapeHtml(employee.name.slice(0, 1))}</div>
          <div>
            <h2>${escapeHtml(employee.name)}</h2>
            <p>${escapeHtml(employee.role)} · ${escapeHtml(employee.department)}</p>
            <div class="tag-wrap">${tagList(employee.basicTags)}</div>
          </div>
        </div>
        <div class="profile-metrics">${metric('项目', employee.projects?.length || 0)}${metric('绩效', perf.rating || '-')}${metric('考勤', `${averageAttendance(employee)}%`)}${metric('学习', `${employee.learning?.completedHours || 0}h`)}</div>
      </div>
      <div class="info-grid form-like">
        ${field('员工编号', employee.employeeNo, true)}
        ${field('员工姓名', employee.name, true)}
        ${field('手机号码', employee.phone, true)}
        ${field('电子邮箱', employee.email)}
        ${field('公司名称', employee.company, true)}
        ${field('部门', employee.department)}
        ${field('员工子组', employee.subDepartment)}
        ${field('岗位', employee.role)}
        ${field('职级', employee.level)}
        ${field('入职日期', employee.hireDate)}
        ${field('员工状态', employee.status)}
        ${field('用工模式', employee.employmentType, true)}
        ${field('工作地点', employee.location)}
        ${field('目标岗位', employee.targetRole)}
      </div>
      <div class="subtable-tabs">
        ${detailTabs.map(([key, label]) => `<button type="button" class="${state.detailTab === key ? 'active' : ''}" data-detail-tab="${key}">${escapeHtml(label)}</button>`).join('')}
      </div>
      <div class="subtable-panel">${bodyByTab[state.detailTab]}</div>
    </section>
  `);
}

function renderAnalysisPage() {
  const employee = selectedEmployee();
  const analysis = state.analysisById[employee.id];
  const isLoading = state.analysisLoadingId === employee.id;
  if (isLoading) {
    return renderShell(`
      <section class="analysis-grid">
        <div class="panel page-panel analysis-loading-panel">
          <div class="loading-spinner" aria-hidden="true"></div>
          <h2>正在生成${escapeHtml(employee.name)}的能力分析</h2>
          <p>Dify 工作流正在读取员工档案、匹配岗位标准并生成发展计划，请稍候。</p>
        </div>
        <aside class="panel right-panel analysis-loading-side">
          <div class="skeleton-line wide"></div>
          <div class="skeleton-line"></div>
          <div class="skeleton-line short"></div>
        </aside>
      </section>
    `);
  }
  if (!analysis) {
    return renderShell(`
      <section class="panel page-panel analysis-empty-panel">
        <span class="title-icon">◇</span>
        <h2>${escapeHtml(employee.name)}的能力分析</h2>
        <p>尚未生成 Dify 能力分析结果。</p>
        ${state.analysisError ? `<p class="json-error">${escapeHtml(state.analysisError)}</p>` : ''}
        <button type="button" class="primary-button" data-refresh-analysis="${employee.id}"><span>◇</span>生成能力分析</button>
      </section>
    `);
  }
  const statusText = isLoading
    ? '正在生成能力分析...'
    : analysis.source === 'dify-workflow'
      ? 'Dify 工作流模型'
      : analysis.source === 'local-database-model'
        ? '本地数据库模型'
        : '本地模拟模型';

  return renderShell(`
    <section class="analysis-grid">
      <div class="panel page-panel">
        <div class="panel-title split">
          <div class="title-inline"><span class="title-icon">◇</span><div><h2>${escapeHtml(employee.name)}的能力分析</h2><p>${escapeHtml(statusText)} · ${escapeHtml(employee.targetRole || employee.targetDirection || '目标方向待填写')}</p></div></div>
          <div class="analysis-actions">
            <button type="button" class="ghost-button compact-action" data-refresh-analysis="${employee.id}" ${isLoading ? 'disabled' : ''}><span>↻</span>${isLoading ? '生成中' : '重新生成'}</button>
            <div class="overall-score"><span>综合指数</span><strong>${analysis.overall}</strong></div>
          </div>
        </div>
        <div class="model-hero">
          ${renderRadar(analysis.dimensions)}
          <div class="model-summary">
            <p class="summary-kicker">AI 模拟分析摘要</p>
            <h3>${escapeHtml(employee.name)}适合围绕「${escapeHtml(employee.targetRole || employee.targetDirection || '目标方向')}」建立成长路径。</h3>
            <p>${escapeHtml(analysis.recommendation)}</p>
            <div class="caution-box"><span>!</span><span>${escapeHtml(analysis.caution)}</span></div>
          </div>
        </div>
        <div class="dimension-grid">
          ${analysis.dimensions.map((item) => `<article class="dimension-card"><div class="dimension-head"><span class="dimension-icon" style="--accent:${item.color}">${item.icon}</span><div><h3>${escapeHtml(item.label)}</h3><p>${escapeHtml(item.level)}</p></div><strong>${item.score}</strong></div><div class="score-track" aria-hidden="true"><span style="width:${item.score}%;background:${item.color}"></span></div><p class="dimension-summary">${escapeHtml(item.summary)}</p><details><summary>查看证据与风险</summary><ul>${(item.evidence || []).map(evidenceLabel).filter(Boolean).map((evidence) => `<li>${escapeHtml(evidence)}</li>`).join('')}</ul><p class="risk-note">${escapeHtml(item.risk)}</p></details></article>`).join('')}
        </div>
      </div>
      <aside class="panel right-panel">
        <div class="panel-title"><span class="title-icon">✦</span><div><h2>发展建议</h2><p>从能力差距到行动计划</p></div></div>
        <section class="insight-section"><h3>核心优势</h3><ul class="insight-list positive">${analysis.strengths.map(displayText).filter(Boolean).map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul></section>
        <section class="insight-section"><h3>当前短板</h3><ul class="insight-list warning">${analysis.gaps.map(displayText).filter(Boolean).map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul></section>
        <section class="priority-box"><div><span class="title-icon">◎</span><h3>优先提升能力</h3></div><div class="priority-tags">${analysis.priorities.map(displayText).filter(Boolean).map((item) => `<span>${escapeHtml(item)}</span>`).join('')}</div></section>
        <section class="learning-box"><div class="section-heading"><span class="title-icon">▧</span><h3>推荐学习资料</h3></div>${(analysis.learningResources || []).map(resourceLabel).filter(Boolean).map((resource, index) => `<div class="learning-item"><span>${index + 1}</span><p>${escapeHtml(resource)}</p></div>`).join('')}</section>
        ${state.analysisError ? `<p class="json-error">${escapeHtml(state.analysisError)}</p>` : ''}
        ${renderDevelopmentPlan(analysis.developmentPlan)}
        <section class="extension-board"><h3>后续扩展入口</h3><button type="button">成长意愿雷达</button><button type="button">目标岗位 / 技能 / 证书</button><button type="button">员工反馈与更新</button><button type="button">HR 汇总管理看板</button></section>
      </aside>
    </section>
  `);
}

async function loadEmployeesFromApi() {
  if (window.location.protocol === 'file:') return;
  try {
    const response = await fetch('./api/employees');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = await response.json();
    if (!Array.isArray(payload.employees) || !payload.employees.length) return;
    state.employees = payload.employees.map(normalizeEmployee);
    state.selectedId = state.employees[0].id;
    state.dataSource = 'database / Excel';
    state.importResult = `已从 database 读取 ${state.employees.length} 名员工`;
    render();
  } catch (error) {
    state.importError = `读取 database 失败：${error.message}`;
    render();
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForAnalysisJob(jobId) {
  const maxAttempts = 240;
  const pollIntervalMs = 5000;
  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    await sleep(pollIntervalMs);
    const response = await fetch(`./api/analysis-status?jobId=${encodeURIComponent(jobId)}`, {
      headers: { Accept: 'application/json' }
    });
    if (!response.ok) throw new Error(await readErrorResponse(response, '分析任务查询失败'));
    const payload = await response.json();
    if (payload.status === 'succeeded') return payload;
    if (payload.status === 'failed') throw new Error(payload.error || 'Dify 后台分析任务失败');
  }
  throw new Error('Dify 后台分析任务超过 20 分钟仍未返回，请在 Dify 日志和 Netlify Functions 日志中确认是否仍在运行');
}

async function readErrorResponse(response, fallback) {
  try {
    const payload = await response.json();
    return payload.error || payload.message || `${fallback}：HTTP ${response.status}`;
  } catch {
    return `${fallback}：HTTP ${response.status}`;
  }
}

async function requestAnalysis(employee, options = {}) {
  if (!employee || window.location.protocol === 'file:') return;
  if (state.analysisLoadingId === employee.id) return;
  const force = options.force === true && !state.analysisJobById[employee.id];
  state.analysisLoadingId = employee.id;
  state.analysisError = '';
  render();
  try {
    let payload;
    const existingJobId = state.analysisJobById[employee.id];
    if (existingJobId && !force) {
      payload = await waitForAnalysisJob(existingJobId);
    } else {
      const response = await fetch('./api/analyze-employee', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employee, force })
      });
      if (!response.ok) throw new Error(await readErrorResponse(response, '服务端分析失败'));
      payload = await response.json();
    }
    if (payload.jobId && !payload.analysis) {
      state.analysisJobById = {
        ...state.analysisJobById,
        [employee.id]: payload.jobId
      };
      payload = await waitForAnalysisJob(payload.jobId);
    }
    state.analysisById = {
      ...state.analysisById,
      [employee.id]: payload.analysis || payload
    };
    if (payload.fallbackReason) {
      state.analysisError = `Dify 暂未返回有效结果，已使用本地兜底模型：${payload.fallbackReason}`;
    }
  } catch (error) {
    state.analysisError = `服务端分析失败：${error.message}`;
  } finally {
    if (state.analysisById[employee.id]) {
      const { [employee.id]: _doneJobId, ...restJobs } = state.analysisJobById;
      state.analysisJobById = restJobs;
    }
    state.analysisLoadingId = '';
    render();
  }
}

function bindEvents() {
  document.querySelectorAll('[data-view]').forEach((button) => {
    button.addEventListener('click', () => {
      state.view = button.dataset.view;
      render();
      if (state.view === 'analysis' && !state.analysisById[selectedEmployee().id]) requestAnalysis(selectedEmployee());
    });
  });

  document.querySelectorAll('[data-open-detail]').forEach((button) => {
    button.addEventListener('click', () => {
      state.selectedId = button.dataset.openDetail;
      state.view = 'detail';
      render();
    });
  });

  document.querySelectorAll('[data-open-analysis]').forEach((button) => {
    button.addEventListener('click', () => {
      state.selectedId = button.dataset.openAnalysis;
      state.view = 'analysis';
      render();
      requestAnalysis(selectedEmployee());
    });
  });

  document.querySelectorAll('[data-refresh-analysis]').forEach((button) => {
    button.addEventListener('click', () => {
      state.selectedId = button.dataset.refreshAnalysis;
      requestAnalysis(selectedEmployee(), { force: Boolean(state.analysisById[button.dataset.refreshAnalysis]) });
    });
  });

  document.querySelectorAll('[data-detail-tab]').forEach((button) => {
    button.addEventListener('click', () => {
      state.detailTab = button.dataset.detailTab;
      render();
    });
  });

  document.querySelectorAll('[data-import-mode]').forEach((button) => {
    button.addEventListener('click', () => {
      state.importMode = button.dataset.importMode;
      render();
    });
  });

  const importData = document.querySelector('#import-data');
  if (importData) {
    importData.addEventListener('input', (event) => {
      state.importDraft = event.target.value;
    });
  }

  const applyImport = document.querySelector('#apply-import');
  if (applyImport) {
    applyImport.addEventListener('click', () => {
      try {
        const imported = parseImport(state.importDraft);
        state.employees = state.importMode === 'replace' ? imported : [...state.employees, ...imported];
        state.selectedId = imported[0]?.id || state.selectedId;
        state.importError = '';
        state.importResult = `已导入 ${imported.length} 名员工`;
      } catch (error) {
        state.importError = `导入失败：${error.message}`;
        state.importResult = '';
      }
      render();
    });
  }

  const loadTemplate = document.querySelector('#load-template');
  if (loadTemplate) {
    loadTemplate.addEventListener('click', () => {
      state.importDraft = importTemplate;
      state.importError = '';
      state.importResult = '';
      render();
    });
  }
}

function render() {
  const app = document.querySelector('#root');
  if (state.view === 'detail') {
    app.innerHTML = renderDetailPage();
  } else if (state.view === 'analysis') {
    app.innerHTML = renderAnalysisPage();
  } else {
    app.innerHTML = renderListPage();
  }
  bindEvents();
}

render();
loadEmployeesFromApi();
