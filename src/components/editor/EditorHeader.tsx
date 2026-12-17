import { useRouter } from 'expo-router'
import { ArrowLeft, Download, Eye, ImagePlus, Redo2, Undo2 } from 'lucide-react-native'
import { useColorScheme } from 'nativewind'
import React from 'react'
import { ActivityIndicator, Pressable, Text, useWindowDimensions, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { BrandLogo } from '@/components/BrandLogo'
import { ThemeToggle } from '@/components/ThemeToggle'
import { useEditorStore } from '@/store/editorStore'
import type { ExportFormat } from '@/types/editor'

type EditorHeaderProps = {
  exportFormat: ExportFormat
  isExporting: boolean
  onFormatChange: (fmt: ExportFormat) => void
  onUploadClick: () => void
  onDownload: () => void
}

export function EditorHeader({
  exportFormat,
  isExporting,
  onFormatChange,
  onUploadClick,
  onDownload,
}: EditorHeaderProps) {
  const router = useRouter()
  const { colorScheme } = useColorScheme()
  const isDark = colorScheme === 'dark'
  const { width } = useWindowDimensions()
  const compact = width < 390
  const btnSize = compact ? 'h-8 w-8' : 'h-9 w-9'
  const barH = compact ? 'h-8' : 'h-9'

  const image = useEditorStore((s) => s.image)
  const history = useEditorStore((s) => s.history)
  const future = useEditorStore((s) => s.future)
  const isComparing = useEditorStore((s) => s.isComparing)
  const setIsComparing = useEditorStore((s) => s.setIsComparing)
  const undo = useEditorStore((s) => s.undo)
  const redo = useEditorStore((s) => s.redo)

  const cycleFormat = () => {
    const order: ExportFormat[] = ['png', 'jpeg', 'webp']
    const next = order[(order.indexOf(exportFormat) + 1) % order.length]
    onFormatChange(next)
  }

  return (
    <SafeAreaView
      edges={['top']}
      className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-[#11151d]"
    >
      <View className="flex-row items-center justify-between px-2.5 py-2">
        <View className="flex-row items-center gap-1">
          <Pressable
            onPress={() => router.back()}
            className={`${btnSize} items-center justify-center rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800`}
          >
            <ArrowLeft size={16} color={isDark ? '#e2e8f0' : '#0f172a'} />
          </Pressable>

          <Pressable
            onPress={() => router.push('/')}
            className="flex-row items-center gap-1 px-1 active:opacity-80"
          >
            <BrandLogo size="sm" />
            {width >= 420 ? (
              <Text className="text-xs font-extrabold tracking-tight text-ink dark:text-white">
                PIXORA
              </Text>
            ) : null}
          </Pressable>

          <Pressable
            onPress={undo}
            disabled={history.length === 0}
            className={`${btnSize} items-center justify-center rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 ${
              history.length === 0 ? 'opacity-40' : ''
            }`}
          >
            <Undo2 size={15} color={isDark ? '#e2e8f0' : '#0f172a'} />
          </Pressable>

          <Pressable
            onPress={redo}
            disabled={future.length === 0}
            className={`${btnSize} items-center justify-center rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800 ${
              future.length === 0 ? 'opacity-40' : ''
            }`}
          >
            <Redo2 size={15} color={isDark ? '#e2e8f0' : '#0f172a'} />
          </Pressable>

          {image ? (
            <Pressable
              onPressIn={() => setIsComparing(true)}
              onPressOut={() => setIsComparing(false)}
              className={`${btnSize} items-center justify-center rounded-xl border ${
                isComparing
                  ? 'border-brand-600 bg-brand-600'
                  : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800'
              }`}
            >
              <Eye size={15} color={isComparing ? '#ffffff' : isDark ? '#e2e8f0' : '#0f172a'} />
            </Pressable>
          ) : null}
        </View>

        <View className="flex-row items-center gap-1">
          <ThemeToggle />

          <Pressable
            onPress={onUploadClick}
            className={`${btnSize} items-center justify-center rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800`}
          >
            <ImagePlus size={15} color="#08a88d" />
          </Pressable>

          <Pressable
            onPress={cycleFormat}
            className={`${barH} items-center justify-center rounded-xl border border-slate-200 bg-slate-50 px-2 dark:border-slate-700 dark:bg-slate-800`}
          >
            <Text className="text-[11px] font-bold uppercase text-slate-700 dark:text-slate-200">
              {exportFormat}
            </Text>
          </Pressable>

          <Pressable
            onPress={onDownload}
            disabled={!image || isExporting}
            className={`${barH} flex-row items-center gap-1 rounded-xl bg-brand-600 px-2.5 ${
              !image ? 'opacity-40' : 'active:opacity-85'
            }`}
          >
            {isExporting ? (
              <ActivityIndicator size="small" color="#ffffff" />
            ) : (
              <Download size={14} color="#ffffff" />
            )}
            <Text className="text-xs font-bold text-white">Save</Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  )
}
