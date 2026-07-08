<route lang="json5" type="page">
{
  style: {
    navigationBarTitleText: '待办',
    enablePullDownRefresh: true,
  },
}
</route>

<template>
  <wrapper paddingType="height" :paddingBottom="90">
    <view class="header">
      <text class="header-title">待办事项</text>
      <text class="header-sub">日管控 / 周排查 / 月调度</text>
    </view>

    <view class="scroll-box">
      <wd-status-tip v-if="!loading && todoList.length === 0" type="content" tip="暂无待办任务" />
      <view
        class="todo-item"
        v-for="item in todoList"
        :key="`${item.moduleType}-${item.id}`"
        @click="handleItemClick(item.detailPath)"
      >
        <view class="item-row">
          <text class="type-tag">{{ item.moduleLabel }}</text>
          <text class="item-status">{{ item.statusText || '待处理' }}</text>
        </view>
        <view class="item-name">电梯：{{ item.elevatorName }}</view>
        <view v-if="item.deadline" class="item-deadline">截止时间：{{ item.deadline }}</view>
      </view>
    </view>
  </wrapper>
  <xmTabbar></xmTabbar>
</template>

<script lang="ts" setup>
import xmTabbar from '@/components/xm-tabbar/xm-tabbar.vue'
import Wrapper from '@/layouts/wrapper.vue'
import { useSystemStore } from '@/store'
import { fetchSafetyTodoList } from '@/service/safety/todo'
import type { ISafetyTodoItem } from '@/service/safety/type'
import { onShow } from '@dcloudio/uni-app'

defineOptions({ name: 'SafetyTodo' })

const systemStore = useSystemStore()
const todoList = ref<ISafetyTodoItem[]>([])
const loading = ref(false)

const loadList = async () => {
  loading.value = true
  try {
    todoList.value = await fetchSafetyTodoList()
  } finally {
    loading.value = false
  }
}

const handleItemClick = (path: string) => {
  uni.navigateTo({ url: path })
}

onShow(() => {
  systemStore.setTabBarIdx(1)
  if (process.env.UNI_PLATFORM === 'h5') {
    uni.hideTabBar()
  }
  loadList()
})

onPullDownRefresh(async () => {
  await loadList()
  uni.stopPullDownRefresh()
})
</script>

<style lang="scss" scoped>
.header {
  padding: $rpx-24 $rpx-24 $rpx-8;

  .header-title {
    @extend %font-size-xl;
    font-weight: 600;
    color: $color-title;
  }

  .header-sub {
    @extend %font-size-sm;
    margin-top: $rpx-4;
    color: $color-gray-70;
  }
}

.scroll-box {
  flex: 1;
  overflow: scroll;
  @extend %padding-base;
}

.todo-item {
  @extend %flex-column;
  gap: $rpx-8;
  padding: $rpx-16;
  margin-bottom: $rpx-12;
  background: $color-white;
  border: $rpx-1 solid $color-border;
  border-radius: $rpx-8;

  .item-row {
    @extend %flex-between;

    .type-tag {
      @extend %font-size-sm;
      padding: $rpx-2 $rpx-8;
      color: $color-primary;
      background: rgba(83, 157, 243, 0.15);
      border-radius: $rpx-4;
    }

    .item-status {
      @extend %font-size-sm;
      color: $color-secondary;
    }
  }

  .item-name,
  .item-deadline {
    @extend %font-size-base;
    color: $color-gray-90;
  }
}
</style>
