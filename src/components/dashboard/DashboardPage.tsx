import * as ImagePicker from 'expo-image-picker'
import { useRouter } from 'expo-router'
import {
  ArrowRight,
  Cloud,
  Crop as CropIcon,
  Frame,
  Infinity as InfinityIcon,
  Maximize2,
  PenLine,
  ScanFace,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Upload,
  WandSparkles,
  Zap,
  type LucideIcon,
} from 'lucide-react-native'
import React, { useState } from 'react'
import { Image, ImageBackground, Pressable, ScrollView, Text, View } from 'react-native'
import { AiToolPreview } from '@/components/landing/AiToolPreview'
import { ToolActionModal } from '@/components/landing/ToolActionModal'
import { SiteHeader } from '@/components/site/SiteHeader'
import { AI_TOOLS, type AiToolItem } from '@/lib/aiToolsCatalog'
import { DASHBOARD_ASSETS } from '@/lib/assets'
import { useAuthStore } from '@/store/authStore'
import { useEditorStore } from '@/store/editorStore'
import type { EditorTab } from '@/types/editor'

const toolById = (id: string) => AI_TOOLS.find((tool) => tool.id === id)
const pickTools = (ids: string[]): AiToolItem[] =>
  ids.map(toolById).filter((tool): tool is AiToolItem => Boolean(tool))

const FACE_TOOLS = pickTools([
  'multi-face-swap',
  'single-face-swap',
  'gif-face-swap',
  'image-to-pencil-sketch',
  'image-to-cartoon',
])

const ENHANCE_TOOLS = pickTools([
  'image-background-blur',
  'face-blur',
  'face-unblur',
  'remove-background',
  'change-background',
])

const EDITING_TOOLS: {
  label: string
  tab: EditorTab
  Icon: LucideIcon
  color: string
}[] = [
  { label: 'Crop', tab: 'crop', Icon: CropIcon, color: '#029a80' },
  { label: 'Resize', tab: 'crop', Icon: Maximize2, color: '#029a80' },
  { label: 'Adjust', tab: 'adjust', Icon: SlidersHorizontal, color: '#029a80' },
  { label: 'Effects', tab: 'filters', Icon: Sparkles, color: '#8b5cf6' },
  { label: 'Frames', tab: 'frames', Icon: Frame, color: '#3b82f6' },
]

const TRUST_ITEMS: { label: string; Icon: LucideIcon }[] = [
  { label: 'Lightning Fast', Icon: Zap },
  { label: 'Secure & Private', Icon: ShieldCheck },
  { label: 'No Installation', Icon: Cloud },
  { label: 'Unlimited Usage', Icon: InfinityIcon },
]

