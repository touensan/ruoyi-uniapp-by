<script setup lang="ts">
import { getMiniapps } from '@/api/content'
import MiniappList from '@/components/MiniappList.vue'
import { useContent } from '@/composables/useContent'
import { useShare } from '@/composables/useShare'

useShare()
const { data, loading, error, reload } = useContent(getMiniapps, [])
</script>

<template>
  <view>
    <view v-if="loading" class="page-state">加载中…</view>
    <view v-else-if="error" class="page-state">{{ error }}<button size="mini" @click="reload">重试</button></view>
    <view v-else-if="!data.length" class="page-state">暂无推荐小程序</view>
    <MiniappList :items="data" />
  </view>
</template>
