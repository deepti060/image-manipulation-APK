import { Camera, ImagePlus, Sparkles } from 'lucide-react-native'
import React from 'react'
import { Image, Pressable, ScrollView, Text, View } from 'react-native'
import { SAMPLE_IMAGE_LIST } from '@/lib/assets'

type EmptyUploadStageProps = {
  onPickGallery: () => void
  onPickCamera: () => void
  onSelectSample: (sample: (typeof SAMPLE_IMAGE_LIST)[number]) => void
}

export function EmptyUploadStage({
  onPickGallery,
  onPickCamera,
  onSelectSample,
}: EmptyUploadStageProps) {
  return (
    <View className="flex-1 items-center justify-center px-6">
      <View className="w-full max-w-sm items-center rounded-3xl border border-dashed border-brand-300 bg-white p-6 dark:border-slate-700 dark:bg-[#131822]">
        <View className="h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 dark:bg-brand-500/20">
          <Sparkles size={26} color="#08a88d" />
        </View>
        <Text className="mt-4 text-center text-lg font-extrabold text-ink dark:text-white">
          Open a Photo to Edit
        </Text>
        <Text className="mt-1 text-center text-xs text-slate-500 dark:text-slate-400">
          Pick from your gallery, take a new shot, or test with a sample image.
        </Text>

        <View className="mt-5 w-full flex-row gap-2.5">
          <Pressable
            onPress={onPickGallery}
            className="flex-1 flex-row items-center justify-center gap-1.5 rounded-2xl bg-brand-600 py-3 active:opacity-85"
          >
            <ImagePlus size={16} color="#ffffff" />
            <Text className="text-xs font-bold text-white">Gallery</Text>
          </Pressable>
          <Pressable
            onPress={onPickCamera}
            className="flex-1 flex-row items-center justify-center gap-1.5 rounded-2xl border border-slate-200 bg-slate-50 py-3 active:opacity-85 dark:border-slate-700 dark:bg-slate-800"
          >
            <Camera size={16} color="#08a88d" />
            <Text className="text-xs font-bold text-ink dark:text-white">Camera</Text>
          </Pressable>
        </View>

        <Text className="mt-5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          Sample Photos
        </Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-2.5">
          <View className="flex-row gap-2.5">
            {SAMPLE_IMAGE_LIST.map((sample) => (
              <Pressable
                key={sample.id}
                onPress={() => onSelectSample(sample)}
                className="items-center active:opacity-80"
              >
                <Image
                  source={sample.source}
                  className="h-14 w-14 rounded-xl bg-slate-100 dark:bg-slate-800"
                  resizeMode="cover"
                />
                <Text className="mt-1 text-[10px] font-medium text-slate-500 dark:text-slate-400">
                  {sample.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </ScrollView>
      </View>
    </View>
  )
}
