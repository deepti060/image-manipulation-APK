import React from 'react'
import { View } from 'react-native'
import Svg, { Defs, LinearGradient, Rect, Path, Circle, Stop } from 'react-native-svg'

type BrandLogoProps = {
  size?: 'sm' | 'md' | 'lg'
}

const SIZES = {
  sm: 28,
  md: 36,
  lg: 44,
}

export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  const px = SIZES[size]
  return (
    <View style={{ width: px, height: px }}>
      <Svg width={px} height={px} viewBox="0 0 40 40" fill="none">
        <Defs>
          <LinearGradient id="pixoraGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <Stop offset="0%" stopColor="#08a88d" />
            <Stop offset="100%" stopColor="#05595b" />
          </LinearGradient>
        </Defs>
        <Rect width="40" height="40" rx="11" fill="url(#pixoraGrad)" />
        <Path
          d="M12 15C12 13.3431 13.3431 12 15 12H25C26.6569 12 28 13.3431 28 15V25C28 26.6569 26.6569 28 25 28H15C13.3431 28 12 26.6569 12 25V15Z"
          stroke="#ffffff"
          strokeWidth="2.2"
        />
        <Circle cx="20" cy="20" r="4.2" stroke="#ffffff" strokeWidth="2.2" />
        <Circle cx="25.5" cy="14.5" r="1.2" fill="#a9e8da" />
      </Svg>
    </View>
  )
}
