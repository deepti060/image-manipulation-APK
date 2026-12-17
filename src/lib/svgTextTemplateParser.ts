import { TEXT_TEMPLATE_SVG_XML } from '@/lib/textTemplateSvgXml'
import type { TextTemplateItem } from '@/lib/textTemplates'
import {
  DEFAULT_TEXT_SHADOW,
  type TextAlign,
  type TextDraftSettings,
  type TextGraphicObject,
  type TextObject,
  type TextShadowConfig,
} from '@/types/editor'

type Matrix2D = [number, number, number, number, number, number]
const IDENTITY: Matrix2D = [1, 0, 0, 1, 0, 0]

type XmlNode = {
  tag: string
  attrs: Record<string, string>
  text: string
  children: XmlNode[]
  parent: XmlNode | null
  rawStart: number
  rawEnd: number
}

function unescapeXml(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
}

function parseAttrs(raw: string): Record<string, string> {
  const attrs: Record<string, string> = {}
  const re = /([a-zA-Z_:][\w:.-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g
  let m: RegExpExecArray | null
  while ((m = re.exec(raw)) !== null) {
    attrs[m[1]] = unescapeXml(m[2] ?? m[3] ?? '')
  }
  return attrs
}

function parseXmlTree(xml: string): XmlNode | null {
  const tagRe = /<!--[\s\S]*?-->|<\/?([a-zA-Z_:][\w:.-]*)([^>]*?)\s*(\/?)>/g
  const stack: XmlNode[] = []
  let root: XmlNode | null = null
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = tagRe.exec(xml)) !== null) {
    const full = match[0]
    if (full.startsWith('<!--')) continue

    const textChunk = xml.slice(lastIndex, match.index)
    if (textChunk && stack.length > 0) {
      stack[stack.length - 1].text += unescapeXml(textChunk)
    }
    lastIndex = tagRe.lastIndex

    const isClose = full.startsWith('</')
    const tag = match[1].toLowerCase()
    const selfClose = match[3] === '/'

    if (isClose) {
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].tag === tag) {
          stack[i].rawEnd = tagRe.lastIndex
          stack.length = i
          break
        }
      }
      continue
    }

    const parent = stack.length > 0 ? stack[stack.length - 1] : null
    const node: XmlNode = {
      tag,
      attrs: parseAttrs(match[2] ?? ''),
      text: '',
      children: [],
      parent,
      rawStart: match.index,
      rawEnd: tagRe.lastIndex,
    }
    if (parent) parent.children.push(node)
    if (!root && tag === 'svg') root = node
    if (!selfClose) stack.push(node)
  }

  return root
}

function collectTextContent(node: XmlNode): string {
  let out = node.text
  for (const child of node.children) {
    out += ' ' + collectTextContent(child)
  }
  return out
}

function findNodes(root: XmlNode, predicate: (n: XmlNode) => boolean): XmlNode[] {
  const out: XmlNode[] = []
  const walk = (n: XmlNode) => {
    if (predicate(n)) out.push(n)
    for (const c of n.children) walk(c)
  }
  walk(root)
  return out
}

function findById(root: XmlNode, id: string): XmlNode | null {
  if (root.attrs.id === id) return root
  for (const c of root.children) {
    const found = findById(c, id)
    if (found) return found
  }
  return null
}

function isInsideTag(node: XmlNode, tagName: string): boolean {
  let cur: XmlNode | null = node.parent
  while (cur) {
    if (cur.tag === tagName) return true
    cur = cur.parent
  }
  return false
}

function mulMatrix(m1: Matrix2D, m2: Matrix2D): Matrix2D {
  return [
    m1[0] * m2[0] + m1[2] * m2[1],
    m1[1] * m2[0] + m1[3] * m2[1],
    m1[0] * m2[2] + m1[2] * m2[3],
    m1[1] * m2[2] + m1[3] * m2[3],
    m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
    m1[1] * m2[4] + m1[3] * m2[5] + m1[5],
  ]
}

function applyMatrix(m: Matrix2D, x: number, y: number): { x: number; y: number } {
  return {
    x: m[0] * x + m[2] * y + m[4],
    y: m[1] * x + m[3] * y + m[5],
  }
}

