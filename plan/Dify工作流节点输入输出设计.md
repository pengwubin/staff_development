# Dify 工作流节点输入输出设计

版本：v1.0  
关联文档：[Dify员工能力分析输出规范.md](./Dify员工能力分析输出规范.md)  
目标：把员工能力分析设计成可控 Workflow，而不是 Agent 自由发挥。规则负责稳定，LLM 负责理解、归纳、解释和发展建议。

## 1. 工作流总览

```text
Start
↓
Code：normalize_employee_payload
↓
If/Else：check_data_completeness
↓
Knowledge Retrieval：retrieve_role_competency_standard
↓
LLM：extract_evidence_tags
↓
LLM：score_dimensions_with_rubric
↓
LLM：generate_growth_plan
↓
Code：format_analysis_result
↓
Output：analysis
```

第一版不建议使用 Agent。后续需要批量员工分析时，再在外层增加 Iteration 节点，对员工数组逐个执行同一套分析逻辑。

## 2. Start 输入节点

### 输入变量

| 变量名 | 类型 | 必填 | 示例 | 说明 |
| --- | --- | --- | --- | --- |
| `employee_payload` | paragraph/text | 是 | `{"id":"e-001",...}` | 员工完整 JSON 字符串，由 Node 服务传入 |
| `target_role` | text | 否 | `AI应用专家` | 目标岗位；为空时从员工档案 `targetRole` 读取 |
| `analysis_mode` | text | 否 | `demo` | `demo`、`standard`、`strict` |
| `operator_role` | text | 否 | `HRBP` | 当前发起人角色，如 `employee`、`manager`、`HRBP` |

### 输出变量

Start 节点直接将上述变量传递给下一节点。

### 传入示例

```json
{
  "employee_payload": "{\"id\":\"e-001\",\"name\":\"彭演示\",\"targetRole\":\"AI应用专家\",\"projects\":[],\"performanceRecords\":[]}",
  "target_role": "AI应用专家",
  "analysis_mode": "demo",
  "operator_role": "HRBP"
}
```

## 3. Code 节点：normalize_employee_payload

### 节点目标

把原始员工 JSON 转换成 AI 分析可用的低敏摘要和证据池。

这个节点只做数据治理，不做能力判断。

### 输入变量

| 变量名 | 来源 | 类型 |
| --- | --- | --- |
| `employee_payload` | Start | string |
| `target_role` | Start | string |
| `analysis_mode` | Start | string |
| `operator_role` | Start | string |

### 处理逻辑

- 解析 `employee_payload`。
- 剥离手机号、邮箱等不必要敏感字段。
- 提取基础画像：姓名、部门、岗位、目标岗位、标签。
- 汇总项目经历：项目名称、角色、贡献、成果、技能。
- 汇总绩效记录：周期、等级、分数、主管评价、优势、待提升。
- 计算考勤平均稳定性。
- 汇总学历、证书、培训、近期学习、自我发展想法。
- 生成 `evidence_pool`。
- 生成 `missing_fields`。
- 生成 `employee_summary`。

### 输出变量

```json
{
  "employee_clean": {},
  "employee_summary": "",
  "target_role_resolved": "",
  "evidence_pool": [],
  "data_profile": {},
  "missing_fields": [],
  "privacy_removed": true
}
```

### 输出字段说明

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| `employee_clean` | object | 脱敏后的员工结构化数据 |
| `employee_summary` | string | 供 LLM 快速理解的员工摘要 |
| `target_role_resolved` | string | 最终目标岗位 |
| `evidence_pool` | array | 可追溯证据池 |
| `data_profile` | object | 数据统计，如项目数、绩效数、考勤均值 |
| `missing_fields` | array | 缺失字段 |
| `privacy_removed` | boolean | 是否已脱敏 |

### evidence_pool 结构

```json
{
  "sourceType": "project",
  "sourceId": "p-001",
  "content": "负责 HCM 全模块建设，输出原型界面 300+，完成测试问题验收 500+。",
  "tagsHint": [
    "HCM产品设计",
    "项目交付",
    "系统集成"
  ]
}
```

## 4. If/Else 节点：check_data_completeness

### 节点目标

判断数据是否足够进入标准分析。数据不足时仍然输出分析，但必须降低可信度并提示补充信息。

### 输入变量

| 变量名 | 来源 |
| --- | --- |
| `missing_fields` | normalize_employee_payload |
| `data_profile` | normalize_employee_payload |

### 判断规则

标准分析分支：

```text
存在岗位信息
存在目标岗位或发展方向
项目经历数量 >= 1
绩效记录数量 >= 1
学习/教育信息至少有一类
```

低置信度分支：

```text
缺少目标岗位
缺少项目经历
缺少绩效记录
证据池为空或过少
```

### 输出变量

```json
{
  "analysis_path": "standard",
  "data_quality_hint": "数据较完整，可进入标准分析。",
  "confidence_penalty": 0
}
```

或：

```json
{
  "analysis_path": "low_confidence",
  "data_quality_hint": "当前项目经历或绩效数据不足，分析仅作为低置信度参考。",
  "confidence_penalty": 0.18
}
```

