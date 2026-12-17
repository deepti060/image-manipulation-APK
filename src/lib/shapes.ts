import type { ShapeType, StrokeStyle } from '@/types/editor'

export const shapeOptions: { id: ShapeType; label: string }[] = [
  { id: 'rectangle', label: 'Rectangle' },
  { id: 'rounded-rectangle', label: 'Rounded rectangle' },
  { id: 'circle', label: 'Circle' },
  { id: 'ellipse', label: 'Ellipse' },
  { id: 'triangle', label: 'Triangle' },
  { id: 'diamond', label: 'Diamond' },
  { id: 'pentagon', label: 'Pentagon' },
  { id: 'hexagon', label: 'Hexagon' },
  { id: 'octagon', label: 'Octagon' },
  { id: 'star', label: 'Star' },
  { id: 'heart', label: 'Heart' },
  { id: 'cross', label: 'Cross' },
  { id: 'plus', label: 'Plus' },
  { id: 'arrow', label: 'Arrow' },
  { id: 'left-arrow', label: 'Left arrow' },
  { id: 'right-arrow', label: 'Right arrow' },
  { id: 'up-arrow', label: 'Up arrow' },
  { id: 'down-arrow', label: 'Down arrow' },
  { id: 'chevron', label: 'Chevron' },
  { id: 'cloud', label: 'Cloud' },
  { id: 'lightning', label: 'Lightning' },
  { id: 'shield', label: 'Shield' },
  { id: 'house', label: 'House' },
  { id: 'tag', label: 'Tag' },
  { id: 'bookmark', label: 'Bookmark' },
  { id: 'trapezoid', label: 'Trapezoid' },
  { id: 'parallelogram', label: 'Parallelogram' },
  { id: 'ring', label: 'Ring' },
  { id: 'burst', label: 'Burst' },
  { id: 'line', label: 'Line' },
]

export function getStrokeDashArray(style?: StrokeStyle, width = 1): number[] | undefined {
  if (style === 'dashed') return [Math.max(4, width * 3), Math.max(3, width * 2)]
  if (style === 'dotted') return [Math.max(2, width), Math.max(2, width * 1.5)]
  return undefined
}

type Pt = { x: number; y: number }