export function DashboardPage() {
  const router = useRouter()
  const user = useAuthStore((s) => s.user)
  const loadImage = useEditorStore((s) => s.loadImage)
  const [selectedTool, setSelectedTool] = useState<AiToolItem | null>(null)

  const handleUpload = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 1,
    })
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0]
      loadImage({ src: asset.uri, width: asset.width || 1080, height: asset.height || 1080 }, false)
      router.push('/editor')
    }
  }

  return (
    <View className="flex-1 bg-[#f5fefc] dark:bg-[#0b0d12]">
      <SiteHeader />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="px-4 pb-10 pt-4">
        {/* Welcome Banner */}
        <ImageBackground
          source={DASHBOARD_ASSETS.bg}
          resizeMode="cover"
          className="overflow-hidden rounded-3xl border border-brand-100 bg-white dark:border-slate-800 dark:bg-[#131822]"
        >
          <View className="bg-white/85 p-5 dark:bg-[#131822]/90">
            <Text className="text-xs font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              Creator Workspace
            </Text>
            <Text className="mt-1 text-2xl font-extrabold text-ink dark:text-white">
              Welcome back, {user?.name || 'Creator'} 👋
            </Text>
            <Text className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Jump straight into AI tools or open the full photo editor.
            </Text>

            <View className="mt-4 flex-row gap-2.5">
              <Pressable
                onPress={() => void handleUpload()}
                className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl bg-brand-600 py-3 active:opacity-85"
              >
                <Upload size={15} color="#ffffff" />
                <Text className="text-xs font-bold text-white">Upload Photo</Text>
              </Pressable>
              <Pressable
                onPress={() => router.push('/editor')}
                className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl border border-brand-200 bg-brand-50 py-3 active:opacity-85 dark:border-slate-700 dark:bg-slate-800"
              >
                <PenLine size={15} color="#02806a" />
                <Text className="text-xs font-bold text-brand-700 dark:text-brand-300">
                  Open Studio
                </Text>
              </Pressable>
            </View>

            <Image
              source={DASHBOARD_ASSETS.heroImg}
              className="mt-4 h-36 w-full rounded-2xl bg-brand-50/70 dark:bg-slate-900"
              resizeMode="contain"
            />
          </View>
        </ImageBackground>

        {/* Quick Editing Shortcuts */}
        <View className="mt-6 rounded-2xl border border-brand-100 bg-white p-4 dark:border-slate-800 dark:bg-[#131822]">
          <Text className="text-sm font-extrabold text-ink dark:text-white">
            Quick Editing Tools
          </Text>
          <View className="mt-3 flex-row justify-between">
            {EDITING_TOOLS.map(({ label, tab, Icon, color }) => (
              <Pressable
                key={label}
                onPress={() => router.push(`/editor?tab=${tab}`)}
                className="items-center gap-1.5 rounded-xl bg-slate-50 px-3 py-2.5 active:opacity-80 dark:bg-slate-800"
              >
                <Icon size={18} color={color} />
                <Text className="text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Face & Art AI Tools */}
        <View className="mt-6">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <ScanFace size={18} color="#08a88d" />
              <Text className="text-base font-extrabold text-ink dark:text-white">
                AI Face & Art Studio
              </Text>
            </View>
            <Pressable onPress={() => router.push('/')} className="flex-row items-center gap-1">
              <Text className="text-xs font-bold text-brand-600 dark:text-brand-400">All</Text>
              <ArrowRight size={13} color="#08a88d" />
            </Pressable>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-3">
            <View className="flex-row gap-3">
              {FACE_TOOLS.map((tool) => (
                <Pressable
                  key={tool.id}
                  onPress={() => setSelectedTool(tool)}
                  className="w-40 rounded-2xl border border-brand-100 bg-white p-2.5 active:opacity-85 dark:border-slate-800 dark:bg-[#131822]"
                >
                  <AiToolPreview tool={tool} />
                  <Text
                    numberOfLines={1}
                    className="mt-2 text-xs font-bold text-ink dark:text-white"
                  >
                    {tool.title}
                  </Text>
                  <Text
                    numberOfLines={2}
                    className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400"
                  >
                    {tool.description}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Enhancement & Background Tools */}
        <View className="mt-6">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <WandSparkles size={18} color="#08a88d" />
              <Text className="text-base font-extrabold text-ink dark:text-white">
                Enhance & Background
              </Text>
            </View>
            <Pressable onPress={() => router.push('/')} className="flex-row items-center gap-1">
              <Text className="text-xs font-bold text-brand-600 dark:text-brand-400">All</Text>
              <ArrowRight size={13} color="#08a88d" />
            </Pressable>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-3">
            <View className="flex-row gap-3">
              {ENHANCE_TOOLS.map((tool) => (
                <Pressable
                  key={tool.id}
                  onPress={() => setSelectedTool(tool)}
                  className="w-40 rounded-2xl border border-brand-100 bg-white p-2.5 active:opacity-85 dark:border-slate-800 dark:bg-[#131822]"
                >
                  <AiToolPreview tool={tool} />
                  <Text
                    numberOfLines={1}
                    className="mt-2 text-xs font-bold text-ink dark:text-white"
                  >
                    {tool.title}
                  </Text>
                  <Text
                    numberOfLines={2}
                    className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400"
                  >
                    {tool.description}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Trust Bar */}
        <View className="mt-6 flex-row flex-wrap justify-between gap-y-2.5 rounded-2xl border border-brand-100 bg-white p-4 dark:border-slate-800 dark:bg-[#131822]">
          {TRUST_ITEMS.map(({ label, Icon }) => (
            <View key={label} className="w-[48%] flex-row items-center gap-2">
              <Icon size={15} color="#08a88d" />
              <Text className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {label}
              </Text>
            </View>
          ))}
        </View>

        {/* Bottom Studio Banner */}
        <ImageBackground
          source={DASHBOARD_ASSETS.footerBg}
          resizeMode="cover"
          className="mt-6 overflow-hidden rounded-3xl bg-brand-700"
        >
          <View className="items-center bg-brand-900/75 p-5">
            <Text className="text-center text-base font-extrabold text-white">
              Start Creating With PIXORA Studio
            </Text>
            <Text className="mt-1 text-center text-xs text-brand-100">
              Crop, adjust, filter, frame, and export in full resolution.
            </Text>
            <Pressable
              onPress={() => router.push('/editor')}
              className="mt-3.5 flex-row items-center gap-1.5 rounded-2xl bg-white px-5 py-2.5 active:opacity-85"
            >
              <Text className="text-xs font-bold text-brand-800">Open Studio</Text>
              <ArrowRight size={14} color="#05665a" />
            </Pressable>
          </View>
        </ImageBackground>
      </ScrollView>

      <ToolActionModal tool={selectedTool} onClose={() => setSelectedTool(null)} />
    </View>
  )
}
