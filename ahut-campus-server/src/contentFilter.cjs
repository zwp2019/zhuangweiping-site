// Sensitive content & PII filter: replaces sensitive spans directly with 😊.
// Uses zero RegExp lookbehinds for universal browser & Node compatibility.
const SMILE = '😊'

const CJK_TERMS = [
  // 常见脏话与人身攻击
  '傻逼',
  '煞笔',
  '沙比',
  '傻比',
  '傻屄',
  '妈逼',
  '马逼',
  '妈卖批',
  '操你妈',
  '草泥马',
  '肏你妈',
  '日你妈',
  '干你娘',
  '操你',
  '草你',
  '尼玛',
  '你妈死了',
  '司马',
  '死妈',
  '全家死',
  '死全家',
  '滚蛋',
  '滚犊子',
  '去死',
  '脑残',
  '智障',
  '弱智',
  '废物',
  '畜生',
  '杂种',
  '狗娘养',
  '王八蛋',
  '贱人',
  '贱货',
  '婊子',
  '臭婊',
  '荡妇',
  '装逼',
  '牛逼',
  '二逼',
  '逼养的',
  '狗逼',
  '骚逼',
  '臭逼',
  '烂逼',
  '他妈的',
  '她妈的',
  '特么的',
  '去你妈',
  '我操',
  '卧槽',
  '我日',
  '狗东西',
  '人渣',
  '败类',
  // 涉黄 / 低俗
  '色情',
  '淫秽',
  '约炮',
  '嫖娼',
  '卖淫',
  '援交',
  '裸聊',
  '裸照',
  '艳照',
  '黄片',
  '毛片',
  '三级片',
  '成人电影',
  '情色',
  '做爱',
  '性交',
  '口交',
  '肛交',
  '强奸',
  '轮奸',
  '迷奸',
  '乱伦',
  '自慰',
  '打飞机',
  '鸡巴',
  '几把',
  'JB',
  '阴茎',
  '阴道',
  '阳具',
  '高潮',
  '一夜情',
  '包夜',
  '上门服务',
  '同城约',
  '招嫖',
  // 涉赌 / 涉毒 / 暴恐 / 违禁
  '赌博',
  '网赌',
  '六合彩',
  '时时彩',
  '博彩',
  '澳门赌场',
  '线上赌场',
  '炸金花平台',
  '海洛因',
  '冰毒',
  '大麻',
  '摇头丸',
  '可卡因',
  '鸦片',
  '麻古',
  '吸毒',
  '贩毒',
  '毒枭',
  '枪支',
  '手枪',
  '步枪',
  '弹药',
  '炸药',
  '雷管',
  '自制炸弹',
  '恐怖袭击',
  '恐袭',
  '自杀方法',
  '教唆自杀',
  '割腕教程',
  '烧炭自杀',
  // 诈骗 / 黑灰产 / 违规校园广告
  '刷单',
  '兼职刷单',
  '裸贷',
  '套路贷',
  '高利贷',
  '洗钱',
  '跑分',
  '办假证',
  '刻章办证',
  '代考',
  '枪手代考',
  '论文代写',
  '代写论文',
  '卖答案',
  '考前答案',
  '查开房',
  '社工库',
  '人肉搜索',
  '公民信息出售',
  '买卖银行卡',
  '买卖电话卡',
  '翻墙软件',
  '科学上网出售',
  '卖VPN',
  // 涉政 / 邪教 / 重大敏感
  '法轮功',
  '法轮大法',
  '李洪志',
  '全能神',
  '东方闪电',
  '六四事件',
  '天安门事件',
  '台独',
  '港独',
  '藏独',
  '疆独',
  '反共',
  '反党',
  '反政府',
  '推翻政府',
  '颠覆政权',
  '习近平',
  '共产党下台',
  '中南海',
  '政治庇护',
  '游行示威',
  '罢课游行',
  '煽动颠覆',
]

const ASCII_TERMS = [
  'fuck',
  'fucker',
  'fucking',
  'motherfucker',
  'shit',
  'bullshit',
  'bitch',
  'bastard',
  'asshole',
  'dick',
  'pussy',
  'cunt',
  'slut',
  'whore',
  'porn',
  'pornhub',
  'xvideos',
  'onlyfans',
  'nigger',
  'nigga',
  'chink',
  'nmsl',
  'cnm',
  'tmd',
  'nmb',
  'rnm',
  'qnmlgb',
  'wcnm',
  'sb',
  'sjb',
  'nt',
  'caonima',
  'shabi',
  'falungong',
]