export function getShapeSvgPath(
  type: ShapeType,
  width: number,
  height: number,
  x = 0,
  y = 0,
): string {
  if (type === 'rectangle') {
    return `M ${x} ${y} H ${x + width} V ${y + height} H ${x} Z`
  }
  if (type === 'rounded-rectangle') {
    const r = Math.min(width, height) * 0.2
    return `M ${x + r} ${y} H ${x + width - r} Q ${x + width} ${y} ${x + width} ${y + r} V ${y + height - r} Q ${x + width} ${y + height} ${x + width - r} ${y + height} H ${x + r} Q ${x} ${y + height} ${x} ${y + height - r} V ${y + r} Q ${x} ${y} ${x + r} ${y} Z`
  }
  if (type === 'circle' || type === 'ellipse') {
    const rx = type === 'circle' ? Math.min(width, height) / 2 : width / 2
    const ry = type === 'circle' ? Math.min(width, height) / 2 : height / 2
    const cx = x + width / 2
    const cy = y + height / 2
    return `M ${cx - rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A ${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`
  }
  if (type === 'heart') {
    return `M ${x + width / 2} ${y + height * 0.95} C ${x + width * 0.1} ${y + height * 0.6}, ${x} ${y + height * 0.35}, ${x} ${y + height * 0.25} C ${x} ${y + height * 0.08}, ${x + width * 0.2} ${y}, ${x + width / 2} ${y + height * 0.25} C ${x + width * 0.8} ${y}, ${x + width} ${y + height * 0.08}, ${x + width} ${y + height * 0.25} C ${x + width} ${y + height * 0.35}, ${x + width * 0.9} ${y + height * 0.6}, ${x + width / 2} ${y + height * 0.95} Z`
  }
  if (type === 'cloud') {
    return `M ${x + width * 0.2} ${y + height * 0.85} C ${x + width * 0.05} ${y + height * 0.85}, ${x} ${y + height * 0.7}, ${x} ${y + height * 0.5} C ${x} ${y + height * 0.35}, ${x + width * 0.15} ${y + height * 0.25}, ${x + width * 0.3} ${y + height * 0.25} C ${x + width * 0.35} ${y + height * 0.1}, ${x + width * 0.5} ${y}, ${x + width * 0.7} ${y} C ${x + width * 0.9} ${y}, ${x + width} ${y + height * 0.15}, ${x + width} ${y + height * 0.35} C ${x + width} ${y + height * 0.4}, ${x + width * 0.98} ${y + height * 0.45}, ${x + width * 0.95} ${y + height * 0.5} C ${x + width * 1.05} ${y + height * 0.7}, ${x + width * 0.9} ${y + height * 0.85}, ${x + width * 0.8} ${y + height * 0.85} Z`
  }
  if (type === 'ring') {
    const rOuter = Math.min(width, height) / 2
    const rInner = rOuter * 0.5
    const cx = x + width / 2
    const cy = y + height / 2
    return `M ${cx - rOuter} ${cy} A ${rOuter} ${rOuter} 0 1 0 ${cx + rOuter} ${cy} A ${rOuter} ${rOuter} 0 1 0 ${cx - rOuter} ${cy} Z M ${cx - rInner} ${cy} A ${rInner} ${rInner} 0 1 1 ${cx + rInner} ${cy} A ${rInner} ${rInner} 0 1 1 ${cx - rInner} ${cy} Z`
  }
  if (type === 'line') {
    return `M ${x} ${y + height / 2} L ${x + width} ${y + height / 2}`
  }

  const pts = getPolygonPoints(type, width, height, x, y)
  if (!pts.length) return ''
  return `${pts.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(2)} ${pt.y.toFixed(2)}`).join(' ')} Z`
}

function getPolygonPoints(
  type: ShapeType,
  width: number,
  height: number,
  offsetX = 0,
  offsetY = 0,
): Pt[] {
  const p = (px: number, py: number): Pt => ({ x: offsetX + px, y: offsetY + py })
  const regular = (sides: number) =>
    Array.from({ length: sides }, (_, index) => {
      const angle = -Math.PI / 2 + (index * Math.PI * 2) / sides
      return p(
        width / 2 + (Math.cos(angle) * width) / 2,
        height / 2 + (Math.sin(angle) * height) / 2,
      )
    })

  switch (type) {
    case 'diamond':
      return [p(width / 2, 0), p(width, height / 2), p(width / 2, height), p(0, height / 2)]
    case 'triangle':
      return [p(width / 2, 0), p(width, height), p(0, height)]
    case 'house':
      return [p(width / 2, 0), p(width, height * 0.4), p(width, height), p(0, height), p(0, height * 0.4)]
    case 'parallelogram':
      return [p(width * 0.2, 0), p(width, 0), p(width * 0.8, height), p(0, height)]
    case 'trapezoid':
      return [p(width * 0.2, 0), p(width * 0.8, 0), p(width, height), p(0, height)]
    case 'plus':
      return [
        p(width * 0.35, 0), p(width * 0.65, 0), p(width * 0.65, height * 0.35),
        p(width, height * 0.35), p(width, height * 0.65), p(width * 0.65, height * 0.65),
        p(width * 0.65, height), p(width * 0.35, height), p(width * 0.35, height * 0.65),
        p(0, height * 0.65), p(0, height * 0.35), p(width * 0.35, height * 0.35),
      ]
    case 'cross':
      return [
        p(width * 0.2, 0), p(width * 0.5, height * 0.3), p(width * 0.8, 0),
        p(width, height * 0.2), p(width * 0.7, height * 0.5), p(width, height * 0.8),
        p(width * 0.8, height), p(width * 0.5, height * 0.7), p(width * 0.2, height),
        p(0, height * 0.8), p(width * 0.3, height * 0.5), p(0, height * 0.2),
      ]
    case 'right-arrow':
    case 'arrow':
      return [
        p(0, height * 0.3), p(width * 0.6, height * 0.3), p(width * 0.6, 0),
        p(width, height / 2), p(width * 0.6, height), p(width * 0.6, height * 0.7), p(0, height * 0.7),
      ]
    case 'left-arrow':
      return [
        p(width, height * 0.3), p(width * 0.4, height * 0.3), p(width * 0.4, 0),
        p(0, height / 2), p(width * 0.4, height), p(width * 0.4, height * 0.7), p(width, height * 0.7),
      ]
    case 'up-arrow':
      return [
        p(width * 0.3, height), p(width * 0.3, height * 0.4), p(0, height * 0.4),
        p(width / 2, 0), p(width, height * 0.4), p(width * 0.7, height * 0.4), p(width * 0.7, height),
      ]
    case 'down-arrow':
      return [
        p(width * 0.3, 0), p(width * 0.3, height * 0.6), p(0, height * 0.6),
        p(width / 2, height), p(width, height * 0.6), p(width * 0.7, height * 0.6), p(width * 0.7, 0),
      ]
    case 'chevron':
      return [
        p(0, 0), p(width * 0.6, 0), p(width, height / 2),
        p(width * 0.6, height), p(0, height), p(width * 0.4, height / 2),
      ]
    case 'bookmark':
      return [p(0, 0), p(width, 0), p(width, height), p(width / 2, height * 0.75), p(0, height)]
    case 'tag':
      return [p(0, 0), p(width * 0.7, 0), p(width, height * 0.3), p(width, height), p(0, height)]
    case 'shield':
      return [p(0, 0), p(width, 0), p(width, height * 0.6), p(width / 2, height), p(0, height * 0.6)]
    case 'lightning':
      return [
        p(width * 0.55, 0), p(width * 0.1, height * 0.55), p(width * 0.5, height * 0.55),
        p(width * 0.4, height), p(width * 0.9, height * 0.45), p(width * 0.5, height * 0.45),
      ]
    case 'star': {
      const pts: Pt[] = []
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 1 : 0.42
        const angle = -Math.PI / 2 + (i * Math.PI) / 5
        pts.push(p(width / 2 + (Math.cos(angle) * width * r) / 2, height / 2 + (Math.sin(angle) * height * r) / 2))
      }
      return pts
    }
    case 'burst': {
      const pts: Pt[] = []
      const spikes = 12
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? 1 : 0.68
        const angle = -Math.PI / 2 + (i * Math.PI) / spikes
        pts.push(p(width / 2 + (Math.cos(angle) * width * r) / 2, height / 2 + (Math.sin(angle) * height * r) / 2))
      }
      return pts
    }
    case 'pentagon':
      return regular(5)
    case 'hexagon':
      return regular(6)
    case 'octagon':
      return regular(8)
    default:
      return regular(6)
  }
}
