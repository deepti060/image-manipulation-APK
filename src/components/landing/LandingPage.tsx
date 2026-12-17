import * as ImagePicker from 'expo-image-picker'
import { useRouter } from 'expo-router'
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Crop,
  Download,
  FlaskConical,
  Frame,
  Gem,
  Infinity as InfinityIcon,
  Play,
  Shapes,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Type,
  Upload,
  Wand2,
  X,
  Zap,
} from 'lucide-react-native'
import React, { useState } from 'react'
import { Image, ImageBackground, Modal, Pressable, ScrollView, Text, View } from 'react-native'
import { AiToolPreview } from '@/components/landing/AiToolPreview'
import { ToolActionModal } from '@/components/landing/ToolActionModal'
import { SiteHeader } from '@/components/site/SiteHeader'
import { AI_TOOLS, EDITOR_TOOL_LINKS, type AiToolItem } from '@/lib/aiToolsCatalog'
import { HOME_ASSETS, SAMPLE_IMAGES } from '@/lib/assets'
import { SITE_NAME, SITE_TAGLINE } from '@/lib/brand'
import { useEditorStore } from '@/store/editorStore'
import type { EditorTab } from '@/types/editor'

const TESTIMONIALS = [
  {
    quote: 'Amazing tool! The face swap feature is so easy and fun to use!',
    name: 'Priya Sharma',
    avatar: SAMPLE_IMAGES.portraitWoman,
  },
  {
    quote: 'Best online photo studio. Super fast and high quality!',
    name: 'Rahul Verma',
    avatar: SAMPLE_IMAGES.portraitMan,
  },
  {
    quote: 'Finally, a tool that does everything — from background removal to cartoons!',
    name: 'Neha Kapoor',
    avatar: SAMPLE_IMAGES.portraitWoman,
  },
]

const STEPS = [
  { step: '1', title: 'Upload Your Image', desc: 'Choose from gallery or camera', Icon: Upload },
  { step: '2', title: 'Choose a Tool', desc: 'Select from our powerful AI tools', Icon: Wand2 },
  { step: '3', title: 'Download Result', desc: 'Save your edited image instantly', Icon: Download },
]

const FEATURES = [
  { Icon: Zap, title: 'Lightning Fast', desc: 'Get results in seconds' },
  { Icon: ShieldCheck, title: 'Secure & Private', desc: 'Your data stays safe' },
  { Icon: InfinityIcon, title: 'Unlimited Usage', desc: 'Edit as much as you want' },
  { Icon: Gem, title: 'High Quality Output', desc: 'Stunning results every time' },
]

const MOBILE_TOOL_COUNT = 6

function getStudioTabIcon(tab: EditorTab) {
  switch (tab) {
    case 'crop':
      return Crop
    case 'adjust':
      return SlidersHorizontal
    case 'filters':
      return FlaskConical
    case 'frames':
      return Frame
    case 'text':
      return Type
    case 'shapes':
      return Shapes
  }
}

