<script setup lang="ts">
import { useShare } from '@/composables/useShare'
useShare()
</script>

<template>
  <view class="padding-xl">
    <view class="text-bold text-xxl">域动工坊</view>
    <view class="margin-top-lg">发现与创造，从这里开始。</view>
    <view class="margin-top-xl text-gray">版本 0.1.0</view>
    <view class="margin-top-lg">基于 AbuCoder 开源小程序持续开发，感谢 RuoYi、uni-app、uView 与 ColorUI 开源社区。</view>
    <!-- #ifdef MP-WEIXIN -->
    <button class="margin-top-xl" open-type="share">分享域动工坊</button>
    <!-- #endif -->
  </view>
</template>
