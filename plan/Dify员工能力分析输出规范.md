# Dify 员工能力分析输出规范

版本：v1.0  
适用范围：员工发展规划 Demo 的 `POST /api/analyze-employee` 接口与 Dify Workflow `Output` 节点。  
目标：Dify 只输出结构化分析结果，前端不解析自然语言，直接根据 JSON 渲染雷达图、证据、风险、学习资源和发展计划。

## 1. 输出总结构

Dify Workflow 最终建议只输出一个变量：

```text
analysis
```

`analysis` 必须是 JSON 对象，结构如下：

```json
{
  "source": "dify-workflow",
  "modelVersion": "employee_growth_v1.0",
  "generatedAt": "2026-07-03T10:00:00+08:00",
  "overall": 86,
  "dataQuality": {},
  "dimensions": [],
  "strengths": [],
  "gaps": [],
  "priorities": [],
  "recommendation": "",
  "learningResources": [],
  "developmentPlan": [],
  "review": {},
  "caution": ""
}
```

## 2. 顶层字段说明

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `source` | string | 是 | 固定为 `dify-workflow` |
| `modelVersion` | string | 是 | 工作流/分析模型版本，如 `employee_growth_v1.0` |
| `generatedAt` | string | 是 | ISO 时间字符串，建议包含时区 |
| `overall` | number | 是 | 综合指数，0-100 的整数 |
| `dataQuality` | object | 是 | 输入数据质量与风险提示 |
| `dimensions` | array | 是 | 六维能力分析结果 |
| `strengths` | array | 是 | 核心优势列表 |
| `gaps` | array | 是 | 当前短板列表 |
| `priorities` | array | 是 | 优先提升能力，建议 1-3 项 |
| `recommendation` | string | 是 | 总体发展建议 |
| `learningResources` | array | 是 | 推荐学习资源 |
| `developmentPlan` | array | 是 | 30/60/90 天发展学习计划 |
| `review` | object | 是 | 人工确认要求 |
| `caution` | string | 是 | 风险与合规提示 |

## 3. dataQuality 结构

```json
{
  "completeness": 88,
  "confidence": 0.84,
  "missingFields": [],
  "riskNotes": [
    "绩效数据主要来自近 12 个月，长期趋势仍需持续补充。"
  ]
}
```

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `completeness` | number | 数据完整度，0-100 整数 |
| `confidence` | number | 本次分析可信度，0-1 小数 |
| `missingFields` | array | 缺失字段，例如 `project_experience`、`performance_records` |
| `riskNotes` | array | 数据质量风险提示 |

## 4. dimensions 结构

必须输出 6 个能力维度，顺序建议固定：

```text
professional 专业能力
delivery 项目交付
collaboration 沟通协作
learning 学习成长
business 业务理解
execution 执行稳定性
```

单个维度结构：

```json
{
  "key": "professional",
  "label": "专业能力",
  "score": 88,
  "level": "稳定优势",
  "confidence": 0.86,
  "summary": "具备较强的 HCM/EHR 项目经验和产品设计能力。",
  "evidence": [],
  "risk": "需要继续沉淀可复用方法论。",
  "suggestion": "将项目经验整理为标准产品方案和能力模型。"
}
```

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| `key` | string | 是 | 维度英文 key |
| `label` | string | 是 | 维度中文名 |
| `score` | number | 是 | 0-100 整数 |
| `level` | string | 是 | 能力等级 |
| `confidence` | number | 是 | 该维度可信度，0-1 |
| `summary` | string | 是 | 维度分析摘要 |
| `evidence` | array | 是 | 证据列表 |
| `risk` | string | 是 | 风险或不足 |
| `suggestion` | string | 是 | 提升建议 |

### 4.1 level 取值规则

| 分数区间 | level |
| --- | --- |
| 90-100 | `优势突出` |
| 82-89 | `稳定优势` |
| 74-81 | `可发展` |
| 0-73 | `需补强` |

### 4.2 evidence 结构

证据必须可追溯，不建议只输出一句泛泛描述。

