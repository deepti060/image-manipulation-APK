import type { ImageSourcePropType } from 'react-native'
import type { AiToolItem } from '@/lib/aiToolsCatalog'

export const SAMPLE_IMAGES = {
  landscape: require('../../assets/pixora/images/sample-landscape.jpg') as ImageSourcePropType,
  flower: require('../../assets/pixora/images/sample-flower.jpg') as ImageSourcePropType,
  cat: require('../../assets/pixora/images/sample-cat.jpg') as ImageSourcePropType,
  portraitWoman: require('../../assets/pixora/images/portrait-woman.jpg') as ImageSourcePropType,
  portraitMan: require('../../assets/pixora/images/portrait-man.jpg') as ImageSourcePropType,
  heroModel: require('../../assets/pixora/images/hero-model.jpg') as ImageSourcePropType,
}

export const SAMPLE_IMAGE_LIST: {
  id: string
  label: string
  source: ImageSourcePropType
}[] = [
  { id: 'landscape', label: 'Landscape', source: SAMPLE_IMAGES.landscape },
  { id: 'flower', label: 'Flower', source: SAMPLE_IMAGES.flower },
  { id: 'cat', label: 'Cat', source: SAMPLE_IMAGES.cat },
  { id: 'portrait-woman', label: 'Portrait', source: SAMPLE_IMAGES.portraitWoman },
]

export const HOME_ASSETS = {
  heroBg: require('../../assets/pixora/home-page/hero-bg.jpg') as ImageSourcePropType,
  heroImg: require('../../assets/pixora/home-page/hero-img.png') as ImageSourcePropType,
  heroImg1: require('../../assets/pixora/home-page/hero-img1.png') as ImageSourcePropType,
  heroImg2: require('../../assets/pixora/home-page/hero-img2.png') as ImageSourcePropType,
  heroImg3: require('../../assets/pixora/home-page/hero-img3.png') as ImageSourcePropType,
  heroImg4: require('../../assets/pixora/home-page/hero-img4.png') as ImageSourcePropType,
  footerBg: require('../../assets/pixora/home-page/footer-bg.png') as ImageSourcePropType,
}

export const DASHBOARD_ASSETS = {
  bg: require('../../assets/pixora/dashboard/dashboard-bg.png') as ImageSourcePropType,
  heroImg: require('../../assets/pixora/dashboard/dashboard-img.png') as ImageSourcePropType,
  footerBg: require('../../assets/pixora/dashboard/ds-footer-bg.png') as ImageSourcePropType,
}

export const TOOL_THUMBNAILS: Record<AiToolItem['previewKind'], ImageSourcePropType> = {
  'multi-face-swap': require('../../assets/pixora/tools/faceswap.png') as ImageSourcePropType,
  'single-face-swap': require('../../assets/pixora/tools/faceswap.png') as ImageSourcePropType,
  'gif-face-swap': require('../../assets/pixora/tools/faceswap.png') as ImageSourcePropType,
  'pencil-sketch': require('../../assets/pixora/tools/sketch.png') as ImageSourcePropType,
  cartoon: require('../../assets/pixora/tools/cartoon.jpg') as ImageSourcePropType,
  'bg-blur': require('../../assets/pixora/tools/bg-blur.jpg') as ImageSourcePropType,
  'face-blur': require('../../assets/pixora/tools/face-blur.jpg') as ImageSourcePropType,
  'face-unblur': require('../../assets/pixora/tools/face-unblur.png') as ImageSourcePropType,
  'remove-bg': require('../../assets/pixora/tools/remove-bg.png') as ImageSourcePropType,
  'change-bg': require('../../assets/pixora/tools/change-bg.png') as ImageSourcePropType,
  'bw-to-color': require('../../assets/pixora/tools/back-white.jpg') as ImageSourcePropType,
  'text-remover': require('../../assets/pixora/tools/text-remover.jpg') as ImageSourcePropType,
}
