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
  Zap,
} from 'lucide-react-native'
import React, { useRef, useState } from 'react'
import { Image, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { AiToolPreview } from '@/components/landing/AiToolPreview'
import { ToolActionModal } from '@/components/landing/ToolActionModal'
import { SiteHeader } from '@/components/site/SiteHeader'
import { AI_TOOLS, EDITOR_TOOL_LINKS, type AiToolItem } from '@/lib/aiToolsCatalog'
import { HOME_ASSETS, SAMPLE_IMAGES } from '@/lib/assets'
import { SITE_NAME } from '@/lib/brand'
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
  const { width } = useWindowDimensions()
  const isTablet = width >= 768
  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null)
  const [aiToolsY, setAiToolsY] = useState(0)
  const [selectedTool, setSelectedTool] = useState<AiToolItem | null>(null)
  const [showAllTools, setShowAllTools] = useState(false)
  const [demoOpen, setDemoOpen] = useState(false)

  const visibleTools = showAllTools || isTablet ? AI_TOOLS : AI_TOOLS.slice(0, MOBILE_TOOL_COUNT)
  const cardWidthClass = isTablet ? 'w-[31.8%]' : 'w-[48.5%]'

  const floatingHeroCards = [
    { src: HOME_ASSETS.heroImg2, tool: AI_TOOLS[1], label: 'Face Swap' },
    { src: HOME_ASSETS.heroImg1, tool: AI_TOOLS[9], label: 'Change BG' },
    { src: HOME_ASSETS.heroImg3, tool: AI_TOOLS[4], label: 'Cartoon' },
    { src: HOME_ASSETS.heroImg4, tool: AI_TOOLS[3], label: 'Sketch' },
  ]

  return (
    <View className="flex-1 bg-white dark:bg-[#0b0e14]">
      <SiteHeader />

      <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false}>
        <View className="w-full max-w-5xl self-center">
        {/* Hero Section */}
        <View className="relative mx-3 mt-3 overflow-hidden rounded-3xl border border-brand-100 bg-white dark:border-slate-800 dark:bg-[#131822]">
          <Image
            source={HOME_ASSETS.heroBg}
            resizeMode="cover"
            className="absolute inset-0 h-full w-full"
          />
          <View className="bg-white/82 p-5 dark:bg-[#0b0e14]/88">
            <View className="flex-row items-center gap-1.5 self-start rounded-full bg-brand-100/90 px-3 py-1 dark:bg-brand-500/20">
              <Sparkles size={13} color="#02806a" />
              <Text className="text-[11px] font-bold text-brand-700 dark:text-brand-300">
                Powerful AI Tools
              </Text>
            </View>

            <View className="mt-3">
              <Text className="text-[28px] font-extrabold leading-tight tracking-tight text-ink dark:text-white">
                AI Image Editing Tools for{' '}
                <Text className="text-brand-600 dark:text-brand-400">Everyone</Text>
              </Text>
              <Svg width={130} height={10} viewBox="0 0 210 16" fill="none">
                <Path
                  d="M3 12C56 3 142 2 207 9"
                  stroke="#FACC15"
                  strokeWidth={6}
                  strokeLinecap="round"
                />
              </Svg>
            </View>

            <Text className="mt-2.5 text-[13px] leading-5 text-slate-700 dark:text-slate-300">
              Edit, enhance and transform your images with our advanced AI tools. Swap faces,
              remove backgrounds, convert to cartoon and much more — all in one place!
            </Text>

            <View className="mt-4 flex-row gap-2.5">
              <Pressable
                onPress={() => scrollRef.current?.scrollTo({ y: aiToolsY, animated: true })}
                className="flex-1 flex-row items-center justify-center gap-1.5 rounded-full bg-brand-600 py-3 active:opacity-85"
              >
                <Text className="text-xs font-bold text-white">Explore All Tools</Text>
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

            {/* Trusted by 1M+ Happy Users */}
            <View className="mt-4 flex-row items-center gap-2 self-start rounded-full bg-white/90 py-1 pl-1.5 pr-3 dark:bg-slate-900/85">
              <View className="flex-row">
                {[SAMPLE_IMAGES.portraitWoman, SAMPLE_IMAGES.portraitMan, HOME_ASSETS.heroImg].map(
                  (src, idx) => (
                    <Image
                      key={idx}
                      source={src}
                      style={{ marginLeft: idx === 0 ? 0 : -8 }}
                      className="h-6 w-6 rounded-full border-2 border-white bg-brand-50 dark:border-slate-900"
                      resizeMode="cover"
                    />
                  ),
                )}
              </View>
              <Text className="text-[11px] font-semibold text-slate-800 dark:text-slate-200">
                Trusted by 1M+ Happy Users
              </Text>
            </View>

            {/* Hero Visual & Clickable Tool Preview Cards */}
            <View className="mt-4 overflow-hidden rounded-2xl bg-brand-50/75 p-2.5 dark:bg-slate-900/80">
              <Image
                source={HOME_ASSETS.heroImg}
                className="h-44 w-full"
                resizeMode="contain"
              />
              <View className="mt-2 flex-row justify-between gap-2">
                {floatingHeroCards.map(({ src, tool, label }) => (
                  <Pressable
                    key={label}
                    onPress={() => setSelectedTool(tool)}
                    className="flex-1 overflow-hidden rounded-xl border border-white bg-white p-0.5 active:opacity-80 dark:border-slate-700 dark:bg-slate-800"
                  >
                    <Image source={src} className="h-14 w-full rounded-lg" resizeMode="cover" />
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        </View>

        {/* Studio Tools Bar */}
        <View className="mt-5 border-y border-brand-100/80 bg-white px-4 py-5 dark:border-slate-800/80 dark:bg-[#0e121a]">
          <View className="mb-3 flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <View className="h-2 w-2 rounded-full bg-brand-500" />
              <Text className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                {SITE_NAME} Studio Tools
              </Text>
            </View>
            <Pressable
              onPress={() => router.push('/editor')}
              className="flex-row items-center gap-1"
            >
              <Text className="text-xs font-bold text-brand-600 dark:text-brand-400">
                Open Full Studio
              </Text>
              <ArrowRight size={13} color="#029a80" />
            </Pressable>
          </View>

          <View className="flex-row flex-wrap justify-between gap-y-2.5">
            {EDITOR_TOOL_LINKS.map((item) => {
              const Icon = getStudioTabIcon(item.id)
              return (
                <Pressable
                  key={item.id}
                  onPress={() => router.push(`/editor?tab=${item.id}`)}
                  className="w-[48.5%] flex-row items-center gap-2.5 rounded-2xl border border-slate-200/85 bg-slate-50/70 p-2.5 active:opacity-85 dark:border-slate-800 dark:bg-slate-900/60"
                >
                  <View className="h-9 w-9 items-center justify-center rounded-xl bg-brand-50 dark:bg-brand-500/15">
                    <Icon size={17} color="#029a80" />
                  </View>
                  <View className="flex-1">
                    <Text numberOfLines={1} className="text-xs font-bold text-ink dark:text-white">
                      {item.title}
                    </Text>
                    <Text numberOfLines={1} className="text-[10px] text-slate-500 dark:text-slate-400">
                      {item.description}
                    </Text>
                  </View>
                </Pressable>
              )
            })}
          </View>
        </View>

        {/* Our AI Tools */}
        <View
          onLayout={(e) => setAiToolsY(e.nativeEvent.layout.y)}
          className="mt-6 px-4"
        >
          <View className="items-center">
            <View className="rounded-full bg-brand-100/80 px-4 py-1 dark:bg-brand-500/15">
              <Text className="text-xs font-bold text-brand-700 dark:text-brand-300">
                Our AI Tools
              </Text>
            </View>
            <Text className="mt-2 text-center text-2xl font-extrabold tracking-tight text-ink dark:text-white">
              Everything You Need for{' '}
              <Text className="text-brand-600 dark:text-brand-400">Image Editing</Text>
            </Text>
            <Text className="mt-1 text-center text-xs text-slate-600 dark:text-slate-400">
              A complete suite of AI-powered tools to edit and enhance your photos effortlessly.
            </Text>
          </View>

          <View className="mt-5 flex-row flex-wrap justify-between gap-y-3">
            {visibleTools.map((tool) => (
              <Pressable
                key={tool.id}
                onPress={() => setSelectedTool(tool)}
                className={`${cardWidthClass} rounded-2xl border border-brand-100 bg-brand-50/40 p-2.5 active:opacity-85 dark:border-slate-800 dark:bg-[#131822]`}
              >
                <AiToolPreview tool={tool} />
                <Text
                  numberOfLines={1}
                  className="mt-2.5 text-center text-xs font-extrabold text-ink dark:text-white"
                >
                  {tool.title}
                </Text>
                <Text
                  numberOfLines={2}
                  className="mt-0.5 text-center text-[10.5px] leading-4 text-slate-500 dark:text-slate-400"
                >
                  {tool.description}
                </Text>
              </Pressable>
            ))}
          </View>

          <Pressable
            onPress={() => setShowAllTools((v) => !v)}
            className="mt-4 flex-row items-center justify-center gap-1.5 self-center rounded-full bg-brand-600 px-6 py-2.5 active:opacity-85"
          >
            <Text className="text-xs font-bold text-white">
              {showAllTools ? 'Show Fewer Tools' : `View All ${AI_TOOLS.length} Tools`}
            </Text>
            {showAllTools ? (
              <ChevronUp size={15} color="#ffffff" />
            ) : (
              <ChevronDown size={15} color="#ffffff" />
            )}
          </Pressable>
        </View>

        {/* How It Works */}
        <View className="mx-4 mt-8 rounded-3xl bg-[#d8f6ef] p-5 dark:bg-[#0c1b1b]">
          <View className="items-center">
            <View className="rounded-full bg-white/85 px-3.5 py-1 dark:bg-brand-500/20">
              <Text className="text-xs font-bold text-brand-700 dark:text-brand-300">
                How It Works
              </Text>
            </View>
            <Text className="mt-2.5 text-center text-2xl font-extrabold leading-tight text-ink dark:text-white">
              Edit Your Images in{' '}
              <Text className="text-brand-600 dark:text-brand-400">3 Simple Steps</Text>
            </Text>
            <Text className="mt-1 text-center text-xs text-slate-600 dark:text-slate-300">
              Get started in seconds and enjoy the power of AI.
            </Text>
          </View>

          {/* From this... to this! Polaroid Comparison */}
          <View className="mt-4 flex-row items-center justify-center gap-4">
            <View className="-rotate-3 rounded-xl border-4 border-white bg-white pb-2 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <Image
                source={SAMPLE_IMAGES.landscape}
                style={{ opacity: 0.8 }}
                className="h-20 w-24 rounded-md"
                resizeMode="cover"
              />
              <Text className="mt-1 text-center text-[11px] font-bold italic text-slate-600 dark:text-slate-300">
                From this...
              </Text>
            </View>
            <ArrowRight size={20} color="#08a88d" />
            <View className="rotate-3 rounded-xl border-4 border-white bg-white pb-2 shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <Image
                source={SAMPLE_IMAGES.landscape}
                className="h-20 w-24 rounded-md"
                resizeMode="cover"
              />
              <Text className="mt-1 text-center text-[11px] font-bold italic text-brand-700 dark:text-brand-300">
                ...to this!
              </Text>
            </View>
          </View>

          <View className="mt-4 gap-2.5">
            {STEPS.map(({ step, title, desc, Icon }) => (
              <View
                key={step}
                className="flex-row items-center gap-3 rounded-2xl bg-white/75 p-3.5 dark:bg-slate-900/70"
              >
                <View className="h-8 w-8 items-center justify-center rounded-full bg-brand-600">
                  <Text className="text-xs font-extrabold text-white">{step}</Text>
                </View>
                <Icon size={20} color="#08a88d" />
                <View className="flex-1">
                  <Text className="text-xs font-extrabold text-ink dark:text-white">{title}</Text>
                  <Text className="text-[11px] text-slate-600 dark:text-slate-400">{desc}</Text>
                </View>
              </View>
            ))}
          </View>

          <Pressable
            onPress={() => router.push('/editor')}
            className="mt-4 flex-row items-center justify-center gap-1.5 self-center rounded-full bg-brand-600 px-6 py-2.5 active:opacity-85"
          >
            <Text className="text-xs font-bold text-white">Start Editing Free</Text>
            <ArrowRight size={14} color="#ffffff" />
          </Pressable>
        </View>

        {/* Why Choose Us */}
        <View className="mt-8 px-4">
          <View className="items-center">
            <View className="rounded-full bg-brand-100/80 px-4 py-1 dark:bg-brand-500/15">
              <Text className="text-xs font-bold text-brand-700 dark:text-brand-300">
                Why Choose Us
              </Text>
            </View>
            <Text className="mt-2 text-center text-xl font-extrabold text-ink dark:text-white">
              Your Trusted{' '}
              <Text className="text-brand-600 dark:text-brand-400">AI Image Editing</Text> Partner
            </Text>
          </View>

          <View className="mt-4 flex-row flex-wrap justify-between gap-y-2.5">
            {FEATURES.map(({ Icon, title, desc }) => (
              <View
                key={title}
                className="w-[48.5%] items-center rounded-2xl bg-brand-50/75 p-3.5 dark:bg-slate-900/70"
              >
                <View className="h-11 w-11 items-center justify-center rounded-full bg-brand-100 dark:bg-brand-500/15">
                  <Icon size={20} color="#029a80" />
                </View>
                <Text className="mt-2 text-center text-xs font-extrabold text-ink dark:text-white">
                  {title}
                </Text>
                <Text className="mt-0.5 text-center text-[10.5px] text-slate-600 dark:text-slate-400">
                  {desc}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Testimonials */}
        <View className="mx-4 mt-8 rounded-3xl bg-[#d8f6ef] px-4 py-6 dark:bg-[#0e1d1c]">
          <View className="items-center">
            <View className="rounded-full bg-brand-100/80 px-4 py-1 dark:bg-brand-500/20">
              <Text className="text-xs font-bold text-brand-700 dark:text-brand-300">
                What Our Users Say
              </Text>
            </View>
            <Text className="mt-2 text-center text-xl font-extrabold text-ink dark:text-white">
              Loved by Millions Around the World
            </Text>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-4">
            <View className="flex-row gap-3">
              {TESTIMONIALS.map((t) => (
                <View
                  key={t.name}
                  className="w-64 flex-row items-center gap-3 rounded-2xl bg-white p-3.5 dark:bg-slate-900"
                >
                  <Image
                    source={t.avatar}
                    className="h-12 w-12 rounded-full border-2 border-brand-100"
                    resizeMode="cover"
                  />
                  <View className="flex-1">
                    <Text className="text-[11px] leading-4 text-slate-700 dark:text-slate-200">
                      &ldquo;{t.quote}&rdquo;
                    </Text>
                    <View className="mt-1.5 flex-row gap-0.5">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} size={11} color="#f59e0b" fill="#f59e0b" />
                      ))}
                    </View>
                    <Text className="mt-1 text-[11px] font-bold text-ink dark:text-white">
                      — {t.name}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>
        </View>

        {/* CTA Banner + Footer */}
        <View className="mt-8">
          <Image
            source={HOME_ASSETS.footerBg}
            className="h-12 w-full"
            resizeMode="cover"
          />
          <View className="bg-[#004f53] px-5 pb-10 pt-3">
            <Text className="text-2xl font-extrabold tracking-tight text-white">
              Ready to Transform Your Images?
            </Text>
            <Text className="mt-1 text-xs text-brand-50/90">
              Try our AI Image Editing Tools today – It&apos;s free and super easy!
            </Text>

            <View className="mt-4 flex-row items-center justify-between">
              <Pressable
                onPress={() => router.push('/editor')}
                className="flex-row items-center gap-2 rounded-full bg-white px-6 py-3 active:opacity-85"
              >
                <Text className="text-xs font-extrabold text-brand-800">Start Editing Free</Text>
                <ArrowRight size={14} color="#05665a" />
              </Pressable>

              <View className="items-end">
                <Text className="text-sm font-extrabold italic text-white">
                  Edit Smarter. Create Better.
                </Text>
                <Svg width={150} height={8} viewBox="0 0 260 12" fill="none">
                  <Path
                    d="M3 8C64 2 190 2 257 7"
                    stroke="#FACC15"
                    strokeWidth={4}
                    strokeLinecap="round"
                  />
                </Svg>
              </View>
            </View>

            <View className="mt-6 flex-row items-center justify-between border-t border-white/15 pt-4">
              <View>
                <Text className="text-sm font-extrabold text-white">{SITE_NAME}</Text>
                <Text className="mt-0.5 text-[10px] text-brand-50/75">
                  Supports PNG • JPG • WEBP • GIF
                </Text>
              </View>
              <Pressable
                onPress={() => scrollRef.current?.scrollTo({ y: 0, animated: true })}
                className="flex-row items-center gap-1 rounded-full border border-white/25 px-3 py-1.5"
              >
                <Text className="text-[11px] font-semibold text-white">Back to top</Text>
                <ChevronUp size={13} color="#ffffff" />
              </Pressable>
            </View>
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
