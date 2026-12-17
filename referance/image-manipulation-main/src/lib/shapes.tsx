import {
  Circle,
  Ellipse,
  Path,
  Point,
  Polygon,
  Rect,
  type FabricObject,
  type FabricObjectProps,
} from 'fabric'
import type { ShapeObject, ShapeType, StrokeStyle } from '@/types/editor'

export const shapeOptions: Array<{ id: ShapeType; label: string }> = [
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

export function getPathString(
  type: ShapeType,
  width: number,
  height: number,
  x = 0,
  y = 0,
): string | null {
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
  return null
}

export function shapePoints(
  type: ShapeType,
  width: number,
  height: number,
  offsetX = 0,
  offsetY = 0,
): Point[] {
  const p = (px: number, py: number) => new Point(offsetX + px, offsetY + py)
  const regular = (sides: number, inner = 1) =>
    Array.from({ length: sides }, (_, index) => {
      const angle = -Math.PI / 2 + (index * Math.PI * 2) / sides
      return p(
        width / 2 + ((Math.cos(angle) * width) / 2) * inner,
        height / 2 + ((Math.sin(angle) * height) / 2) * inner,
      )
    })

  if (type === 'diamond') {
    return [p(width / 2, 0), p(width, height / 2), p(width / 2, height), p(0, height / 2)]
  }
  if (type === 'triangle') return [p(width / 2, 0), p(width, height), p(0, height)]
  if (type === 'house') {
    return [p(width / 2, 0), p(width, height * 0.4), p(width, height), p(0, height), p(0, height * 0.4)]
  }
  if (type === 'parallelogram') {
    return [p(width * 0.2, 0), p(width, 0), p(width * 0.8, height), p(0, height)]
  }
  if (type === 'trapezoid') {
    return [p(width * 0.2, 0), p(width * 0.8, 0), p(width, height), p(0, height)]
  }
  if (type === 'plus') {
    return [
      p(width * 0.35, 0),
      p(width * 0.65, 0),
      p(width * 0.65, height * 0.35),
      p(width, height * 0.35),
      p(width, height * 0.65),
      p(width * 0.65, height * 0.65),
      p(width * 0.65, height),
      p(width * 0.35, height),
      p(width * 0.35, height * 0.65),
      p(0, height * 0.65),
      p(0, height * 0.35),
      p(width * 0.35, height * 0.35),
    ]
  }
  if (type === 'cross') {
    return [
      p(width * 0.2, 0),
      p(width * 0.5, height * 0.3),
      p(width * 0.8, 0),
      p(width, height * 0.2),
      p(width * 0.7, height * 0.5),
      p(width, height * 0.8),
      p(width * 0.8, height),
      p(width * 0.5, height * 0.7),
      p(width * 0.2, height),
      p(0, height * 0.8),
      p(width * 0.3, height * 0.5),
      p(0, height * 0.2),
    ]
  }
  if (type === 'line') return [p(0, height / 2), p(width, height / 2 + 2)]
  if (type === 'right-arrow' || type === 'arrow') {
    return [
      p(0, height * 0.3),
      p(width * 0.6, height * 0.3),
      p(width * 0.6, 0),
      p(width, height / 2),
      p(width * 0.6, height),
      p(width * 0.6, height * 0.7),
      p(0, height * 0.7),
    ]
  }
  if (type === 'left-arrow') {
    return [
      p(width, height * 0.3),
      p(width * 0.4, height * 0.3),
      p(width * 0.4, 0),
      p(0, height / 2),
      p(width * 0.4, height),
      p(width * 0.4, height * 0.7),
      p(width, height * 0.7),
    ]
  }
  if (type === 'up-arrow') {
    return [
      p(width * 0.3, height),
      p(width * 0.3, height * 0.4),
      p(0, height * 0.4),
      p(width / 2, 0),
      p(width, height * 0.4),
      p(width * 0.7, height * 0.4),
      p(width * 0.7, height),
    ]
  }
  if (type === 'down-arrow') {
    return [
      p(width * 0.3, 0),
      p(width * 0.3, height * 0.6),
      p(0, height * 0.6),
      p(width / 2, height),
      p(width, height * 0.6),
      p(width * 0.7, height * 0.6),
      p(width * 0.7, 0),
    ]
  }
  if (type === 'chevron') {
    return [
      p(0, 0),
      p(width * 0.6, 0),
      p(width, height / 2),
      p(width * 0.6, height),
      p(0, height),
      p(width * 0.4, height / 2),
    ]
  }
  if (type === 'bookmark') {
    return [p(0, 0), p(width, 0), p(width, height), p(width / 2, height * 0.75), p(0, height)]
  }
  if (type === 'tag') {
    return [p(0, 0), p(width * 0.7, 0), p(width, height * 0.3), p(width, height), p(0, height)]
  }
  if (type === 'shield') {
    return [p(0, 0), p(width, 0), p(width, height * 0.6), p(width / 2, height), p(0, height * 0.6)]
  }
  if (type === 'lightning') {
    return [
      p(width * 0.55, 0),
      p(width * 0.1, height * 0.55),
      p(width * 0.5, height * 0.55),
      p(width * 0.4, height),
      p(width * 0.9, height * 0.45),
      p(width * 0.5, height * 0.45),
    ]
  }
  if (type === 'star') {
    const pts: Point[] = []
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? width / 2 : width / 2.5
      const angle = -Math.PI / 2 + (i * Math.PI) / 5
      pts.push(p(width / 2 + Math.cos(angle) * r, height / 2 + Math.sin(angle) * r))
    }
    return pts
  }
  if (type === 'burst') {
    const pts: Point[] = []
    const spikes = 12
    for (let i = 0; i < spikes * 2; i++) {
      const r = i % 2 === 0 ? width / 2 : width / 2.6
      const angle = -Math.PI / 2 + (i * Math.PI) / spikes
      pts.push(p(width / 2 + Math.cos(angle) * r, height / 2 + Math.sin(angle) * r))
    }
    return pts
  }
  const sides: Record<string, number> = { pentagon: 5, hexagon: 6, octagon: 8 }
  return regular(sides[type] ?? 6)
}