const PATTERN_RULES = [
  { re: /https?:\/\/[^\s\u4e00-\u9fff]+/gi, guard: 'none' },
  { re: /\bwww\.[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/[^\s\u4e00-\u9fff]*)?/gi, guard: 'none' },
  {
    re: /\b[a-z0-9][a-z0-9-]{1,30}\.(?:com|cn|net|org|top|xyz|cc|vip|icu|shop|info|club|live|me|io|tv|bet|win)(?:\/[^\s\u4e00-\u9fff]*)?/gi,
    guard: 'none',
  },
  { re: /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi, guard: 'none' },
  {
    re: /[1-9]\d{5}(?:19|20)\d{2}(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])\d{3}[\dxX]/g,
    guard: 'digit',
  },
  { re: /1[3-9]\d[\s._-]?\d{4}[\s._-]?\d{4}/g, guard: 'digit' },
  { re: /\d(?:[\s-]?\d){14,18}/g, guard: 'digit' },
  { re: /(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)/g, guard: 'digit' },
  {
    re: /(?:加我?|联系|私聊)?(?:微\s*信|威\s*信|v\s*信|vx|wx|weixin|wechat|qq|扣扣|企鹅|tg|telegram|电报|手机号?|电话|联系方式)\s*[:：号是=+\-]?\s*[a-z0-9_.\-]{5,24}/gi,
    guard: 'none',
  },
  { re: /\d{8,12}/g, guard: 'digit' },
]

function toHalfWidthChar(ch) {
  const code = ch.charCodeAt(0)
  if (code === 0x3000) return ' '
  if (code >= 0xff01 && code <= 0xff5e) return String.fromCharCode(code - 0xfee0)
  return ch
}

function normalizeWidth(str) {
  let out = ''
  for (let i = 0; i < str.length; i++) out += toHalfWidthChar(str[i])
  return out
}

const SEPARATOR_RE = /[\s`~!@#$%^&*()\-_=+[\]{}\\|;:'",.<>/?·！￥…（）—【】、；：‘’“”，。《》？*•・]/

function isAsciiAlnum(ch) {
  return !!ch && /[a-z0-9]/i.test(ch)
}

function isDigit(ch) {
  return !!ch && /[0-9]/.test(ch)
}

function compileCjkList(extraWords = []) {
  const set = new Set()
  for (const w of [...CJK_TERMS, ...extraWords]) {
    const clean = normalizeWidth(String(w || ''))
      .toLowerCase()
      .replace(new RegExp(SEPARATOR_RE.source, 'g'), '')
      .trim()
    if (clean.length >= 2) set.add(clean)
  }
  return Array.from(set).sort((a, b) => b.length - a.length)
}

const ASCII_REGEX = new RegExp(
  `(?:${ASCII_TERMS.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`,
  'gi',
)

function mergeSpans(spans) {
  if (!spans.length) return []
  spans.sort((a, b) => a[0] - b[0] || b[1] - a[1])
  const merged = [spans[0].slice()]
  for (let i = 1; i < spans.length; i++) {
    const [s, e] = spans[i]
    const last = merged[merged.length - 1]
    if (s <= last[1]) {
      if (e > last[1]) last[1] = e
    } else {
      merged.push([s, e])
    }
  }
  return merged
}

function createContentFilter(extraWords = []) {
  const cjkList = compileCjkList(extraWords)

  function maskText(raw) {
    if (typeof raw !== 'string' || !raw) return ''
    const half = normalizeWidth(raw)
    const spans = []

    for (const { re, guard } of PATTERN_RULES) {
      re.lastIndex = 0
      let m
      while ((m = re.exec(half)) !== null) {
        const start = m.index
        const end = start + m[0].length
        const ok = guard !== 'digit' || (!isDigit(half[start - 1]) && !isDigit(half[end]))
        if (ok && m[0].length > 0) spans.push([start, end])
        if (m.index === re.lastIndex) re.lastIndex++
      }
    }

    ASCII_REGEX.lastIndex = 0
    let am
    while ((am = ASCII_REGEX.exec(half)) !== null) {
      const start = am.index
      const end = start + am[0].length
      if (!isAsciiAlnum(half[start - 1]) && !isAsciiAlnum(half[end])) {
        spans.push([start, end])
      }
    }

    let compact = ''
    const origIdx = []
    for (let i = 0; i < half.length; i++) {
      const ch = half[i]
      if (SEPARATOR_RE.test(ch)) continue
      compact += ch.toLowerCase()
      origIdx.push(i)
    }

    if (compact.length >= 2) {
      for (const term of cjkList) {
        let pos = 0
        while ((pos = compact.indexOf(term, pos)) !== -1) {
          const endPos = pos + term.length - 1
          const startOrig = origIdx[pos]
          const endOrig = origIdx[endPos] + 1
          const pureAscii = /^[a-z0-9]+$/.test(term)
          const boundaryOk =
            !pureAscii || (!isAsciiAlnum(half[startOrig - 1]) && !isAsciiAlnum(half[endOrig]))
          if (boundaryOk) spans.push([startOrig, endOrig])
          pos += term.length
        }
      }
    }

    if (!spans.length) return raw

    const merged = mergeSpans(spans)
    let out = ''
    let cursor = 0
    for (const [s, e] of merged) {
      if (s > cursor) out += raw.slice(cursor, s)
      out += SMILE
      cursor = e
    }
    if (cursor < raw.length) out += raw.slice(cursor)
    return out
  }

  return { maskText, SMILE }
}

const defaultFilter = createContentFilter()

module.exports = {
  createContentFilter,
  maskSensitiveText: defaultFilter.maskText,
  SMILE,
}
