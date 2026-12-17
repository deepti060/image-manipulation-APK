import * as ImagePicker from 'expo-image-picker'
import { useRouter } from 'expo-router'
import { Camera, ImagePlus, Sparkles, X } from 'lucide-react-native'
import React, { useState } from 'react'
import { Image, Modal, Pressable, ScrollView, Text, View } from 'react-native'
import type { AiToolItem } from '@/lib/aiToolsCatalog'
import { SAMPLE_IMAGE_LIST } from '@/lib/assets'
import { useEditorStore } from '@/store/editorStore'

type ToolActionModalProps = {
  tool: AiToolItem | null
  onClose: () => void
}

export function ToolActionModal({ tool, onClose }: ToolActionModalProps) {
  const router = useRouter()
  const loadImage = useEditorStore((s) => s.loadImage)
  const setActiveTab = useEditorStore((s) => s.setActiveTab)
  const setFilter = useEditorStore((s) => s.setFilter)
  const [busy, setBusy] = useState(false)

  if (!tool) return null

  const launchEditor = (uri: string, width: number, height: number) => {
    loadImage({ src: uri, width, height }, false)
    setActiveTab(tool.editorTab)
    if (tool.presetHint) {
      setFilter({ preset: tool.presetHint, intensity: 100 })
    }
    onClose()
    router.push(`/editor?tab=${tool.editorTab}`)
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
      const result = await ImagePicker.launchCameraAsync({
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

  const pickSample = (sample: (typeof SAMPLE_IMAGE_LIST)[number]) => {
    const resolved = Image.resolveAssetSource(sample.source)
    if (resolved?.uri) {
      launchEditor(resolved.uri, resolved.width || 1200, resolved.height || 900)
    }
  }

  return (
    <Modal visible={Boolean(tool)} transparent animationType="slide" onRequestClose={onClose}>
      <View className="flex-1 justify-end bg-black/50">
        <View className="rounded-t-3xl bg-white p-5 pb-8 dark:bg-[#131822]">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <View className="h-9 w-9 items-center justify-center rounded-xl bg-brand-100 dark:bg-brand-500/20">
                <Sparkles size={18} color="#08a88d" />
              </View>
              <View>
                <Text className="text-base font-bold text-ink dark:text-white">{tool.title}</Text>
                <Text className="text-xs text-slate-500 dark:text-slate-400">
                  {tool.description}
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

          <View className="mt-5 flex-row gap-3">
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
                  onPress={() => pickSample(sample)}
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
      </View>
    </Modal>
  )
}
