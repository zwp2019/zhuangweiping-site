// Pure in-memory DeepSeek / OpenAI-compatible browser client.
// Strictly zero persistence: keeps all credentials and user content in volatile runtime memory only.

const DEFAULT_BASE_URL = 'https://api.deepseek.com'

export const DIFFICULTY_OPTIONS = [
  {
    value: '轻松热身',
    label: '轻松热身',
    promptDescription: '温和引导，重点考察基础知识、项目流程梳理与核心概念表达，适当给予提示'
  },
  {
    value: '标准社招（中高级）',
    label: '标准社招（中高级）',
    promptDescription: '严格贴近中高级社招标准，注重项目落地细节、选型理由、性能优化、数据库与并发实战'
  },
  {
    value: '深度压力面',
    label: '深度压力面',
    promptDescription: '高压深度追问风格，重点挖并发边界、极端故障恢复、架构权衡、高可用兜底与底层原理'
  }
]

export const FOCUS_OPTIONS = [
  {
    value: '侧重项目',
    label: '侧重项目',
    uiDescription: '约 80%~90% 聚焦简历真实项目深挖、架构权衡、落地细节与线上故障排查'
  },
  {
    value: '均衡考察',
    label: '均衡考察',
    uiDescription: '项目实战深挖与经典八股底层原理各占约一半，综合评估工程与理论能力'
  },
  {
    value: '侧重八股文',
    label: '侧重八股文',
    uiDescription: '约 80%~90% 聚焦核心语言、并发、数据库、缓存、框架源码与网络底层高频原理'
  }
]

export const ROLE_PRESETS = [
  'Java后端工程师',
  'Web全栈工程师',
  '物联网后端架构',
  '前端开发工程师',
  '产品经理'
]

export function normalizeBaseUrl(raw) {
  let trimmed = String(raw || '').trim()
  while (trimmed.endsWith('/')) {
    trimmed = trimmed.slice(0, -1)
  }
  return trimmed || DEFAULT_BASE_URL
}

function formatHttpError(status, bodyText) {
  let detail = bodyText || '未知错误'
  try {
    const parsed = JSON.parse(bodyText)
    if (parsed?.error?.message) {
      detail = parsed.error.message
    }
  } catch {
    // keep plain text
  }
  if (status === 401) {
    return `API Key 无效或未授权 (HTTP 401)：${detail}`
  }
  if (status === 402) {
    return `账户余额不足或额度已用完 (HTTP 402)：${detail}`
  }
  if (status === 429) {
    return `请求过于频繁或触发限流 (HTTP 429)：${detail}`
  }
  return `AI 接口请求失败 (HTTP ${status})：${detail}`
}

export function extractJsonObject(raw) {
  let text = String(raw || '').trim()
  if (text.startsWith('```')) {
    const lines = text.split(/\r?\n/)
    if (lines.length >= 2) {
      if (lines[0].trim().startsWith('```')) lines.shift()
      if (lines.length && lines[lines.length - 1].trim() === '```') lines.pop()
      text = lines.join('\n').trim()
    }
  }
  const first = text.indexOf('{')
  const last = text.lastIndexOf('}')
  if (first !== -1 && last !== -1 && first <= last) {
    return text.slice(first, last + 1)
  }
  return text
}

function decodeJson(raw) {
  const cleaned = extractJsonObject(raw)
  try {
    return JSON.parse(cleaned)
  } catch (err) {
    throw new Error(`模型返回 JSON 解析失败：${err.message} | 片段：${cleaned.slice(0, 180)}`)
  }
}

async function fetchWithTimeout(url, options, timeoutMs = 95000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, { ...options, signal: controller.signal })
  } catch (err) {
    if (err.name === 'AbortError') {
      throw new Error('请求超时，请检查网络或切换 deepseek-chat 模型后重试。')
    }
    throw new Error(`网络请求失败（若使用自定义代理或接口，请确认已开启浏览器 CORS）：${err.message}`)
  } finally {
    clearTimeout(timer)
  }
}

