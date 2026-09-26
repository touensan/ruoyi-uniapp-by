<script setup lang="ts">
import { getNotices } from '@/api/content'
import { useContent } from '@/composables/useContent'
import { useShare } from '@/composables/useShare'

useShare()
const { data, loading, error, reload } = useContent(getNotices, [])
</script>

<template>
  <view>
    <view v-if="loading" class="page-state">加载中…</view>
    <view v-else-if="error" class="page-state">{{ error }}<button size="mini" @click="reload">重试</button></view>
    <view v-else-if="!data.length" class="page-state">暂无通知公告</view>
    <view v-for="item in data" :key="item.id" class="cu-card article shadow">
      <view class="cu-item padding">
        <view class="text-bold text-lg">{{ item.noticeTitle }}</view>
        <view class="text-gray margin-tb-sm">{{ item.createBy }} · {{ item.createTime }}</view>
        <view class="margin-tb-sm">{{ item.noticeDesc }}</view>
        <up-line />
        <up-parse class="margin-top-sm" :content="item.noticeContent" />
      </view>
    </view>
  </view>
</template>
