import React from 'react'
import { Image, type ImageSourcePropType } from 'react-native'

const LOGO_SOURCE = require('../../assets/images/splash-icon.png') as ImageSourcePropType

type BrandLogoProps = {
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

const SIZES = {
  sm: 28,
  md: 36,
  lg: 44,
  xl: 96,
}

export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  const px = SIZES[size]
  return (
    <Image
      source={LOGO_SOURCE}
      accessibilityLabel="PIXORA Logo"
      style={{ width: px, height: px }}
      resizeMode="contain"
    />
  )
}