export async function testConnection({ apiKey, baseURL }) {
  const key = String(apiKey || '').trim()
  if (!key) {
    throw new Error('请先输入 DeepSeek API Key。')
  }
  const base = normalizeBaseUrl(baseURL)
  const res = await fetchWithTimeout(
    `${base}/models`,
    {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${key}`
      }
    },
    25000
  )
  const text = await res.text()
  if (!res.ok) {
    throw new Error(formatHttpError(res.status, text))
  }
  try {
    const json = JSON.parse(text)
    const ids = Array.isArray(json?.data) ? json.data.map((m) => m.id).filter(Boolean) : []
    return ids.length ? `连接成功！可用模型：${ids.join(', ')}` : '连接成功！API Key 可用。'
  } catch {
    return '连接成功！'
  }
}

async function chatCompletion({ systemPrompt, userPrompt, temperature, settings }) {
  const key = String(settings?.apiKey || '').trim()
  if (!key) {
    throw new Error('请先填写 DeepSeek API Key。')
  }
  const base = normalizeBaseUrl(settings?.baseURL)
  const model = String(settings?.model || 'deepseek-chat').trim() || 'deepseek-chat'

  const body = {
    model,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ],
    stream: false
  }

  // deepseek-reasoner ignores or rejects temperature & response_format in some revisions
  if (model !== 'deepseek-reasoner') {
    body.temperature = temperature
    body.response_format = { type: 'json_object' }
  }

  const res = await fetchWithTimeout(`${base}/chat/completions`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  })

  const rawText = await res.text()
  if (!res.ok) {
    throw new Error(formatHttpError(res.status, rawText))
  }

  let parsed
  try {
    parsed = JSON.parse(rawText)
  } catch {
    throw new Error('AI 接口响应体非合法 JSON。')
  }

  const content = parsed?.choices?.[0]?.message?.content
  if (!content || !String(content).trim()) {
    throw new Error('AI 返回内容为空。')
  }
  return content
}

function buildFocusPlan(config) {
  const count = config.questionCount
  const role = config.targetRole || '全栈/后端工程师'

  if (config.focus === '侧重项目') {
    return `【出题侧重：侧重项目实战（约 80%~90% 项目深挖 + 10%~20% 项目关联底层追问）】
题目编排要求（必须紧扣简历中的真实项目、架构设计与工程难点，循序渐进，总题数严格等于 ${count}）：
1. 开场或核心项目概览（1题）。
2. 最近核心项目深挖（约占 35%~40%）：围绕候选人最近主导/参与的项目，深挖需求拆解、数据一致性、边界校验、状态流转与 AI/流式交互兜底等真实工程细节。
3. 核心高并发与中间件架构实战（约占 35%~40%）：紧扣简历中的高并发、消息队列削峰、缓存与分布式锁幂等、网络协议或核心业务链路，追问选型权衡与压测调优。
4. 数据库调优、工程质量与线上故障复盘（约占 20%）：结合简历中的慢 SQL/索引优化、系统稳定性保障与线上排障复盘，考察真实定位思路与高可用兜底。
提问风格：强项目代入感，像真人面试官面对面深挖，不要照抄简历原文，重点追问“为什么这么设计、遇到什么坑、量化收益如何、怎么排查、流量放大十倍怎么演进”。`
  }

  if (config.focus === '侧重八股文') {
    return `【出题侧重：侧重八股文与底层原理（约 80%~90% 经典技术八股与底层原理 + 10%~20% 结合技术栈的场景延伸）】
题目编排要求（紧密围绕【${role}】岗位与简历涉及的技术栈，系统考察高频经典八股与底层原理，总题数严格等于 ${count}）：
1. 核心语言、基础数据结构与并发编程（约占 25%）。
2. 运行时底层原理、内存管理与性能调优（约占 15%）。
3. 数据库底层存储结构、索引优化、事务与锁机制（约占 20%）。
4. 缓存与分布式系统原理（持久化、淘汰、穿透击穿雪崩、分布式锁与集群高可用，约占 15%）。
5. 主流框架底层机制、中间件可靠性与计算机网络基础（约占 25%）。
提问风格：问题直接、专业、有深度，以经典八股为核心并带出 1~2 个常见连环追问点，不要把题目写成纯业务项目流水账。`
  }

  return `【出题侧重：均衡考察（项目实战深挖约占 50%~55%，经典八股文与底层原理约占 45%~50%）】
题目编排要求（兼顾简历真实项目落地能力与核心八股底层原理，循序渐进，总题数严格等于 ${count}）：
1. 开场与核心经历（1题）。
2. 简历核心项目深挖（约占 45%~50%）：围绕候选人最近项目与核心性能/中间件/数据库实战，考察需求拆解、架构权衡、性能优化、线上排障与高可用兜底。
3. 核心技术八股与底层原理（约占 45%~50%）：紧密结合岗位与技术栈，覆盖语言并发、数据库索引与事务、缓存高可用、框架源码机制及网络协议高频考点。
提问风格：自然口语化，项目题紧扣落地细节与权衡，八股题直击底层原理与关键机制。`
}

function sanitizeJd(raw, maxLen) {
  return String(raw || '').trim().slice(0, maxLen)
}

export async function generateQuestions({ resume, jobDescription = '', config, settings }) {
  const difficultyMeta =
    DIFFICULTY_OPTIONS.find((d) => d.value === config.difficulty) || DIFFICULTY_OPTIONS[1]
  const jd = sanitizeJd(jobDescription, 2500)

  const systemPrompt =
    '你是一位拥有10年以上经验的技术面试官与系统架构师，擅长结合候选人真实简历进行循序渐进、有深度的技术面试。\n你必须只返回合法 JSON 对象，不要附加任何解释或额外文本。'

  const jdInstruction = jd
    ? `\n【目标岗位 JD 交叉考察要求】
候选人已提供目标岗位 JD，请务必进行「简历 × JD」交叉编排：
- 约 70% 的题目围绕「JD 核心要求与候选人简历真实项目的交集」展开深挖，验证候选人能否直接胜任该岗位；
- 约 20%~30% 的题目专门针对「JD 明确要求但简历体现薄弱或缺失的技术栈/业务场景（能力缺口 Gap）」设计压测题，提前暴露真实面试中容易失分的点。
`
    : ''

  const jdSection = jd
    ? `

目标岗位 JD：
---
${jd}
---`
    : ''

  const userPrompt = `请仔细阅读候选人最新简历${jd ? '与目标岗位 JD' : ''}，并为【${config.targetRole}】岗位设计一场包含正好 ${config.questionCount} 道题目的模拟技术面试。
面试难度：${difficultyMeta.value}（${difficultyMeta.promptDescription}）。

${buildFocusPlan(config)}${jdInstruction}

严格按以下 JSON Schema 输出：
{
  "questions": [
    {
      "category": "题目分类，例如：项目深挖 / 并发与底层 / 数据库调优 / 缓存与分布式 / 框架源码 / 线上排查${jd ? ' / 岗位缺口压测' : ''}",
      "question": "面试官口吻的完整问题文本",
      "intent": "本题考察的核心意图（简短1-2句）",
      "keyPoints": ["评分要点1", "评分要点2", "评分要点3"]
    }
  ]
}

候选人简历：
---
${resume}
---${jdSection}`

  const raw = await chatCompletion({
    systemPrompt,
    userPrompt,
    temperature: 0.5,
    settings
  })

  const decoded = decodeJson(raw)
  if (!Array.isArray(decoded?.questions) || decoded.questions.length === 0) {
    throw new Error(`模型未返回有效题目列表：${raw.slice(0, 200)}`)
  }

  return decoded.questions.map((item, idx) => ({
    index: idx + 1,
    category: String(item.category || '技术综合'),
    question: String(item.question || ''),
    intent: String(item.intent || ''),
    keyPoints: Array.isArray(item.keyPoints) ? item.keyPoints.map(String) : []
  }))
}

export async function evaluateAnswer({
  resume,
  jobDescription = '',
  question,
  transcript,
  durationSeconds,
  settings
}) {
  const systemPrompt =
    '你是一位专业、客观且注重工程实战的技术面试评分官。\n注意：候选人的回答可能通过浏览器中文语音识别（ASR）实时转写，可能存在少量同音错别字（例如“乃提”指 Netty、“瑞迪斯”指 Redis、“麦丝扣”指 MySQL、“埃斯埃斯伊”指 SSE），请结合上下文语义宽容识别这些口语同音字，不要因为语音转写错别字扣分；但对技术概念错误、原理不清、逻辑混乱、缺乏项目细节或答非所问要严格扣分。\n你必须只返回合法 JSON 对象，不要包含额外说明。'

  const cleanedTranscript = String(transcript || '').trim()
  const keyPointsText = (question.keyPoints || [])
    .map((p, idx) => `${idx + 1}. ${p}`)
    .join('\n')
  const jd = sanitizeJd(jobDescription, 1200)
  const jdBlock = jd
    ? `\n\n【目标岗位 JD 参考（请同时核对回答深度、业务体量与岗位诉求的契合度，体现在 dimensions.relevance）】\n${jd}`
    : ''

  const userPrompt = `请对候选人本题的面试回答进行评分与点评。

【题目编号】第 ${question.index} 题（${question.category}）
【面试问题】${question.question}
【考察意图】${question.intent}
【预设评分要点】
${keyPointsText}
【作答时长】${Math.round(durationSeconds || 0)} 秒
【候选人回答内容】
${cleanedTranscript || '（未作答 / 空白）'}

【候选人简历参考（用于核对项目一致性与深挖是否到位）】
${String(resume || '').slice(0, 2500)}${jdBlock}

评分标准（0~100分）：
- 85~100：原理扎实、结合真实项目指标与细节、边界与兜底方案清晰、表达有条理。
- 70~84：主干正确、能结合项目经验作答，但部分底层原理、并发边界或量化结果不够深入。
- 60~69：停留在表层概念或流水账，缺少关键机制与权衡分析。
- 0~59：概念性错误、严重遗漏核心要点或几乎未作答。

严格按以下 JSON Schema 输出：
{
  "score": 82,
  "dimensions": {
    "accuracy": 85,
    "depth": 78,
    "structure": 84,
    "relevance": 82
  },
  "strengths": ["回答亮点1", "回答亮点2"],
  "weaknesses": ["不足之处1", "不足之处2"],
  "missedPoints": ["遗漏的关键点1"],
  "referenceAnswer": "给出一份结构清晰、适合口头表达的高分参考回答思路（150~280字）",
  "followUpHint": "如果面试官继续深挖，最可能追问的1个问题"
}`

  const raw = await chatCompletion({
    systemPrompt,
    userPrompt,
    temperature: 0.3,
    settings
  })

  const decoded = decodeJson(raw)
  return {
    score: Number(decoded.score) || 0,
    dimensions: {
      accuracy: Number(decoded?.dimensions?.accuracy) || 0,
      depth: Number(decoded?.dimensions?.depth) || 0,
      structure: Number(decoded?.dimensions?.structure) || 0,
      relevance: Number(decoded?.dimensions?.relevance) || 0
    },
    strengths: Array.isArray(decoded.strengths) ? decoded.strengths.map(String) : [],
    weaknesses: Array.isArray(decoded.weaknesses) ? decoded.weaknesses.map(String) : [],
    missedPoints: Array.isArray(decoded.missedPoints) ? decoded.missedPoints.map(String) : [],
    referenceAnswer: String(decoded.referenceAnswer || ''),
    followUpHint: String(decoded.followUpHint || '')
  }
}

export async function generateFinalReport({ resume, jobDescription = '', config, records, settings }) {
  const systemPrompt =
    '你是技术面试终审官。请根据整场模拟面试所有题目的回答与单题评分，生成客观、有针对性的综合评估报告与改进建议。\n必须只返回合法 JSON 对象，不要附加任何解释。'

  const qaSummaries = records
    .map((record) => {
      const q = record.question
      let status = '未评分'
      if (record.skipped) {
        status = '【跳过】'
      } else if (record.evaluation) {
        status = `得分 ${record.evaluation.score}/100 | 亮点: ${record.evaluation.strengths.join('; ')} | 不足: ${record.evaluation.weaknesses.join('; ')}`
      }
      const snippet = String(record.transcript || '')
        .trim()
        .slice(0, 300)
      return `Q${q.index} [${q.category}]: ${q.question}\n回答摘要(${Math.round(record.durationSeconds || 0)}s): ${snippet || '无'}\n评估: ${status}`
    })
    .join('\n\n')

  const jd = sanitizeJd(jobDescription, 1200)
  const jdSummaryBlock = jd
    ? `\n\n目标岗位 JD 摘要：\n${jd}`
    : ''
  const jdSchemaBlock = jd
    ? `,
  "jdMatch": {
    "matchScore": 80,
    "summary": "对照目标岗位 JD 的核心匹配度总结（80~140字）",
    "matchedPoints": ["已贴合 JD 的核心优势/经验1", "已贴合 JD 的核心优势/经验2"],
    "gapPoints": ["JD 明确要求但当前表现薄弱或需面试前补齐的短板1", "短板2"]
  }`
    : ''

  const userPrompt = `目标岗位：${config.targetRole}
面试难度：${config.difficulty}
总题数：${records.length}

整场问答记录与单题评分：
${qaSummaries}

候选人简历摘要：
${String(resume || '').slice(0, 1500)}${jdSummaryBlock}

请综合所有题目表现（跳过或未作答的题目按低分计入综合表现），严格输出以下 JSON：
{
  "overallScore": 78,
  "hiringDecision": "推荐（必须从 强烈推荐 / 推荐 / 待定 / 不推荐 四选一）",
  "dimensions": {
    "accuracy": 80,
    "depth": 75,
    "structure": 79,
    "relevance": 81
  },
  "overallComment": "整场面试的综合评语（120~220字，指出候选人竞争力、项目厚度与短板）",
  "topStrengths": ["核心优势1", "核心优势2", "核心优势3"],
  "improvementPlan": ["具体可执行提升建议1（结合具体技术点或话术）", "具体可执行提升建议2", "具体可执行提升建议3"]${jdSchemaBlock}
}`

  const raw = await chatCompletion({
    systemPrompt,
    userPrompt,
    temperature: 0.3,
    settings
  })

  const decoded = decodeJson(raw)
  const rawJdMatch = decoded?.jdMatch
  const jdMatch =
    jd && rawJdMatch && typeof rawJdMatch === 'object'
      ? {
          matchScore: Math.max(0, Math.min(100, Number(rawJdMatch.matchScore) || 0)),
          summary: String(rawJdMatch.summary || ''),
          matchedPoints: Array.isArray(rawJdMatch.matchedPoints)
            ? rawJdMatch.matchedPoints.map(String)
            : [],
          gapPoints: Array.isArray(rawJdMatch.gapPoints) ? rawJdMatch.gapPoints.map(String) : []
        }
      : null

  return {
    overallScore: Number(decoded.overallScore) || 0,
    hiringDecision: String(decoded.hiringDecision || '待定'),
    dimensions: {
      accuracy: Number(decoded?.dimensions?.accuracy) || 0,
      depth: Number(decoded?.dimensions?.depth) || 0,
      structure: Number(decoded?.dimensions?.structure) || 0,
      relevance: Number(decoded?.dimensions?.relevance) || 0
    },
    overallComment: String(decoded.overallComment || ''),
    topStrengths: Array.isArray(decoded.topStrengths) ? decoded.topStrengths.map(String) : [],
    improvementPlan: Array.isArray(decoded.improvementPlan)
      ? decoded.improvementPlan.map(String)
      : [],
    jdMatch
  }
}