## 5. Knowledge Retrieval 节点：retrieve_role_competency_standard

### 节点目标

检索目标岗位能力标准、能力维度定义和学习资源，为后续 LLM 提供统一标准。

### 推荐知识库

| 知识库 | 内容 | 是否放员工个人数据 |
| --- | --- | --- |
| 岗位能力标准库 | AI应用专家、HCM产品经理、HRBP、项目经理等岗位能力要求 | 否 |
| 能力维度定义库 | 六维能力定义、评分等级、证据要求 | 否 |
| 学习资源库 | 内部课程、书籍、实践任务、导师辅导资源 | 否 |

### 检索 Query 建议

```text
目标岗位：{{target_role_resolved}}
员工当前岗位：{{employee_clean.role}}
发展方向：{{employee_clean.targetDirection}}
需要检索岗位能力标准、能力维度定义、学习资源建议。
```

### 输出变量

```json
{
  "role_standard_context": "目标岗位能力标准文本...",
  "competency_definition_context": "六维能力定义文本...",
  "learning_resource_context": "学习资源文本..."
}
```

### MVP 临时方案：写死标准数据

当前阶段如果还没有岗位能力标准库、能力维度定义库和学习资源库，可以先不用真正的 Knowledge Retrieval 节点，改成一个“标准检索模拟节点”或直接写入 LLM Prompt。推荐仍然保留以下 3 个输出变量名，方便后续无缝替换为真实知识库检索：

```json
{
  "role_standard_context": "AI应用专家：理解业务场景，能设计 AI 工作流、知识库、智能体方案，能把 AI 能力转化为业务效率、管理改善和可落地产品。\nHCM产品经理：理解组织、人事、招聘、考勤、薪酬、绩效、人才发展等模块，能输出 PRD、流程设计、数据口径、集成方案和上线计划。\nHRBP/人才发展方向：能识别员工能力证据、短板和发展意愿，能形成可执行的发展计划并推动员工、主管、HRBP共同确认。",
  "competency_definition_context": "professional 专业能力：岗位专业知识、HCM/EHR/AI/产品/项目相关技能、证书培训、方法论沉淀。\ndelivery 项目交付：项目角色、项目成果、量化成果、上线交付、风险控制、问题闭环。\ncollaboration 沟通协作：跨部门协同、客户/业务沟通、主管评价、共识推动、汇报表达。\nlearning 学习成长：学习时长、培训证书、近期学习、自我发展想法、学习成果转化。\nbusiness 业务理解：业务流程、组织管理、经营价值、HR场景理解、产品方案与业务目标连接。\nexecution 执行稳定性：绩效稳定性、任务连续性、考勤稳定性、阶段性交付物。",
  "learning_resource_context": "课程：Dify 工作流设计、企业 AI 应用落地、HCM 产品设计、数据分析基础。\n书籍：人力资源管理、产品经理方法论、项目管理实践。\n实践任务：选择一个 HR 高频流程，完成 AI 工作流原型、业务价值说明和复盘报告。\n导师辅导：由 HRBP 或业务主管每 30 天进行一次发展计划复盘。"
}
```

## 6. LLM 节点：extract_evidence_tags

### 节点目标

只做标签抽取和证据归类，不做评分，不输出最终结论。

### 输入变量

| 变量名 | 来源 |
| --- | --- |
| `employee_summary` | normalize_employee_payload |
| `evidence_pool` | normalize_employee_payload |
| `target_role_resolved` | normalize_employee_payload |
| `role_standard_context` | retrieve_role_competency_standard |
| `competency_definition_context` | retrieve_role_competency_standard |

### 输出变量

```json
{
  "skill_tags": [],
  "behavior_tags": [],
  "risk_tags": [],
  "target_fit_tags": [],
  "dimension_evidence_map": {}
}
```

### 单个标签结构

```json
{
  "tag": "HCM产品设计",
  "dimension": "professional",
  "evidence": "负责 HCM 全模块建设，覆盖组织、招聘、人事、考勤、薪酬等模块。",
  "sourceType": "project",
  "sourceId": "p-001",
  "strength": 5,
  "confidence": 0.92
}
```

### 输出约束

- 每个标签必须有 evidence。
- `strength` 取值 1-5。
- `confidence` 取值 0-1。
- 不允许输出性格、价值观、淘汰性判断。
- 不允许使用性别、年龄、婚育、民族等敏感因素。

## 7. LLM 节点：score_dimensions_with_rubric

### 节点目标

基于证据、标签和岗位标准生成六维能力评分。第一版允许 LLM 评分，但必须按 Rubric 解释；后续如果需要更稳定，可将评分改为 Code 节点规则计算。

### 输入变量

| 变量名 | 来源 |
| --- | --- |
| `employee_clean` | normalize_employee_payload |
| `data_profile` | normalize_employee_payload |
| `analysis_path` | check_data_completeness |
| `confidence_penalty` | check_data_completeness |
| `dimension_evidence_map` | extract_evidence_tags |
| `skill_tags` | extract_evidence_tags |
| `behavior_tags` | extract_evidence_tags |
| `risk_tags` | extract_evidence_tags |
| `target_fit_tags` | extract_evidence_tags |
| `role_standard_context` | retrieve_role_competency_standard |

