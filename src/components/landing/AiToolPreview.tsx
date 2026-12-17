import React from 'react'
import { Image, Text, View } from 'react-native'
import type { AiToolItem } from '@/lib/aiToolsCatalog'
import { TOOL_THUMBNAILS } from '@/lib/assets'

export function AiToolPreview({ tool }: { tool: AiToolItem }) {
  return (
    <View className="relative h-28 w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
      <Image
        source={TOOL_THUMBNAILS[tool.previewKind]}
        className="h-full w-full"
        resizeMode="cover"
      />
      {tool.badge ? (
        <View className="absolute right-2 top-2 rounded-full bg-brand-600/95 px-2 py-0.5">
          <Text className="text-[10px] font-bold text-white">{tool.badge}</Text>
        </View>
      ) : null}
    </View>
  )
}