function parseTransformAttr(raw: string | undefined): Matrix2D {
  if (!raw) return IDENTITY
  let current: Matrix2D = IDENTITY
  const regex = /(translate|rotate|scale)\(([^)]+)\)/gi
  let match: RegExpExecArray | null
  while ((match = regex.exec(raw)) !== null) {
    const fn = match[1].toLowerCase()
    const nums = match[2]
      .trim()
      .split(/[\s,]+/)
      .map(Number)
      .filter((n) => !Number.isNaN(n))
    if (fn === 'translate' && nums.length >= 1) {
      current = mulMatrix(current, [1, 0, 0, 1, nums[0], nums[1] ?? 0])
    } else if (fn === 'scale' && nums.length >= 1) {
      const sx = nums[0]
      current = mulMatrix(current, [sx, 0, 0, nums[1] ?? sx, 0, 0])
    } else if (fn === 'rotate' && nums.length >= 1) {
      const rad = (nums[0] * Math.PI) / 180
      const cos = Math.cos(rad)
      const sin = Math.sin(rad)
      const cx = nums[1] ?? 0
      const cy = nums[2] ?? 0
      let rot: Matrix2D = [cos, sin, -sin, cos, 0, 0]
      if (cx !== 0 || cy !== 0) {
        rot = mulMatrix(mulMatrix([1, 0, 0, 1, cx, cy], rot), [1, 0, 0, 1, -cx, -cy])
      }
      current = mulMatrix(current, rot)
    }
  }
  return current
}

function getInheritedAttr(el: XmlNode, attr: string): string | null {
  let node: XmlNode | null = el
  while (node) {
    const val = node.attrs[attr]
    if (val !== undefined && val !== '') return val
    if (node.tag === 'svg') break
    node = node.parent
  }
  return null
}

function getCumulativeMatrix(el: XmlNode): Matrix2D {
  const chain: XmlNode[] = []
  let node: XmlNode | null = el
  while (node && node.tag !== 'svg') {
    chain.unshift(node)
    node = node.parent
  }
  return chain.reduce<Matrix2D>(
    (acc, cur) => mulMatrix(acc, parseTransformAttr(cur.attrs.transform)),
    IDENTITY,
  )
}