export function LandingPage() {
  const router = useRouter()
  const loadImage = useEditorStore((s) => s.loadImage)
  const [selectedTool, setSelectedTool] = useState<AiToolItem | null>(null)
  const [showAllTools, setShowAllTools] = useState(false)
  const [demoOpen, setDemoOpen] = useState(false)

  const visibleTools = showAllTools ? AI_TOOLS : AI_TOOLS.slice(0, MOBILE_TOOL_COUNT)

  const handleUploadAndEdit = async () => {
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

      <ScrollView showsVerticalScrollIndicator={false} contentContainerClassName="pb-12">
        {/* Hero Section */}
        <ImageBackground
          source={HOME_ASSETS.heroBg}
          resizeMode="cover"
          className="mx-4 mt-4 overflow-hidden rounded-3xl border border-brand-100 bg-white dark:border-slate-800 dark:bg-[#131822]"
        >
          <View className="bg-white/85 p-5 dark:bg-[#131822]/90">
            <View className="self-start rounded-full bg-brand-100 px-3 py-1 dark:bg-brand-500/20">
              <Text className="text-[11px] font-bold text-brand-700 dark:text-brand-300">
                ✨ AI-Powered Photo Studio
              </Text>
            </View>

            <Text className="mt-3 text-3xl font-extrabold leading-tight text-ink dark:text-white">
              Edit, Enhance & Transform Photos in Seconds
            </Text>
            <Text className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              All-in-one creative studio with 100+ filters, smart cropping, artistic frames, vector shapes, and AI tools.
            </Text>

            <View className="mt-5 flex-row gap-2.5">
              <Pressable
                onPress={() => void handleUploadAndEdit()}
                className="flex-1 flex-row items-center justify-center gap-2 rounded-2xl bg-brand-600 py-3.5 active:opacity-85"
              >
                <Upload size={16} color="#ffffff" />
                <Text className="text-sm font-bold text-white">Upload Photo</Text>
              </Pressable>

              <Pressable
                onPress={() => setDemoOpen(true)}
                className="flex-row items-center justify-center gap-1.5 rounded-2xl border border-brand-200 bg-brand-50 px-4 py-3.5 active:opacity-85 dark:border-slate-700 dark:bg-slate-800"
              >
                <Play size={15} color="#02806a" />
                <Text className="text-sm font-bold text-brand-700 dark:text-brand-300">Demo</Text>
              </Pressable>
            </View>

            <View className="mt-5 overflow-hidden rounded-2xl bg-brand-50/70 p-2 dark:bg-slate-900">
              <Image
                source={HOME_ASSETS.heroImg}
                className="h-48 w-full"
                resizeMode="contain"
              />
              <View className="mt-2 flex-row justify-between gap-2">
                {[HOME_ASSETS.heroImg1, HOME_ASSETS.heroImg2, HOME_ASSETS.heroImg3, HOME_ASSETS.heroImg4].map(
                  (src, idx) => (
                    <Image
                      key={idx}
                      source={src}
                      className="h-14 flex-1 rounded-xl bg-white dark:bg-slate-800"
                      resizeMode="cover"
                    />
                  ),
                )}
              </View>
            </View>
          </View>
        </ImageBackground>

        {/* AI Tools Grid */}
        <View className="mt-8 px-4">
          <View className="items-center">
            <View className="rounded-full bg-brand-100 px-3.5 py-1 dark:bg-brand-500/20">
              <Text className="text-xs font-bold text-brand-700 dark:text-brand-300">
                AI Creative Suite
              </Text>
            </View>
            <Text className="mt-2 text-center text-2xl font-extrabold text-ink dark:text-white">
              Powerful AI Photo Tools
            </Text>
            <Text className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400">
              Tap any tool to upload a photo and start editing right away.
            </Text>
          </View>

          <View className="mt-5 flex-row flex-wrap justify-between gap-y-3">
            {visibleTools.map((tool) => (
              <Pressable
                key={tool.id}
                onPress={() => setSelectedTool(tool)}
                className="w-[48.5%] rounded-2xl border border-brand-100 bg-white p-2.5 active:opacity-85 dark:border-slate-800 dark:bg-[#131822]"
              >
                <AiToolPreview tool={tool} />
                <Text
                  numberOfLines={1}
                  className="mt-2.5 text-sm font-bold text-ink dark:text-white"
                >
                  {tool.title}
                </Text>
                <Text
                  numberOfLines={2}
                  className="mt-0.5 text-[11px] leading-4 text-slate-500 dark:text-slate-400"
                >
                  {tool.description}
                </Text>
              </Pressable>
            ))}
          </View>

          <Pressable
            onPress={() => setShowAllTools((v) => !v)}
            className="mt-4 flex-row items-center justify-center gap-1.5 self-center rounded-full border border-brand-200 bg-white px-5 py-2.5 active:opacity-80 dark:border-slate-700 dark:bg-slate-800"
          >
            <Text className="text-xs font-bold text-brand-700 dark:text-brand-300">
              {showAllTools ? 'Show Fewer Tools' : `View All ${AI_TOOLS.length} Tools`}
            </Text>
            {showAllTools ? (
              <ChevronUp size={15} color="#02806a" />
            ) : (
              <ChevronDown size={15} color="#02806a" />
            )}
          </Pressable>
        </View>

        {/* Full Studio Tools */}
        <View className="mt-9 px-4">
          <View className="items-center">
            <View className="rounded-full bg-brand-100 px-3.5 py-1 dark:bg-brand-500/20">
              <Text className="text-xs font-bold text-brand-700 dark:text-brand-300">
                Complete Studio
              </Text>
            </View>
            <Text className="mt-2 text-center text-2xl font-extrabold text-ink dark:text-white">
              6 Pro Editing Modules
            </Text>
          </View>

          <View className="mt-4 gap-2.5">
            {EDITOR_TOOL_LINKS.map((item) => {
              const Icon = getStudioTabIcon(item.id)
              return (
                <Pressable
                  key={item.id}
                  onPress={() => router.push(`/editor?tab=${item.id}`)}
                  className="flex-row items-center justify-between rounded-2xl border border-brand-100 bg-white p-3.5 active:opacity-85 dark:border-slate-800 dark:bg-[#131822]"
                >
                  <View className="flex-row items-center gap-3">
                    <View className="h-10 w-10 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-500/15">
                      <Icon size={18} color="#08a88d" />
                    </View>
                    <View>
                      <Text className="text-sm font-bold text-ink dark:text-white">
                        {item.title}
                      </Text>
                      <Text className="text-xs text-slate-500 dark:text-slate-400">
                        {item.description}
                      </Text>
                    </View>
                  </View>
                  <ArrowRight size={16} color="#94a3b8" />
                </Pressable>
              )
            })}
          </View>
        </View>

        {/* How It Works */}
        <View className="mt-9 px-4">
          <Text className="text-center text-xl font-extrabold text-ink dark:text-white">
            How It Works
          </Text>
          <View className="mt-4 gap-3">
            {STEPS.map(({ step, title, desc, Icon }) => (
              <View
                key={step}
                className="flex-row items-center gap-3.5 rounded-2xl border border-brand-100 bg-white p-4 dark:border-slate-800 dark:bg-[#131822]"
              >
                <View className="h-10 w-10 items-center justify-center rounded-full bg-brand-600">
                  <Icon size={18} color="#ffffff" />
                </View>
                <View className="flex-1">
                  <Text className="text-sm font-bold text-ink dark:text-white">
                    {step}. {title}
                  </Text>
                  <Text className="text-xs text-slate-500 dark:text-slate-400">{desc}</Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Why Choose Us */}
        <View className="mt-9 px-4">
          <Text className="text-center text-xl font-extrabold text-ink dark:text-white">
            Why Creators Choose {SITE_NAME}
          </Text>
          <View className="mt-4 flex-row flex-wrap justify-between gap-y-3">
            {FEATURES.map(({ Icon, title, desc }) => (
              <View
                key={title}
                className="w-[48.5%] rounded-2xl border border-brand-100 bg-white p-3.5 dark:border-slate-800 dark:bg-[#131822]"
              >
                <View className="h-9 w-9 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-500/15">
                  <Icon size={18} color="#08a88d" />
                </View>
                <Text className="mt-2.5 text-sm font-bold text-ink dark:text-white">{title}</Text>
                <Text className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{desc}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Testimonials */}
        <View className="mt-9 px-4">
          <Text className="text-center text-xl font-extrabold text-ink dark:text-white">
            Loved by Creators
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-4">
            <View className="flex-row gap-3">
              {TESTIMONIALS.map((t) => (
                <View
                  key={t.name}
                  className="w-64 rounded-2xl border border-brand-100 bg-white p-4 dark:border-slate-800 dark:bg-[#131822]"
                >
                  <View className="flex-row gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} size={13} color="#f59e0b" fill="#f59e0b" />
                    ))}
                  </View>
                  <Text className="mt-2.5 text-xs leading-5 text-slate-600 dark:text-slate-300">
                    &ldquo;{t.quote}&rdquo;
                  </Text>
                  <View className="mt-3 flex-row items-center gap-2.5">
                    <Image source={t.avatar} className="h-8 w-8 rounded-full" resizeMode="cover" />
                    <Text className="text-xs font-bold text-ink dark:text-white">{t.name}</Text>
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* Bottom CTA */}
        <ImageBackground
          source={HOME_ASSETS.footerBg}
          resizeMode="cover"
          className="mx-4 mt-9 overflow-hidden rounded-3xl bg-brand-700"
        >
          <View className="items-center bg-brand-900/75 p-6">
            <Sparkles size={24} color="#a9e8da" />
            <Text className="mt-2 text-center text-xl font-extrabold text-white">
              Ready to Transform Your Photos?
            </Text>
            <Text className="mt-1 text-center text-xs text-brand-100">
              {SITE_NAME} • {SITE_TAGLINE}
            </Text>
            <Pressable
              onPress={() => router.push('/editor')}
              className="mt-4 flex-row items-center gap-2 rounded-2xl bg-white px-6 py-3 active:opacity-85"
            >
              <Text className="text-sm font-bold text-brand-800">Launch Photo Studio</Text>
              <ArrowRight size={16} color="#05665a" />
            </Pressable>
          </View>
        </ImageBackground>
      </ScrollView>

      <Modal visible={demoOpen} transparent animationType="fade" onRequestClose={() => setDemoOpen(false)}>
        <View className="flex-1 items-center justify-center bg-black/60 px-5">
          <View className="w-full rounded-3xl bg-white p-5 dark:bg-[#131822]">
            <View className="flex-row items-center justify-between">
              <Text className="text-base font-extrabold text-ink dark:text-white">
                {SITE_NAME} Studio Tour
              </Text>
              <Pressable
                onPress={() => setDemoOpen(false)}
                className="h-8 w-8 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800"
              >
                <X size={16} color="#64748b" />
              </Pressable>
            </View>
            <Image
              source={HOME_ASSETS.heroImg}
              className="mt-3 h-48 w-full rounded-2xl bg-brand-50 dark:bg-slate-900"
              resizeMode="contain"
            />
            <Text className="mt-3 text-xs leading-5 text-slate-600 dark:text-slate-300">
              Upload any photo or pick a sample inside the Studio to apply 100+ filters, SVG & Polaroid frames, custom crops, mosaic brush strokes, text, and 30+ vector shapes.
            </Text>
            <Pressable
              onPress={() => {
                setDemoOpen(false)
                router.push('/editor')
              }}
              className="mt-4 items-center rounded-2xl bg-brand-600 py-3"
            >
              <Text className="text-xs font-bold text-white">Try Studio Now</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <ToolActionModal tool={selectedTool} onClose={() => setSelectedTool(null)} />
    </View>
  )
}
