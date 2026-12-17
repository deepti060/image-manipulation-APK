import { useCanvasRef } from '@shopify/react-native-skia'
import { File, Paths } from 'expo-file-system'
import * as ImagePicker from 'expo-image-picker'
import * as MediaLibrary from 'expo-media-library'
import { useLocalSearchParams } from 'expo-router'
import * as Sharing from 'expo-sharing'
import {
  Crop,
  FlaskConical,
  Frame,
  Shapes,
  SlidersHorizontal,
  Type,
  type LucideIcon,
} from 'lucide-react-native'
import React, { useEffect, useState } from 'react'
import { Alert, Image, KeyboardAvoidingView, Platform, Pressable, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { CanvasStage } from '@/components/editor/CanvasStage'
import { EditorHeader } from '@/components/editor/EditorHeader'
import { AdjustmentsPanel } from '@/components/editor/panels/AdjustmentsPanel'
import { CropPanel } from '@/components/editor/panels/CropPanel'
import { FiltersPanel } from '@/components/editor/panels/FiltersPanel'
import { FramesPanel } from '@/components/editor/panels/FramesPanel'
import { ShapesPanel } from '@/components/editor/panels/ShapesPanel'
import { TextPanel } from '@/components/editor/panels/TextPanel'
import type { SAMPLE_IMAGE_LIST } from '@/lib/assets'
import { exportFullResComposition } from '@/lib/imageProcessing/exportSkia'
import { useEditorStore } from '@/store/editorStore'
import type { EditorTab, ExportFormat } from '@/types/editor'

const TABS: { id: EditorTab; label: string; Icon: LucideIcon }[] = [
  { id: 'crop', label: 'Crop', Icon: Crop },
  { id: 'adjust', label: 'Adjust', Icon: SlidersHorizontal },
  { id: 'filters', label: 'Filters', Icon: FlaskConical },
  { id: 'frames', label: 'Frames', Icon: Frame },
  { id: 'text', label: 'Text', Icon: Type },
  { id: 'shapes', label: 'Shapes', Icon: Shapes },
]

export function ImageEditor() {
  const params = useLocalSearchParams<{ tab?: string }>()
  const canvasRef = useCanvasRef()

  const image = useEditorStore((s) => s.image)
  const adjustments = useEditorStore((s) => s.adjustments)
  const filter = useEditorStore((s) => s.filter)
  const frame = useEditorStore((s) => s.frame)
  const shapes = useEditorStore((s) => s.shapes)
  const texts = useEditorStore((s) => s.texts)
  const textGraphics = useEditorStore((s) => s.textGraphics)
  const activeTab = useEditorStore((s) => s.activeTab)
  const mosaicStrokes = useEditorStore((s) => s.mosaicStrokes)
  const mosaicPattern = useEditorStore((s) => s.mosaicPattern)
  const mosaicIntensity = useEditorStore((s) => s.mosaicIntensity)
  const setActiveTab = useEditorStore((s) => s.setActiveTab)
  const loadImage = useEditorStore((s) => s.loadImage)

  const [exportFormat, setExportFormat] = useState<ExportFormat>('png')
  const [isExporting, setIsExporting] = useState(false)

  useEffect(() => {
    const t = params.tab as EditorTab | undefined
    if (
      t === 'crop' ||
      t === 'adjust' ||
      t === 'filters' ||
      t === 'frames' ||
      t === 'text' ||
      t === 'shapes'
    ) {
      setActiveTab(t)
    }
  }, [params.tab, setActiveTab])

  const handlePickGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 1,
    })
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0]
      loadImage(
        { src: asset.uri, width: asset.width || 1080, height: asset.height || 1080 },
        Boolean(image),
      )
    }
  }

  const handlePickCamera = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync()
    if (!perm.granted) {
      Alert.alert('Camera Permission', 'Please allow camera access to take a photo.')
      return
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 1 })
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0]
      loadImage(
        { src: asset.uri, width: asset.width || 1080, height: asset.height || 1080 },
        Boolean(image),
      )
    }
  }

  const handleSelectSample = (sample: (typeof SAMPLE_IMAGE_LIST)[number]) => {
    const resolved = Image.resolveAssetSource(sample.source)
    if (resolved?.uri) {
      loadImage(
        { src: resolved.uri, width: resolved.width || 1200, height: resolved.height || 900 },
        Boolean(image),
      )
    }
  }

  const handleDownload = async () => {
    if (!image || isExporting) return
    setIsExporting(true)
    try {
      const base64 =
        (await exportFullResComposition({
          image,
          adjustments,
          filter,
          frame,
          shapes,
          texts,
          textGraphics,
          mosaicStrokes,
          mosaicPattern,
          mosaicIntensity,
          format: exportFormat,
        })) ?? canvasRef.current?.makeImageSnapshot()?.encodeToBase64()

      if (!base64) {
        Alert.alert('Export Failed', 'Could not capture canvas snapshot.')
        return
      }
      const ext = exportFormat === 'jpeg' ? 'jpg' : exportFormat === 'webp' ? 'webp' : 'png'
      const file = new File(Paths.cache, `pixora-${Date.now()}.${ext}`)
      file.write(base64, { encoding: 'base64' })

      const perm = await MediaLibrary.requestPermissionsAsync()
      if (perm.granted) {
        await MediaLibrary.Asset.create(file.uri)
        Alert.alert('Saved!', 'Your edited photo has been saved to your gallery.')
      } else if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(file.uri)
      }
    } catch {
      Alert.alert('Export Error', 'Unable to save the edited photo.')
    } finally {
      setIsExporting(false)
    }
  }

  const renderPanel = () => {
    switch (activeTab) {
      case 'crop':
        return <CropPanel />
      case 'adjust':
        return <AdjustmentsPanel />
      case 'filters':
        return <FiltersPanel />
      case 'frames':
        return <FramesPanel />
      case 'text':
        return <TextPanel />
      case 'shapes':
        return <ShapesPanel />
    }
  }

  return (
    <View className="flex-1 bg-slate-100 dark:bg-[#0b0d12]">
      <EditorHeader
        exportFormat={exportFormat}
        isExporting={isExporting}
        onFormatChange={setExportFormat}
        onUploadClick={() => void handlePickGallery()}
        onDownload={() => void handleDownload()}
      />

      <CanvasStage
        canvasRef={canvasRef}
        onPickGallery={() => void handlePickGallery()}
        onPickCamera={() => void handlePickCamera()}
        onSelectSample={handleSelectSample}
      />

      {image ? (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <SafeAreaView
            edges={['bottom']}
            className="border-t border-slate-200 bg-white dark:border-slate-800 dark:bg-[#11151d]"
          >
            <View className="w-full max-w-3xl self-center px-3.5 pt-3">{renderPanel()}</View>

            <View className="mt-2 w-full max-w-3xl flex-row self-center border-t border-slate-100 px-1 pt-1.5 pb-1 dark:border-slate-800">
              {TABS.map(({ id, label, Icon }) => {
                const active = activeTab === id
                return (
                  <Pressable
                    key={id}
                    onPress={() => setActiveTab(id)}
                    className="flex-1 items-center gap-1 py-1.5"
                  >
                    <Icon size={18} color={active ? '#08a88d' : '#64748b'} />
                    <Text
                      className={`text-[10px] font-bold ${
                        active
                          ? 'text-brand-600 dark:text-brand-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {label}
                    </Text>
                  </Pressable>
                )
              })}
            </View>
          </SafeAreaView>
        </KeyboardAvoidingView>
      ) : null}
    </View>
  )
}