function resolveFillColor(svgRoot: XmlNode, rawFill: string | null): string {
  if (!rawFill || rawFill === 'none') return '#1e293b'
  const urlMatch = rawFill.match(/^url\(#([^)]+)\)$/)
  if (urlMatch) {
    const grad = findById(svgRoot, urlMatch[1])
    const stop = grad ? findNodes(grad, (n) => n.tag === 'stop')[0] : undefined
    const stopColor = stop?.attrs['stop-color']
    if (stopColor) return stopColor
    return '#1e293b'
  }
  return rawFill
}

function resolveFilterShadow(
  svgRoot: XmlNode,
  rawFilter: string | null,
  scale: number,
  fallbackShadow: TextShadowConfig,
): TextShadowConfig {
  if (fallbackShadow.enabled) return { ...fallbackShadow }
  if (!rawFilter) return { ...DEFAULT_TEXT_SHADOW }
  const urlMatch = rawFilter.match(/^url\(#([^)]+)\)$/)
  if (!urlMatch) return { ...DEFAULT_TEXT_SHADOW }
  const filterEl = findById(svgRoot, urlMatch[1])
  const dropEl = filterEl ? findNodes(filterEl, (n) => n.tag === 'fedropshadow')[0] : undefined
  if (!dropEl) return { ...DEFAULT_TEXT_SHADOW }

  const dx = Number(dropEl.attrs.dx ?? 0)
  const dy = Number(dropEl.attrs.dy ?? 2)
  const stdDev = Number(dropEl.attrs.stddeviation ?? 2)
  const floodColor = dropEl.attrs['flood-color'] || '#000000'
  return {
    enabled: true,
    color: floodColor,
    blur: Math.max(0, Math.round(stdDev * 2 * scale)),
    offsetX: Math.round(dx * scale),
    offsetY: Math.round(dy * scale),
  }
}

function resolveTextPathAnchor(
  svgRoot: XmlNode,
  textEl: XmlNode,
): { x: number; y: number; textAnchor: string | null } | null {
  const tp = findNodes(textEl, (n) => n.tag === 'textpath')[0]
  if (!tp) return null
  const href = tp.attrs.href || tp.attrs['xlink:href']
  const pathId = href?.replace(/^#/, '')
  if (!pathId) return null
  const pathEl = findById(svgRoot, pathId)
  const d = pathEl?.attrs.d ?? ''
  const arcMatch = d.match(
    /M\s*(-?[\d.]+)[\s,]+(-?[\d.]+)\s*A\s*(-?[\d.]+)[\s,]+(-?[\d.]+)[\s,]+-?[\d.]+[\s,]+-?[\d.]+[\s,]+(\d)[\s,]+(-?[\d.]+)[\s,]+(-?[\d.]+)/i,
  )
  if (arcMatch) {
    const x1 = Number(arcMatch[1])
    const y1 = Number(arcMatch[2])
    const ry = Number(arcMatch[4])
    const sweep = Number(arcMatch[5])
    const x2 = Number(arcMatch[6])
    const y2 = Number(arcMatch[7])
    const midX = (x1 + x2) / 2
    const baseMidY = (y1 + y2) / 2
    const midY = sweep === 1 ? baseMidY - ry * 0.42 : baseMidY + ry * 0.42
    return {
      x: midX,
      y: midY,
      textAnchor: tp.attrs['text-anchor'] ?? getInheritedAttr(textEl, 'text-anchor'),
    }
  }
  const nums = d.match(/-?[\d.]+/g)?.map(Number) ?? []
  if (nums.length >= 4) {
    return {
      x: (nums[0] + nums[nums.length - 2]) / 2,
      y: (nums[1] + nums[nums.length - 1]) / 2,
      textAnchor: tp.attrs['text-anchor'] ?? getInheritedAttr(textEl, 'text-anchor'),
    }
  }
  return null
}

function normalizeFontFamily(raw: string | null, fallback: string): string {
  if (!raw) return fallback
  const lower = raw.toLowerCase()
  if (lower.includes('playfair')) return "'Playfair Display', Georgia, serif"
  if (lower.includes('great vibes')) return "'Great Vibes', cursive"
  if (lower.includes('pacifico')) return "'Pacifico', cursive"
  if (lower.includes('fredoka')) return "'Fredoka', sans-serif"
  if (lower.includes('bebas')) return "'Bebas Neue', sans-serif"
  if (lower.includes('caveat')) return "'Caveat', cursive"
  if (lower.includes('arial black')) return 'Arial Black, sans-serif'
  if (lower.includes('arial')) return 'Arial, sans-serif'
  if (lower.includes('georgia')) return 'Georgia, serif'
  if (lower.includes('impact')) return 'Impact, sans-serif'
  if (lower.includes('monospace')) return 'Courier New, monospace'
  if (lower.includes('inter')) return 'Inter, sans-serif'
  return raw
}

export function parseSvgTemplateForCanvas(params: {
  template: TextTemplateItem
  imageWidth: number
  imageHeight: number
  textDraft: TextDraftSettings
}): { texts: TextObject[]; graphic: TextGraphicObject | null } {
  const { template, imageWidth, imageHeight, textDraft } = params

  const svgRaw = TEXT_TEMPLATE_SVG_XML[template.src]
  if (!svgRaw) return { texts: [], graphic: null }

  const svgRoot = parseXmlTree(svgRaw)
  if (!svgRoot) return { texts: [], graphic: null }

  const aspect = template.width / Math.max(1, template.height)
  const targetW = Math.min(imageWidth * 0.78, Math.max(180, imageWidth * 0.5))
  let width = targetW
  let height = width / aspect
  if (height > imageHeight * 0.7) {
    height = imageHeight * 0.7
    width = height * aspect
  }
  const scale = width / Math.max(1, template.width)
  const originX = Math.max(8, (imageWidth - width) / 2)
  const originY = Math.max(8, (imageHeight - height) / 2)

  const decorShapes = findNodes(
    svgRoot,
    (n) =>
      ['path', 'rect', 'circle', 'ellipse', 'polygon', 'polyline', 'line'].includes(n.tag) &&
      !isInsideTag(n, 'defs'),
  )

  const baseId = `tpl-${Date.now()}`
  let graphic: TextGraphicObject | null = null
  if (decorShapes.length > 0) {
    const decorSvg = svgRaw.replace(/<text\b[\s\S]*?<\/text>/gi, '')
    graphic = {
      id: `${baseId}-bg`,
      src: decorSvg,
      label: `${template.label} (Art)`,
      x: originX,
      y: originY,
      width,
      height,
      rotation: 0,
      opacity: textDraft.opacity,
      shadow: { ...textDraft.shadow },
    }
  }

  const textNodes = findNodes(svgRoot, (n) => n.tag === 'text')
  const parsedTexts: TextObject[] = []

  textNodes.forEach((el, index) => {
    const rawContent = collectTextContent(el).replace(/\s+/g, ' ').trim()
    if (!rawContent) return

    const matrix = getCumulativeMatrix(el)
    const matrixScale = Math.max(0.25, Math.hypot(matrix[2], matrix[3]))
    const angleDeg = (Math.atan2(matrix[1], matrix[0]) * 180) / Math.PI

    const tpAnchor = resolveTextPathAnchor(svgRoot, el)
    const rawX = tpAnchor ? tpAnchor.x : Number(el.attrs.x ?? 0)
    const rawY = tpAnchor ? tpAnchor.y : Number(el.attrs.y ?? 0)
    const anchor = applyMatrix(matrix, rawX, rawY)

    const svgFontSize = Number(getInheritedAttr(el, 'font-size') ?? 16)
    const fontSize = Math.max(8, Math.round(svgFontSize * matrixScale * scale))
    const fontFamily = normalizeFontFamily(
      getInheritedAttr(el, 'font-family'),
      textDraft.fontFamily,
    )

    const rawWeight = (getInheritedAttr(el, 'font-weight') ?? 'normal').toLowerCase()
    const numWeight = Number(rawWeight)
    const fontWeight: 'normal' | 'bold' =
      rawWeight === 'bold' || (!Number.isNaN(numWeight) && numWeight >= 600) ? 'bold' : 'normal'

    const rawStyle = (getInheritedAttr(el, 'font-style') ?? 'normal').toLowerCase()
    const fontStyle: 'normal' | 'italic' = rawStyle === 'italic' ? 'italic' : 'normal'

    const rawDeco = (getInheritedAttr(el, 'text-decoration') ?? '').toLowerCase()
    const underline = rawDeco.includes('underline')

    const rawAnchor = (
      tpAnchor?.textAnchor ??
      getInheritedAttr(el, 'text-anchor') ??
      'start'
    ).toLowerCase()
    const textAlign: TextAlign =
      rawAnchor === 'middle' ? 'center' : rawAnchor === 'end' ? 'right' : 'left'

    const fill = resolveFillColor(svgRoot, getInheritedAttr(el, 'fill'))
    const rawOpacity = Number(getInheritedAttr(el, 'opacity') ?? 1)
    const opacity = Number.isNaN(rawOpacity)
      ? 100
      : Math.max(5, Math.min(100, Math.round(rawOpacity * 100)))

    const shadow = resolveFilterShadow(
      svgRoot,
      getInheritedAttr(el, 'filter'),
      scale,
      textDraft.shadow,
    )

    const letterSpacing = Number(getInheritedAttr(el, 'letter-spacing') ?? 0)
    const charFactor = 0.68 + Math.min(0.35, Math.max(0, letterSpacing / Math.max(8, svgFontSize)))
    const estWidth = Math.max(
      fontSize * 2.2,
      Math.min(width * 0.96, rawContent.length * fontSize * charFactor + fontSize * 0.9),
    )

    const localDx = textAlign === 'center' ? -estWidth / 2 : textAlign === 'right' ? -estWidth : 0
    const localDy = -fontSize * 0.92
    const rad = (angleDeg * Math.PI) / 180
    const cos = Math.cos(rad)
    const sin = Math.sin(rad)

    const boxX = originX + anchor.x * scale + (localDx * cos - localDy * sin)
    const boxY = originY + anchor.y * scale + (localDx * sin + localDy * cos)

    parsedTexts.push({
      id: `${baseId}-t${index}`,
      x: boxX,
      y: boxY,
      width: estWidth,
      rotation: Math.round(angleDeg),
      text: rawContent,
      fontSize,
      fontFamily,
      fontWeight,
      fontStyle,
      underline,
      textAlign,
      fill,
      opacity,
      shadow,
    })
  })

  return { texts: parsedTexts, graphic }
}
