import { IconBase, type IconProps, type IconWeight } from '@phosphor-icons/react'
import { createLucideIcon } from 'lucide-react'
import { createElement, forwardRef, Fragment } from 'react'

const LuGearbox = createLucideIcon('gearbox', [
  ['circle', { cx: '4', cy: '5', r: '1', key: 'first' }],
  ['circle', { cx: '12', cy: '5', r: '1', key: 'third' }],
  ['circle', { cx: '20', cy: '5', r: '1', key: 'fifth' }],
  ['circle', { cx: '4', cy: '19', r: '1', key: 'second' }],
  ['circle', { cx: '12', cy: '19', r: '1', key: 'fourth' }],
  ['path', { d: 'M4 6v12', key: 'left' }],
  ['path', { d: 'M12 6v12', key: 'middle' }],
  ['path', { d: 'M20 6v4a2 2 0 0 1-2 2H4', key: 'gate' }],
])

// Phosphor's grid is 256 units, and a weight is the width of its line there.
const lines: Record<IconWeight, number> = { thin: 8, light: 12, regular: 16, bold: 24, fill: 24, duotone: 16 }
const gears = [
  [44, 56],
  [128, 56],
  [212, 56],
  [44, 200],
  [128, 200],
] as const

const weights = new Map(
  (Object.keys(lines) as IconWeight[]).map((weight) => [
    weight,
    createElement(
      Fragment,
      null,
      createElement('path', {
        d: 'M44 56v144M128 56v144M212 56v56a16 16 0 0 1-16 16H44',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: lines[weight],
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
      }),
      ...gears.map(([cx, cy]) => createElement('circle', { key: `${cx}-${cy}`, cx, cy, r: 12 + lines[weight] / 2 })),
    ),
  ]),
)

const PhGearbox = forwardRef<SVGSVGElement, IconProps>((props, ref) => createElement(IconBase, { ref, ...props, weights }))
PhGearbox.displayName = 'GearboxIcon'

export { LuGearbox, PhGearbox }
