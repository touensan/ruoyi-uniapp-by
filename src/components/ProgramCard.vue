<script setup lang="ts">
import type { Program } from '@/api/content'
defineProps<{ program: Program; expanded?: boolean }>()
</script>

<template>
  <view class="cu-card article shadow">
    <view class="cu-item shadow">
      <view class="title"><text class="text-cut">{{ program.programName }}</text></view>
      <view class="padding-lr"><text class="cu-tag bg-cyan">{{ program.programTag }}</text></view>
      <image v-if="program.programImg" :src="program.programImg" mode="widthFix" class="program-image" />
      <view v-if="expanded" class="padding"><up-parse :content="program.programContent" /></view>
    </view>
  </view>
</template>

<style scoped>
.program-image { display: block; width: 100%; margin-top: 20rpx; }
</style>
