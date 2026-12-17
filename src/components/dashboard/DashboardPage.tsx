import { useRouter } from 'expo-router'
import {
  ArrowRight,
  Check,
  Cloud,
  Crop as CropIcon,
  Frame,
  Image as ImageIcon,
  Infinity as InfinityIcon,
  Maximize2,
  Palette,
  Play,
  Rocket,
  ScanFace,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Type,
  Wand2,
  WandSparkles,
  Zap,
  type LucideIcon,
} from 'lucide-react-native'
import React, { useState } from 'react'
import { Image, Pressable, ScrollView, Text, View } from 'react-native'
import { AiToolPreview } from '@/components/landing/AiToolPreview'
import { ToolActionModal } from '@/components/landing/ToolActionModal'
import { SiteHeader } from '@/components/site/SiteHeader'
import { AI_TOOLS, type AiToolItem } from '@/lib/aiToolsCatalog'
import { DASHBOARD_ASSETS } from '@/lib/assets'
import { SITE_NAME } from '@/lib/brand'
import { useAuthStore } from '@/store/authStore'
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
  const [selectedTool, setSelectedTool] = useState<AiToolItem | null>(null)
  const [demoOpen, setDemoOpen] = useState(false)

  const textRemover = toolById('photo-text-remover')
  const colorize = toolById('bw-to-color')

  return (
    <View className="flex-1 bg-[#f5fcfc] dark:bg-[#0b0e14]">
      <SiteHeader />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="pb-6">
        <View className="w-full max-w-5xl self-center">
        {/* Hero Banner */}
        <View className="relative mx-4 mt-4 overflow-hidden rounded-3xl border border-brand-100 bg-white dark:border-slate-800 dark:bg-[#131822]">
          <Image
            source={DASHBOARD_ASSETS.bg}
            resizeMode="cover"
            className="absolute inset-0 h-full w-full"
          />
          <View className="bg-white/84 p-5 dark:bg-[#131822]/90">
            <Text className="text-[11px] font-bold uppercase tracking-wider text-brand-600 dark:text-brand-400">
              {user?.name ? `${user.name}'s Workspace` : 'Creator Workspace'}
            </Text>
            <Text className="mt-1 text-2xl font-extrabold leading-tight text-ink dark:text-white">
              <Text className="text-brand-600 dark:text-brand-400">AI</Text> Image Editing Tools
            </Text>
            <Text className="mt-1.5 text-xs leading-5 text-slate-700 dark:text-slate-300">
              Powerful AI &amp; editing tools to transform your images with just a few clicks.
            </Text>

            <View className="mt-4 flex-row gap-2.5">
              <Pressable
                onPress={() => router.push('/editor')}
                className="flex-1 flex-row items-center justify-center gap-1.5 rounded-full bg-brand-600 py-3 active:opacity-85"
              >
                <Rocket size={15} color="#ffffff" />
                <Text className="text-xs font-bold text-white">Get Started</Text>
                <ArrowRight size={14} color="#ffffff" />
              </Pressable>

              <Pressable
                onPress={() => setDemoOpen(true)}
                className="flex-row items-center justify-center gap-1.5 rounded-full border-2 border-brand-600 bg-white/90 px-4 py-2.5 active:opacity-85 dark:bg-slate-900/80"
              >
                <Play size={13} color="#02806a" fill="#02806a" />
                <Text className="text-xs font-bold text-brand-700 dark:text-brand-300">
                  Watch Demo
                </Text>
              </Pressable>
            </View>

            <Image
              source={DASHBOARD_ASSETS.heroImg}
              className="mt-4 h-36 w-full rounded-2xl bg-brand-50/60 dark:bg-slate-900"
              resizeMode="contain"
            />
          </View>
        </View>

        {/* AI Face & Photo Tools */}
        <View className="mx-4 mt-4 rounded-2xl border border-brand-100/70 bg-white p-4 dark:border-slate-800 dark:bg-[#131822]">
          <View className="flex-row items-center justify-between">
            <View className="flex-1 flex-row items-center gap-2.5">
              <ScanFace size={22} color="#029a80" />
              <View className="flex-1">
                <Text className="text-sm font-extrabold text-ink dark:text-white">
                  AI Face &amp; Photo Tools
                </Text>
                <Text className="text-[11px] text-slate-500 dark:text-slate-400">
                  Advanced AI tools for perfect portraits
                </Text>
              </View>
            </View>
            <Pressable onPress={() => router.push('/')} className="flex-row items-center gap-1">
              <Text className="text-xs font-semibold text-brand-600 dark:text-brand-400">
                View All
              </Text>
              <ArrowRight size={13} color="#029a80" />
            </Pressable>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-3">
            <View className="flex-row gap-2.5">
              {FACE_TOOLS.map((tool) => (
                <Pressable
                  key={tool.id}
                  onPress={() => setSelectedTool(tool)}
                  className="w-36 rounded-xl border border-brand-100/70 bg-brand-50/50 p-1.5 active:opacity-85 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <AiToolPreview tool={tool} />
                  <Text
                    numberOfLines={2}
                    className="mt-1.5 text-center text-[11px] font-semibold text-ink dark:text-slate-100"
                  >
                    {tool.title}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Image Enhancement Tools */}
        <View className="mx-4 mt-4 rounded-2xl border border-brand-100/70 bg-white p-4 dark:border-slate-800 dark:bg-[#131822]">
          <View className="flex-row items-center justify-between">
            <View className="flex-1 flex-row items-center gap-2.5">
              <WandSparkles size={22} color="#029a80" />
              <View className="flex-1">
                <Text className="text-sm font-extrabold text-ink dark:text-white">
                  Image Enhancement Tools
                </Text>
                <Text className="text-[11px] text-slate-500 dark:text-slate-400">
                  Improve and enhance your images
                </Text>
              </View>
            </View>
            <Pressable onPress={() => router.push('/')} className="flex-row items-center gap-1">
              <Text className="text-xs font-semibold text-brand-600 dark:text-brand-400">
                View All
              </Text>
              <ArrowRight size={13} color="#029a80" />
            </Pressable>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-3">
            <View className="flex-row gap-2.5">
              {ENHANCE_TOOLS.map((tool) => (
                <Pressable
                  key={tool.id}
                  onPress={() => setSelectedTool(tool)}
                  className="w-36 rounded-xl border border-brand-100/70 bg-brand-50/50 p-1.5 active:opacity-85 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <AiToolPreview tool={tool} />
                  <Text
                    numberOfLines={2}
                    className="mt-1.5 text-center text-[11px] font-semibold text-ink dark:text-slate-100"
                  >
                    {tool.title}
                  </Text>
                </Pressable>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Editing Tools */}
        <View className="mx-4 mt-4 rounded-2xl border border-brand-100/70 bg-white p-4 dark:border-slate-800 dark:bg-[#131822]">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2.5">
              <CropIcon size={20} color="#029a80" />
              <View>
                <Text className="text-sm font-extrabold text-ink dark:text-white">
                  Editing Tools
                </Text>
                <Text className="text-[11px] text-slate-500 dark:text-slate-400">
                  Edit your images with ease
                </Text>
              </View>
            </View>
            <Pressable onPress={() => router.push('/editor')} className="flex-row items-center gap-1">
              <Text className="text-xs font-semibold text-brand-600 dark:text-brand-400">
                View All
              </Text>
              <ArrowRight size={13} color="#029a80" />
            </Pressable>
          </View>

          <View className="mt-3 flex-row justify-between gap-1.5">
            {EDITING_TOOLS.map(({ label, tab, Icon, color }) => (
              <Pressable
                key={label}
                onPress={() => router.push(`/editor?tab=${tab}`)}
                className="flex-1 items-center gap-1.5 rounded-xl border border-brand-100/70 bg-brand-50/50 py-3 active:opacity-80 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <Icon size={20} color={color} />
                <Text className="text-[11px] font-semibold text-ink dark:text-slate-100">
                  {label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>

        {/* Utility Tools */}
        <View className="mx-4 mt-4 rounded-2xl border border-brand-100/70 bg-white p-4 dark:border-slate-800 dark:bg-[#131822]">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2.5">
              <ImageIcon size={20} color="#029a80" />
              <View>
                <Text className="text-sm font-extrabold text-ink dark:text-white">
                  Utility Tools
                </Text>
                <Text className="text-[11px] text-slate-500 dark:text-slate-400">
                  More tools for your images
                </Text>
              </View>
            </View>
            <Pressable onPress={() => router.push('/')} className="flex-row items-center gap-1">
              <Text className="text-xs font-semibold text-brand-600 dark:text-brand-400">
                View All
              </Text>
              <ArrowRight size={13} color="#029a80" />
            </Pressable>
          </View>

          <View className="mt-3 flex-row gap-2">
            <Pressable
              onPress={() => textRemover && setSelectedTool(textRemover)}
              className="flex-1 items-center justify-center gap-1.5 rounded-xl border border-brand-100/70 bg-brand-50/50 px-2 py-3 active:opacity-80 dark:border-slate-800 dark:bg-slate-900/60"
            >
              <Type size={22} color="#2563eb" />
              <Text className="text-center text-[10.5px] font-semibold text-ink dark:text-slate-100">
                Photo Text Remover
              </Text>
            </Pressable>

            <Pressable
              onPress={() => colorize && setSelectedTool(colorize)}
              className="flex-1 items-center justify-center gap-1.5 rounded-xl border border-brand-100/70 bg-brand-50/50 px-2 py-3 active:opacity-80 dark:border-slate-800 dark:bg-slate-900/60"
            >
              <Palette size={22} color="#f97316" />
              <Text className="text-center text-[10.5px] font-semibold text-ink dark:text-slate-100">
                B&amp;W to Color
              </Text>
            </Pressable>

            <Pressable
              onPress={() => router.push('/editor')}
              className="flex-1 items-center justify-center gap-1.5 rounded-xl border border-brand-100/70 bg-brand-50/50 px-2 py-3 active:opacity-80 dark:border-slate-800 dark:bg-slate-900/60"
            >
              <ImageIcon size={22} color="#10b981" />
              <Text className="text-center text-[10.5px] font-semibold text-ink dark:text-slate-100">
                {SITE_NAME} Studio
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Edit Smarter with AI Promo Card */}
        <View className="mx-4 mt-4 overflow-hidden rounded-2xl bg-brand-600 p-5">
          <View className="flex-row items-start justify-between">
            <View className="flex-1 pr-3">
              <Text className="text-lg font-extrabold text-white">Edit Smarter with AI</Text>
              <View className="mt-2.5 gap-1.5">
                {['Fast & Easy', 'High Quality', '100% Free'].map((item) => (
                  <View key={item} className="flex-row items-center gap-2">
                    <Check size={15} color="#fcd34d" strokeWidth={3} />
                    <Text className="text-xs font-medium text-white">{item}</Text>
                  </View>
                ))}
              </View>
            </View>
            <View className="items-center gap-2">
              <Wand2 size={34} color="rgba(255,255,255,0.9)" />
              <View className="h-10 w-12 items-center justify-center rounded-xl bg-white/90">
                <ImageIcon size={20} color="#029a80" />
              </View>
            </View>
          </View>

          <Pressable
            onPress={() => router.push('/editor')}
            className="mt-4 flex-row items-center justify-center gap-1.5 self-start rounded-xl bg-[#04423f] px-4 py-2.5 active:opacity-85"
          >
            <Text className="text-xs font-bold text-white">Start Editing</Text>
            <ArrowRight size={14} color="#ffffff" />
          </Pressable>
        </View>

        {/* Trust Strip with ds-footer-bg */}
        <View className="relative mt-5 overflow-hidden px-4 pb-6 pt-5">
          <Image
            source={DASHBOARD_ASSETS.footerBg}
            resizeMode="cover"
            className="absolute inset-0 h-full w-full"
          />
          <View className="flex-row flex-wrap justify-between gap-y-2.5 rounded-2xl bg-brand-100/80 p-4 dark:bg-slate-900/85">
            {TRUST_ITEMS.map(({ label, Icon }) => (
              <View key={label} className="w-[48%] flex-row items-center gap-2">
                <Icon size={17} color="#029a80" />
                <Text className="text-xs font-semibold text-ink dark:text-slate-100">{label}</Text>
              </View>
            ))}
          </View>
        </View>
        </View>
      </ScrollView>

      <ToolActionModal
        tool={selectedTool}
        demoOpen={demoOpen}
        onClose={() => {
          setSelectedTool(null)
          setDemoOpen(false)
        }}
      />
    </View>
  )
}