### 输出变量

```json
{
  "dimension_scores": [],
  "overall_draft": 0,
  "data_quality": {}
}
```

### 单个 dimension_score 结构

```json
{
  "key": "professional",
  "label": "专业能力",
  "score": 90,
  "level": "优势突出",
  "confidence": 0.9,
  "scoreReason": "有多个 HCM/EHR 项目、产品设计和 AI 工具实践支撑。",
  "evidence": []
}
```

### 评分约束

```text
90-100：优势突出，有多项目、多周期、可量化成果支撑
82-89：稳定优势，有明确项目成果、绩效反馈或岗位标准匹配
74-81：可发展，有证据但不够系统或量化不足
0-73：需补强，证据不足、数据缺失或目标岗位差距明显
```

保护规则：

```text
没有证据的维度最高不超过 70
数据不足的维度最高不超过 75
考勤只影响执行稳定性，不影响专业能力
单次绩效不能决定整体能力
不得基于手机号、邮箱、年龄、性别等无关或敏感信息评分
```

## 8. LLM 节点：generate_growth_plan

### 节点目标

基于评分结果、证据、风险标签、岗位标准和学习资源，生成可读分析、学习资源和 30/60/90 天发展计划。

### 输入变量

| 变量名 | 来源 |
| --- | --- |
| `employee_clean` | normalize_employee_payload |
| `target_role_resolved` | normalize_employee_payload |
| `dimension_scores` | score_dimensions_with_rubric |
| `overall_draft` | score_dimensions_with_rubric |
| `data_quality` | score_dimensions_with_rubric |
| `risk_tags` | extract_evidence_tags |
| `target_fit_tags` | extract_evidence_tags |
| `learning_resource_context` | retrieve_role_competency_standard |

### 输出变量

```json
{
  "dimension_analysis": [],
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

### 输出约束

- 不能修改上游 `dimension_scores.score`。
- 每个维度必须有 summary、risk、suggestion。
- `strengths` 建议 2-4 条。
- `gaps` 建议 2-4 条。
- `priorities` 建议 1-3 条。
- `developmentPlan` 必须包含 0-30 天、31-60 天、61-90 天。
- 所有建议必须围绕员工发展，不得输出淘汰、降薪、自动定级类建议。

## 9. Code 节点：format_analysis_result

### 节点目标

校验并格式化最终结果，输出前端可直接消费的 `analysis` 对象。

### 输入变量

| 变量名 | 来源 |
| --- | --- |
| `dimension_scores` | score_dimensions_with_rubric |
| `overall_draft` | score_dimensions_with_rubric |
| `data_quality` | score_dimensions_with_rubric |
| `dimension_analysis` | generate_growth_plan |
| `strengths` | generate_growth_plan |
| `gaps` | generate_growth_plan |
| `priorities` | generate_growth_plan |
| `recommendation` | generate_growth_plan |
| `learningResources` | generate_growth_plan |
| `developmentPlan` | generate_growth_plan |
| `review` | generate_growth_plan |
| `caution` | generate_growth_plan |

### 处理逻辑

- 确保 `source = "dify-workflow"`。
- 写入 `modelVersion`。
- 写入 `generatedAt`。
- 合并 `dimension_scores` 和 `dimension_analysis`。
- 校验 6 个能力维度是否齐全。
- 分数限制在 0-100。
- confidence 限制在 0-1。
- 根据分数重算 level。
- 缺失字段用安全默认值补齐。
- 学习资源对象保留；如前端只支持字符串，可在 Node 服务侧降级处理。
- 固定输出 caution。

### 输出变量

```json
{
  "analysis": {}
}
```

`analysis` 必须符合 [Dify员工能力分析输出规范.md](./Dify员工能力分析输出规范.md)。

## 10. Output 节点

### 输出变量

只输出一个变量：

```text
analysis
```

### API 返回期望

Node 服务调用 Dify 后，优先读取：

```text
data.outputs.analysis
```

或兼容：

```text
outputs.analysis
```

## 11. 第一版最小可运行工作流

如果想先快速跑通，可先压缩为：

```text
Start
↓
Code：normalize_employee_payload
↓
LLM：extract_evidence_tags
↓
LLM：score_dimensions_with_rubric
↓
LLM：generate_growth_plan
↓
Code：format_analysis_result
↓
Output：analysis
```

Knowledge Retrieval 和 If/Else 可以第二轮再加，但正式演示版建议补齐。

## 12. 与当前项目接口的关系

当前本地接口：

```text
POST /api/analyze-employee
```

未来接 Dify 后流程：

```text
前端点击生成能力分析
↓
Node 服务接收当前 employee JSON
↓
Node 服务调用 Dify Workflow
↓
Dify 返回 analysis
↓
Node 服务返回前端
↓
前端渲染雷达图、证据、学习计划
```

本地规则模型建议保留为兜底：

```text
Dify 成功：source = dify-workflow
Dify 失败：source = local-database-model
```
