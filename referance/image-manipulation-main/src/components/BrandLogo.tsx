'use client'

import { useId } from 'react'

type BrandLogoProps = {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const SIZE_CLASSES = {
  sm: 'h-7 w-7',
  md: 'h-9 w-9',
  lg: 'h-11 w-11',
}

export function BrandLogo({ size = 'md', className = '' }: BrandLogoProps) {
  const uid = useId()
  const sparkleId = `${uid}-sparkle`
  const backLobeId = `${uid}-back-lobe`
  const mainPId = `${uid}-main-p`
  const darkFoldId = `${uid}-dark-fold`
  const topGlowId = `${uid}-top-glow`
  const tailEdgeId = `${uid}-tail-edge`
  const cutoutMaskId = `${uid}-cutout`

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center ${SIZE_CLASSES[size]} ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 100 100" fill="none" className="h-full w-full drop-shadow-xs">
        <defs>
          <linearGradient id={sparkleId} x1="4" y1="2" x2="26" y2="29" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38f9d7" />
            <stop offset="100%" stopColor="#05b2a6" />
          </linearGradient>

          <linearGradient id={backLobeId} x1="16" y1="95" x2="56" y2="64" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#09cbb6" />
            <stop offset="55%" stopColor="#048f93" />
            <stop offset="100%" stopColor="#024c5c" />
          </linearGradient>

          <linearGradient id={mainPId} x1="12" y1="96" x2="88" y2="18" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2ef7d4" />
            <stop offset="28%" stopColor="#08dfc0" />
            <stop offset="65%" stopColor="#04c2b0" />
            <stop offset="88%" stopColor="#0ae3c3" />
            <stop offset="100%" stopColor="#4efce0" />
          </linearGradient>

          <linearGradient id={darkFoldId} x1="12" y1="92" x2="76" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#033f52" />
            <stop offset="28%" stopColor="#02213a" />
            <stop offset="65%" stopColor="#024c60" />
            <stop offset="100%" stopColor="#068e92" />
          </linearGradient>

          <radialGradient id={topGlowId} cx="78" cy="24" r="32" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#85ffea" stopOpacity="0.9" />
            <stop offset="55%" stopColor="#19ebd0" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#05c7b4" stopOpacity="0" />
          </radialGradient>

          <linearGradient id={tailEdgeId} x1="11" y1="96" x2="28" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#a8ffef" />
            <stop offset="50%" stopColor="#38f9d7" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#06d0b9" stopOpacity="0" />
          </linearGradient>

          <mask id={cutoutMaskId}>
            <rect width="100" height="100" fill="white" />
            <circle cx="60.5" cy="33.5" r="4.3" fill="black" />
            <path
              d="M26 52.5 C32 45.5 39.5 38.5 44.5 35.8 C46.2 34.8 47.8 35.3 49.4 37.2 L55.8 44.6 L59.4 42.1 C60.7 41.2 62.0 41.4 63.3 42.6 L72.5 51.4 C73.2 52.1 72.7 52.8 71.2 52.5 C61.5 50.6 53.5 48.2 46 48.2 C38.5 48.2 32.5 50.0 27.5 53.0 C26.3 53.6 25.4 53.2 26 52.5 Z"
              fill="black"
            />
          </mask>
        </defs>

        {/* Top-left 4-point sparkles */}
        <path
          d="M18.2 2.2 Q19.2 9.8 26.8 10.8 Q19.2 11.8 18.2 19.4 Q17.2 11.8 9.6 10.8 Q17.2 9.8 18.2 2.2 Z"
          fill={`url(#${sparkleId})`}
        />
        <path
          d="M8.6 19.2 Q9.3 23.9 14.0 24.6 Q9.3 25.3 8.6 30.0 Q7.9 25.3 3.2 24.6 Q7.9 23.9 8.6 19.2 Z"
          fill={`url(#${sparkleId})`}
        />

        {/* Sculpted P mark with mountain & sun negative-space cutout */}
        <g mask={`url(#${cutoutMaskId})`}>
          <path
            d="M11.8 96.5 C25 97 44 91 53.5 78.5 C57.5 73 58 67 56.5 64 L23 67 L11.8 96.5 Z"
            fill={`url(#${backLobeId})`}
          />
          <path
            d="M36 16 L57 16 C79 16 92 25 92 40 C92 55 79.5 65 60 66 C46 66.8 35.5 70 26 78.5 C19.5 84.5 15.2 91.5 12.4 96.0 C11.5 97.4 10.4 97.0 10.6 95.5 C11.2 76 11.8 57 14 42 C16.5 26 23 16 36 16 Z"
            fill={`url(#${mainPId})`}
          />
          <path
            d="M11.1 95.8 C12.2 75 15.8 52 22.8 37 C30.5 21 46 19.2 63 20.8 C75 22 81.5 30 80.5 42.5 C79.5 50.5 72.5 55.5 61 56 C46 56.5 36 59.5 28 66 C21 72 15 84 11.1 95.8 Z"
            fill={`url(#${darkFoldId})`}
          />
          <path
            d="M79.8 34 C81.5 43.5 77 52.8 60 51.8 C43 50.5 31 51.5 23 60.5 C16 69 12.2 81.5 10.6 95.5 C10.4 97.0 11.5 97.4 12.4 96.0 C15.2 91.5 19.5 84.5 26 78.5 C35.5 70 46 66.8 60 66 C79.5 65 92 55 92 40 C92 34.5 90.2 29.8 87.2 26.2 C83.5 28 80.8 30.8 79.8 34 Z"
            fill={`url(#${mainPId})`}
          />
          <path
            d="M36 16 L57 16 C79 16 92 25 92 40 C92 41 91.9 42 91.8 43 C89 30 76 20.5 51 20.5 C36 20.5 24 24 17 32 C20 21 26 16 36 16 Z"
            fill={`url(#${topGlowId})`}
          />
          <path
            d="M10.6 95.5 C12.2 82 15.8 70.5 22.5 61.2 C17.5 71 14 82.5 12.1 95.8 C11.6 96.8 10.5 96.6 10.6 95.5 Z"
            fill={`url(#${tailEdgeId})`}
          />
        </g>
      </svg>
    </span>
  )
}
