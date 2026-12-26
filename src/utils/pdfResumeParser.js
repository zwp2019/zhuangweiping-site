// Pure client-side PDF text extraction using lazy-loaded pdfjs-dist.
// Zero third-party CDN calls and zero server uploads: files stay strictly in browser memory.

const MAX_PDF_BYTES = 15 * 1024 * 1024 // 15 MB
const MIN_EXTRACTED_CHARS = 20

function extractPageLines(items) {
  const lines = []
  let currentLine = ''
  let lastY = null

  for (const item of items) {
    if (!item || typeof item.str !== 'string') continue
    const text = item.str
    const y = Array.isArray(item.transform) ? item.transform[5] : null

    if (lastY !== null && y !== null && Math.abs(y - lastY) > 3) {
      if (currentLine.trim()) {
        lines.push(currentLine.trim())
      }
      currentLine = text
    } else {
      if (currentLine && text && !currentLine.endsWith(' ') && !text.startsWith(' ')) {
        currentLine += ' '
      }
      currentLine += text
    }

    lastY = y

    if (item.hasEOL) {
      if (currentLine.trim()) {
        lines.push(currentLine.trim())
      }
      currentLine = ''
      lastY = null
    }
  }

  if (currentLine.trim()) {
    lines.push(currentLine.trim())
  }

  return lines.join('\n')
}

export async function extractTextFromPdfFile(file) {
  if (!file) {
    throw new Error('未选择有效的 PDF 文件。')
  }
  if (file.size > MAX_PDF_BYTES) {
    throw new Error('PDF 文件体积超过 15 MB 限制，请压缩后再导入，或直接粘贴简历文本。')
  }

  const [{ getDocument, GlobalWorkerOptions }, workerModule] = await Promise.all([
    import('pdfjs-dist'),
    import('pdfjs-dist/build/pdf.worker.min.mjs?url')
  ])

  GlobalWorkerOptions.workerSrc = workerModule.default

  const buffer = await file.arrayBuffer()
  const loadingTask = getDocument({
    data: new Uint8Array(buffer),
    useSystemFonts: true
  })

  let pdf = null
  try {
    pdf = await loadingTask.promise
    const pageTexts = []

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum += 1) {
      const page = await pdf.getPage(pageNum)
      const content = await page.getTextContent()
      const pageText = extractPageLines(content.items || [])
      if (pageText) {
        pageTexts.push(pageText)
      }
      page.cleanup?.()
    }

    const combined = pageTexts
      .join('\n\n')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim()

    if (combined.length < MIN_EXTRACTED_CHARS) {
      throw new Error(
        '未能从该 PDF 中提取到有效文字（可能是扫描版/图片型 PDF），建议复制简历文字直接粘贴，或导出可复制文字的 PDF / Markdown 文件。'
      )
    }

    return combined
  } finally {
    if (pdf && typeof pdf.destroy === 'function') {
      await pdf.destroy().catch(() => {})
    } else if (loadingTask && typeof loadingTask.destroy === 'function') {
      await loadingTask.destroy().catch(() => {})
    }
  }
}