```json
{
  "sourceType": "project",
  "sourceId": "p-001",
  "content": "负责 HCM 全模块建设，输出原型界面 300+，完成测试问题验收 500+。",
  "weight": 0.9
}
```

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `sourceType` | string | `project`、`performance`、`attendance`、`learning`、`education`、`profile`、`knowledge` |
| `sourceId` | string | 对应原始数据 ID；没有 ID 时可为空字符串 |
| `content` | string | 证据内容 |
| `weight` | number | 证据权重，0-1 |

## 5. strengths / gaps / priorities

### strengths

```json
[
  "项目交付：具备多个 HCM/EHR 项目的端到端实施与推进经验。",
  "学习成长：持续学习 Dify、AI+HR、低代码和 HCM 产品规划。"
]
```

要求：

- 建议 2-4 条。
- 每条应包含能力维度或业务场景。
- 不要输出夸张、不可验证的评价。

### gaps

```json
[
  "业务价值表达：项目成果已有量化基础，但仍需进一步转化为经营价值语言。",
  "方法论沉淀：过往经验较丰富，但需要整理成可复制的产品方法。"
]
```

要求：

- 建议 2-4 条。
- 必须基于证据或数据不足，不要凭空判断性格。

### priorities

```json
[
  "业务价值表达",
  "方法论沉淀",
  "AI 工作流落地能力"
]
```

要求：

- 建议 1-3 项。
- 应与 `gaps` 和 `developmentPlan` 保持一致。

## 6. learningResources 结构

```json
[
  {
    "title": "Dify 工作流编排与企业知识库实战",
    "type": "课程",
    "reason": "用于提升 AI 工作流设计与企业场景落地能力。",
    "priority": "高"
  }
]
```

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `title` | string | 学习资源名称 |
| `type` | string | `课程`、`书籍`、`内部案例`、`实践任务`、`导师辅导` |
| `reason` | string | 推荐原因 |
| `priority` | string | `高`、`中`、`低` |

兼容说明：如果第一版前端暂不展示对象结构，Node 服务可以把 `title` 拼成字符串传给旧前端。

## 7. developmentPlan 结构

必须输出 3 个阶段：

```text
0-30 天
31-60 天
61-90 天
```

单个阶段结构：

```json
{
  "phase": "0-30 天",
  "focus": "作品化与标准化",
  "actions": [
    "整理 HCM 项目案例库和能力证据清单。",
    "完成员工发展规划 Demo 的 Dify 分析闭环。",
    "输出一版 AI+HR 场景说明文档。"
  ],
  "output": "可演示 Demo、项目案例包、能力证据清单",
  "owner": "employee",
  "reviewMethod": "由主管或 HRBP 进行月度复盘确认"
}
```

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `phase` | string | 阶段名称 |
| `focus` | string | 阶段重点 |
| `actions` | array | 具体行动，建议 2-4 条 |
| `output` | string | 阶段产出 |
| `owner` | string | `employee`、`manager`、`HRBP` 或组合 |
| `reviewMethod` | string | 复盘确认方式 |

## 8. review 结构

```json
{
  "reviewStatus": "ai_generated",
  "reviewRequired": true,
  "reviewRoles": [
    "employee",
    "manager",
    "HRBP"
  ],
  "reviewNotes": [
    "建议由员工补充项目复盘材料后再确认最终发展计划。"
  ]
}
```

要求：

- `reviewStatus` 第一版固定为 `ai_generated`。
- `reviewRequired` 固定为 `true`。
- 体现 AI 只是生成草案，不替代人工判断。

## 9. caution 固定建议

建议 Dify 每次输出都带上这句话：

```text
本分析仅用于员工发展建议和成长辅导，不用于自动定级、淘汰、薪酬或晋升决策；最终结论需由员工、主管和 HRBP 共同确认。
```

## 10. 完整输出示例

