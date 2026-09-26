<script setup lang="ts">
import { computed } from 'vue'
import { getBanners, getNotices, getMiniapps, getPrograms } from '@/api/content'
import ProgramCard from '@/components/ProgramCard.vue'
import MiniappList from '@/components/MiniappList.vue'
import { useContent } from '@/composables/useContent'
import { useShare } from '@/composables/useShare'

useShare()
const { data: banners, loading: bannersLoading, error: bannersError, reload: reloadBanners } = useContent(getBanners, [])
const { data: notices, loading: noticesLoading, error: noticesError, reload: reloadNotices } = useContent(getNotices, [])
const { data: miniapps, loading: miniappsLoading, error: miniappsError, reload: reloadMiniapps } = useContent(getMiniapps, [])
const { data: programs, loading: programsLoading, error: programsError, reload: reloadPrograms } = useContent(getPrograms, [])
const loading = computed(() => bannersLoading.value || noticesLoading.value || miniappsLoading.value || programsLoading.value)
const error = computed(() => bannersError.value || noticesError.value || miniappsError.value || programsError.value)
function navigate(url: string) { uni.navigateTo({ url }) }
function retry() { void Promise.all([reloadBanners(), reloadNotices(), reloadMiniapps(), reloadPrograms()]) }
</script>

<template>
  <view>
    <swiper v-if="banners.length" class="banner" circular indicator-dots autoplay :interval="3500">
      <swiper-item v-for="banner in banners" :key="banner.id">
        <image :src="banner.bannerImg" mode="aspectFill" class="banner-image" :aria-label="banner.bannerTitle" />
      </swiper-item>
    </swiper>
    <view v-else class="welcome"><text class="text-bold text-xxl">域动工坊</text><view class="margin-top-sm">发现与创造，从这里开始</view></view>
    <view v-if="loading" class="page-state">加载中…</view>
    <view v-else-if="error" class="page-state">
      <text>{{ error }}</text><button size="mini" @click="retry">重新加载</button>
    </view>
    <view v-if="notices.length" class="notice" @click="navigate('/pages/me/mynotice/mynotice')">
      <text class="text-bold">公告</text><text class="margin-left-sm">{{ notices[0]?.noticeTitle }}</text>
    </view>
    <view class="cu-bar bg-white margin-top-sm">
      <view class="action text-bold">推荐小程序</view>
      <button class="cu-btn margin-right" size="mini" @click="navigate('/pages/projectlist/projectlist')">更多</button>
    </view>
    <MiniappList :items="miniapps" />
    <view v-if="!miniappsLoading && !miniappsError && !miniapps.length" class="page-state">暂无推荐小程序</view>
    <view class="cu-bar bg-white margin-top-sm">
      <view class="action text-bold">开源项目推荐</view>
      <button class="cu-btn margin-right" size="mini" @click="navigate('/pages/itemlist/itemlist')">更多</button>
    </view>
    <view v-for="program in programs" :key="program.id" @click="navigate('/pages/itemlist/itemlist?id=' + encodeURIComponent(program.id))">
      <ProgramCard :program="program" />
    </view>
    <view v-if="!programsLoading && !programsError && !programs.length" class="page-state">暂无推荐项目</view>
    <view class="page-state">域动工坊</view>
  </view>
</template>

<style scoped>
.banner, .banner-image { width: 100%; height: 360rpx; }
.welcome { padding: 60rpx 36rpx; background: #eaf2ff; color: #0a2576; }
.notice { padding: 28rpx; background: white; }
</style>