export function createFabricShape(
  shape: ShapeObject,
  scale = 1,
  offsetX = 0,
  offsetY = 0,
  interactive = true,
): FabricObject {
  const width = Math.max(10, shape.width * scale)
  const height = Math.max(10, shape.height * scale)
  const strokeWidth = shape.type === 'line' ? Math.max(2, shape.strokeWidth * scale) : shape.strokeWidth * scale
  const strokeDashArray = getStrokeDashArray(shape.strokeStyle, strokeWidth)

  const common: Partial<FabricObjectProps> & {
    data: { kind: 'shape'; id: string }
  } = {
    left: offsetX + shape.x * scale,
    top: offsetY + shape.y * scale,
    angle: shape.rotation,
    fill: shape.fill,
    stroke: shape.stroke,
    strokeWidth,
    strokeDashArray,
    strokeLineCap: 'round',
    strokeLineJoin: 'round',
    originX: 'left',
    originY: 'top',
    selectable: interactive,
    evented: interactive,
    objectCaching: false,
    cornerStyle: 'circle',
    cornerSize: 9,
    cornerColor: '#ffffff',
    cornerStrokeColor: '#0d9488',
    borderColor: '#0d9488',
    borderScaleFactor: 1.5,
    transparentCorners: false,
    padding: 4,
    data: { kind: 'shape', id: shape.id },
  }

  if (shape.type === 'rectangle' || shape.type === 'rounded-rectangle') {
    return new Rect({
      ...common,
      width,
      height,
      rx: shape.type === 'rounded-rectangle' ? 10 * scale : 0,
      ry: shape.type === 'rounded-rectangle' ? 10 * scale : 0,
    })
  }
  if (shape.type === 'circle') {
    return new Circle({ ...common, radius: width / 2 })
  }
  if (shape.type === 'ellipse') {
    return new Ellipse({ ...common, rx: width / 2, ry: height / 2 })
  }

  const pathStr = getPathString(shape.type, width, height, 0, 0)
  if (pathStr) {
    return new Path(pathStr, shape.type === 'ring' ? { ...common, fillRule: 'evenodd' } : common)
  }

  return new Polygon(shapePoints(shape.type, width, height), common)
}

export function ShapeIcon({
  type,
  className = 'w-5 h-5',
}: {
  type: ShapeType
  className?: string
}) {
  if (type === 'rectangle') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="1" />
      </svg>
    )
  }
  if (type === 'rounded-rectangle') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="5" />
      </svg>
    )
  }
  if (type === 'circle') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
      </svg>
    )
  }
  if (type === 'ellipse') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="12" cy="12" rx="9" ry="6" />
      </svg>
    )
  }
  if (type === 'line') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="3" y1="12" x2="21" y2="12" />
      </svg>
    )
  }

  const pathStr = getPathString(type, 18, 18, 3, 3)
  if (pathStr) {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d={pathStr} fillRule={type === 'ring' ? 'evenodd' : undefined} />
      </svg>
    )
  }

  const points = shapePoints(type, 18, 18, 3, 3)
  const pointsString = points.map((pt) => `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ')

  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points={pointsString} />
    </svg>
  )
}