```json
{
  "source": "dify-workflow",
  "modelVersion": "employee_growth_v1.0",
  "generatedAt": "2026-07-03T10:00:00+08:00",
  "overall": 89,
  "dataQuality": {
    "completeness": 92,
    "confidence": 0.88,
    "missingFields": [],
    "riskNotes": [
      "当前分析主要基于项目经历、绩效记录和学习记录，仍建议补充主管正式确认意见。"
    ]
  },
  "dimensions": [
    {
      "key": "professional",
      "label": "专业能力",
      "score": 90,
      "level": "优势突出",
      "confidence": 0.9,
      "summary": "具备 HCM/EHR 项目实施、产品设计和 AI 工具应用的复合经验。",
      "evidence": [
        {
          "sourceType": "project",
          "sourceId": "p-001",
          "content": "负责 HCM 全模块建设，覆盖组织、招聘、人事、考勤、薪酬、绩效、人才发展等模块。",
          "weight": 0.95
        }
      ],
      "risk": "需要进一步把经验沉淀为可复用方法论。",
      "suggestion": "整理 HCM 产品设计方法、流程模板和 AI+HR 场景方案。"
    },
    {
      "key": "delivery",
      "label": "项目交付",
      "score": 91,
      "level": "优势突出",
      "confidence": 0.91,
      "summary": "有多个集团型和零售型 EHR 项目的端到端交付经验。",
      "evidence": [
        {
          "sourceType": "project",
          "sourceId": "p-002",
          "content": "完成 5 大外接系统打通，共计 13 个业务接口、38 个功能接口。",
          "weight": 0.9
        }
      ],
      "risk": "后续可继续强化项目收益和经营价值量化。",
      "suggestion": "补充上线后效率提升、成本节约、流程缩短等量化指标。"
    },
    {
      "key": "collaboration",
      "label": "沟通协作",
      "score": 86,
      "level": "稳定优势",
      "confidence": 0.82,
      "summary": "能够推动 HR、IT、财务、生产等多方确认关键口径。",
      "evidence": [
        {
          "sourceType": "performance",
          "sourceId": "pf-003",
          "content": "主管评价提到跨部门沟通顺畅，能推动相关方确认关键口径。",
          "weight": 0.82
        }
      ],
      "risk": "面向高层的结构化汇报材料仍可继续加强。",
      "suggestion": "使用问题-影响-方案-收益结构沉淀汇报模板。"
    },
    {
      "key": "learning",
      "label": "学习成长",
      "score": 90,
      "level": "优势突出",
      "confidence": 0.88,
      "summary": "持续学习 Dify、AI+HR、企业知识库、低代码和 HCM 产品规划。",
      "evidence": [
        {
          "sourceType": "learning",
          "sourceId": "",
          "content": "累计学习 96 小时，近期围绕 Dify 工作流、AI+HR 应用和企业知识库持续实践。",
          "weight": 0.88
        }
      ],
      "risk": "需要把学习成果转化为可复用作品和业务案例。",
      "suggestion": "形成 Dify 工作流 Demo、知识库样例和 AI+HR 方案文档。"
    },
    {
      "key": "business",
      "label": "业务理解",
      "score": 87,
      "level": "稳定优势",
      "confidence": 0.84,
      "summary": "对组织、人事、考勤、薪酬、绩效、人才发展等 HCM 模块有系统理解。",
      "evidence": [
        {
          "sourceType": "project",
          "sourceId": "p-001",
          "content": "覆盖 HCM 全模块产品设计，并集成财务 IFS、排产 APS 和电子签。",
          "weight": 0.86
        }
      ],
      "risk": "还需要进一步转化为企业管理和经营价值语言。",
      "suggestion": "围绕效率、合规、体验和管理决策价值重写项目复盘。"
    },
    {
      "key": "execution",
      "label": "执行稳定性",
      "score": 91,
      "level": "优势突出",
      "confidence": 0.86,
      "summary": "绩效记录和出勤稳定性表现较好，项目推进连续性强。",
      "evidence": [
        {
          "sourceType": "attendance",
          "sourceId": "att-012",
          "content": "近月出勤稳定性 98%，阶段总结与 Demo 材料准备稳定推进。",
          "weight": 0.8
        }
      ],
      "risk": "考勤只作为辅助信号，不直接代表能力水平。",
      "suggestion": "继续用阶段性交付物证明执行稳定性。"
    }
  ],
  "strengths": [
    "项目交付：具备多个 HCM/EHR 项目的端到端交付经验。",
    "学习成长：持续学习 Dify、AI+HR 和 HCM 产品规划，并能转化为 Demo 实践。"
  ],
  "gaps": [
    "业务价值表达：项目成果较丰富，但仍需进一步转化为经营价值语言。",
    "方法论沉淀：经验丰富，但需要形成更可复制的模板、框架和案例。"
  ],
  "priorities": [
    "业务价值表达",
    "方法论沉淀",
    "AI 工作流落地能力"
  ],
  "recommendation": "建议围绕 AI+人力资源/企业管理方向建立 90 天成长闭环，将 HCM 项目经验、Dify 工作流实践和产品设计能力整合为可演示、可复盘、可复用的能力资产。",
  "learningResources": [
    {
      "title": "Dify 工作流编排与企业知识库实战",
      "type": "实践任务",
      "reason": "支撑 AI+HR 场景落地和工作流集成。",
      "priority": "高"
    },
    {
      "title": "HCM 产品经理方法论",
      "type": "内部案例",
      "reason": "帮助把项目经验沉淀为可复用产品方案。",
      "priority": "高"
    }
  ],
  "developmentPlan": [
    {
      "phase": "0-30 天",
      "focus": "作品化与标准化",
      "actions": [
        "完成员工发展规划 Demo 的 Dify 分析闭环。",
        "整理 HCM 项目案例库和能力证据清单。",
        "输出一版 AI+HR 场景说明文档。"
      ],
      "output": "可演示 Demo、项目案例包、能力证据清单",
      "owner": "employee",
      "reviewMethod": "由主管或 HRBP 进行阶段确认"
    },
    {
      "phase": "31-60 天",
      "focus": "AI 工作流能力提升",
      "actions": [
        "完善 Dify 员工能力分析工作流。",
        "补充岗位能力标准库和学习资源库。",
        "完成一版结构化输出质量校验。"
      ],
      "output": "Dify 工作流、知识库样例、结构化分析结果",
      "owner": "employee",
      "reviewMethod": "通过 Demo 演示和输出样例复盘"
    },
    {
      "phase": "61-90 天",
      "focus": "业务价值表达",
      "actions": [
        "增加 HR 汇总看板和团队能力短板分析。",
        "将个人项目经验包装为企业 AI 应用落地方案。",
        "准备面试演示话术和关键问答。"
      ],
      "output": "HR 看板、AI+企业管理方案、面试演示材料",
      "owner": "employee",
      "reviewMethod": "由 HRBP 或业务主管模拟评审"
    }
  ],
  "review": {
    "reviewStatus": "ai_generated",
    "reviewRequired": true,
    "reviewRoles": [
      "employee",
      "manager",
      "HRBP"
    ],
    "reviewNotes": [
      "建议由员工补充项目复盘材料后，再确认最终发展计划。"
    ]
  },
  "caution": "本分析仅用于员工发展建议和成长辅导，不用于自动定级、淘汰、薪酬或晋升决策；最终结论需由员工、主管和 HRBP 共同确认。"
}
```

## 11. Dify Output 节点配置建议

Output 节点只暴露一个变量：

```text
analysis = format_analysis_result.analysis
```

Node 服务接入时建议兼容以下两种返回：

```json
{
  "outputs": {
    "analysis": {}
  }
}
```

或：

```json
{
  "data": {
    "outputs": {
      "analysis": {}
    }
  }
}
```

## 12. 前端兼容约束

当前前端至少依赖这些字段：

```text
overall
dimensions[].key
dimensions[].label
dimensions[].score
dimensions[].level
dimensions[].summary
dimensions[].evidence
dimensions[].risk
strengths
gaps
priorities
recommendation
learningResources
developmentPlan
caution
```

因此 Dify 第一版必须保证这些字段存在。新增字段如 `dataQuality`、`review`、`confidence` 可以先由前端忽略，后续再扩展展示。
