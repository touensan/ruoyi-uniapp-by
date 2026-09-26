<script setup lang="ts">
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getPrograms } from '@/api/content'
import ProgramCard from '@/components/ProgramCard.vue'
import { useContent } from '@/composables/useContent'
import { useShare } from '@/composables/useShare'

useShare()
const { data, loading, error, reload } = useContent(getPrograms, [])
const selectedId = ref('')
onLoad(query => { selectedId.value = typeof query?.id === 'string' ? query.id : '' })
const programs = computed(() => selectedId.value ? data.value.filter(item => String(item.id) === selectedId.value) : data.value)
</script>

<template>
  <view>
    <view v-if="loading" class="page-state">加载中…</view>
    <view v-else-if="error" class="page-state">{{ error }}<button size="mini" @click="reload">重试</button></view>
    <view v-else-if="!programs.length" class="page-state">暂无项目</view>
    <ProgramCard v-for="program in programs" :key="program.id" :program="program" expanded />
  </view>
</template>
