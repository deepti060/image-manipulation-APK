import * as ImagePicker from 'expo-image-picker'
import { useRouter } from 'expo-router'
import { ArrowRight, Camera, ImagePlus, Play, Sparkles, X } from 'lucide-react-native'
import React, { useState } from 'react'
import { Image, Modal, Pressable, ScrollView, Text, View } from 'react-native'
import type { AiToolItem } from '@/lib/aiToolsCatalog'
import { SAMPLE_IMAGE_LIST, TOOL_THUMBNAILS } from '@/lib/assets'
import { useEditorStore } from '@/store/editorStore'

type ToolActionModalProps = {
  tool: AiToolItem | null
  demoOpen?: boolean
  onClose: () => void
}

const DEMO_STEPS = [
  {
    step: '1',
    title: 'Upload Photo',
    desc: 'Pick from Gallery, Camera, or sample PNG, JPG & WEBP images.',
  },
  {
    step: '2',
    title: 'Apply Tools',
    desc: 'Use Crop, Structure, Vignette, Film Grain, Mosaic & 100+ Effects.',
  },
  {
    step: '3',
    title: 'Export HD',
    desc: 'Save instantly in PNG, JPG, or WEBP at full resolution.',
  },
]

export function ToolActionModal({ tool, demoOpen = false, onClose }: ToolActionModalProps) {
  const router = useRouter()
  const loadImage = useEditorStore((s) => s.loadImage)
  const setActiveTab = useEditorStore((s) => s.setActiveTab)
  const setFilter = useEditorStore((s) => s.setFilter)
  const [busy, setBusy] = useState(false)

  if (!tool && !demoOpen) return null

  const launchEditor = (uri: string, width: number, height: number, applyToolHint = true) => {
    loadImage({ src: uri, width, height }, false)
    if (applyToolHint && tool) {
      setActiveTab(tool.editorTab)
      if (tool.presetHint) {
        setFilter({ preset: tool.presetHint, intensity: 100 })
      }
      onClose()
      router.push(`/editor?tab=${tool.editorTab}`)
      return
    }
    onClose()
    router.push('/editor')
  }

  const pickFromGallery = async () => {
    if (busy) return
    setBusy(true)
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 1,
      })
      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0]
        launchEditor(asset.uri, asset.width || 1080, asset.height || 1080)
      }
    } finally {
      setBusy(false)
    }
  }

  const pickFromCamera = async () => {
    if (busy) return
    setBusy(true)
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync()
      if (!perm.granted) return
      const result = await ImagePicker.launchCameraAsync({ quality: 1 })
      if (!result.canceled && result.assets[0]) {
        const asset = result.assets[0]
        launchEditor(asset.uri, asset.width || 1080, asset.height || 1080)
      }
    } finally {
      setBusy(false)
    }
  }

  const pickSample = (sample: (typeof SAMPLE_IMAGE_LIST)[number], applyHint = true) => {
    const resolved = Image.resolveAssetSource(sample.source)
    if (resolved?.uri) {
      launchEditor(resolved.uri, resolved.width || 1200, resolved.height || 900, applyHint)
    }
  }

  return (
    <Modal visible={Boolean(tool || demoOpen)} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-slate-950/60">
        <View className="max-h-[90%] rounded-t-3xl border-t border-brand-100 bg-white p-5 pb-8 dark:border-slate-800 dark:bg-[#141821]">
          <View className="flex-row items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
            <View className="flex-1 flex-row items-center gap-2.5 pr-3">
              <View className="h-9 w-9 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-500/15">
                {demoOpen ? <Play size={17} color="#029a80" /> : <Sparkles size={17} color="#029a80" />}
              </View>
              <View className="flex-1">
                <Text numberOfLines={1} className="text-base font-bold text-ink dark:text-white">
                  {demoOpen ? 'Quick 3-Step Editor Walkthrough' : tool?.title}
                </Text>
                <Text numberOfLines={1} className="text-xs text-slate-500 dark:text-slate-400">
                  {demoOpen
                    ? 'See how easy it is to edit photos right on your phone.'
                    : tool?.description}
                </Text>
              </View>
            </View>
            <Pressable
              onPress={onClose}
              className="h-8 w-8 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800"
            >
              <X size={16} color="#64748b" />
            </Pressable>
          </View>

          {demoOpen ? (
            <View className="mt-4 gap-3">
              {DEMO_STEPS.map((s) => (
                <View
                  key={s.step}
                  className="flex-row items-start gap-3 rounded-2xl border border-brand-100 bg-brand-50/50 p-3.5 dark:border-slate-800 dark:bg-slate-900/70"
                >
                  <View className="h-6 w-6 items-center justify-center rounded-full bg-brand-600">
                    <Text className="text-xs font-bold text-white">{s.step}</Text>
                  </View>
                  <View className="flex-1">
                    <Text className="text-xs font-bold text-ink dark:text-white">{s.title}</Text>
                    <Text className="mt-0.5 text-[11px] leading-4 text-slate-600 dark:text-slate-400">
                      {s.desc}
                    </Text>
                  </View>
                </View>
              ))}

              <View className="mt-2 flex-row gap-2.5">
                <Pressable
                  onPress={() => pickSample(SAMPLE_IMAGE_LIST[0], false)}
                  className="flex-1 flex-row items-center justify-center gap-1.5 rounded-xl bg-brand-600 py-3 active:opacity-85"
                >
                  <Text className="text-xs font-bold text-white">Try Sample Photo</Text>
                  <ArrowRight size={14} color="#ffffff" />
                </Pressable>
                <Pressable
                  onPress={() => {
                    onClose()
                    router.push('/editor')
                  }}
                  className="flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white py-3 dark:border-slate-700 dark:bg-slate-800"
                >
                  <Text className="text-xs font-bold text-slate-700 dark:text-slate-200">
                    Open Blank Editor
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : tool ? (
            <View className="mt-4">
              <View className="flex-row items-center gap-3 rounded-2xl border border-slate-100 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-slate-900/60">
                <Image
                  source={TOOL_THUMBNAILS[tool.previewKind]}
                  className="h-14 w-20 rounded-xl bg-slate-200 dark:bg-slate-800"
                  resizeMode="cover"
                />
                <View className="flex-1">
                  <View className="flex-row flex-wrap items-center gap-1.5">
                    <View className="rounded-full bg-brand-100 px-2 py-0.5 dark:bg-brand-500/20">
                      <Text className="text-[10px] font-bold text-brand-700 dark:text-brand-300">
                        {tool.categoryLabel}
                      </Text>
                    </View>
                    {!tool.presetHint ? (
                      <View className="rounded-full bg-amber-100 px-2 py-0.5 dark:bg-amber-500/20">
                        <Text className="text-[10px] font-bold text-amber-800 dark:text-amber-300">
                          Studio Ready
                        </Text>
                      </View>
                    ) : null}
                  </View>
                  <Text className="mt-1 text-xs font-bold text-ink dark:text-white">
                    {tool.title}
                  </Text>
                </View>
              </View>

              <View className="mt-4 flex-row gap-3">
                <Pressable
                  onPress={() => void pickFromGallery()}
                  disabled={busy}
                  className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl bg-brand-600 py-3.5 active:opacity-85"
                >
                  <ImagePlus size={18} color="#ffffff" />
                  <Text className="text-sm font-bold text-white">Choose Photo</Text>
                </Pressable>

                <Pressable
                  onPress={() => void pickFromCamera()}
                  disabled={busy}
                  className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 py-3.5 active:opacity-85 dark:border-slate-700 dark:bg-slate-800"
                >
                  <Camera size={18} color="#08a88d" />
                  <Text className="text-sm font-bold text-ink dark:text-white">Camera</Text>
                </Pressable>
              </View>

              <Text className="mt-5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Or Try a Sample Photo
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-2.5">
                <View className="flex-row gap-2.5">
                  {SAMPLE_IMAGE_LIST.map((sample) => (
                    <Pressable
                      key={sample.id}
                      onPress={() => pickSample(sample, true)}
                      className="items-center active:opacity-80"
                    >
                      <Image
                        source={sample.source}
                        className="h-16 w-16 rounded-xl bg-slate-100 dark:bg-slate-800"
                        resizeMode="cover"
                      />
                      <Text className="mt-1 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                        {sample.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </ScrollView>
            </View>
          ) : null}
        </View>
      </View>
    </Modal>
  )
}
