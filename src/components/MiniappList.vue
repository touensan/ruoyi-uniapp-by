<script setup lang="ts">
import type { Miniapp } from '@/api/content'
defineProps<{ items: Miniapp[] }>()
</script>

<template>
  <view>
    <view v-for="item in items" :key="item.id" class="cu-card article">
      <view class="cu-item padding">
        <view class="text-bold text-lg">{{ item.itemName }}</view>
        <view class="margin-top-sm">{{ item.itemDesc }}</view>
        <up-parse v-if="item.itemContent" class="margin-top-sm" :content="item.itemContent" />
      </view>
    </view>
  </view>
</template>
