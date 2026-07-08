<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '日管控',
  },
}
</route>

<template>
  <wrapper paddingType="top" :backgroundColor="COLOR_SECONDARY">
    <view class="header">
      <view class="header-nav">
        <wd-icon name="arrow-left" @click="handleBack" :size="px2rpx(24)" color="white" />
        <view class="title">日管控</view>
      </view>
      <view class="check-date">检查日期：{{ dashboard.checkDate || '—' }}</view>
    </view>

    <view class="scroll-box">
      <view class="summary-card">
        <view class="summary-item">
          <text class="label">绑定电梯</text>
          <text class="value">{{ dashboard.summary.elevatorTotal }}</text>
        </view>
        <view class="summary-item">
          <text class="label">已提交</text>
          <text class="value done">{{ dashboard.summary.submittedCount }}</text>
        </view>
        <view class="summary-item">
          <text class="label">未检</text>
          <text class="value pending">{{ dashboard.summary.pendingCount }}</text>
        </view>
        <view class="summary-item">
          <text class="label">草稿</text>
          <text class="value draft">{{ dashboard.summary.draftCount }}</text>
        </view>
        <view class="summary-rate">完成率 {{ dashboard.summary.completionRate }}%</view>
      </view>

      <view class="filter-tabs">
        <view
          v-for="tab in tabs"
          :key="String(tab.value)"
          :class="['tab-item', activeFilter === tab.value ? 'active' : '']"
          @click="activeFilter = tab.value"
        >
          {{ tab.label }}
        </view>
      </view>

      <wd-status-tip
        v-if="!loading && filteredElevators.length === 0"
        type="content"
        tip="暂无数据"
      />

      <view
        class="list-item"
        v-for="item in filteredElevators"
        :key="item.elevatorId"
        @click="goDetail(item)"
      >
        <view class="item-top">
          <text class="item-name">{{ item.elevatorName }}</text>
          <text :class="['item-status', statusClass(item.checkStatus)]">
            {{ DAILY_CHECK_STATUS_TEXT[item.checkStatus] }}
          </text>
        </view>
        <view v-if="item.villageName" class="item-sub">小区：{{ item.villageName }}</view>
        <view class="item-sub">编号：{{ item.elevatorNumber }}</view>
        <view class="item-sub">评价：{{ OVERALL_RESULT_TEXT[item.overallResult] }}</view>
      </view>
    </view>
  </wrapper>
</template>

<script lang="ts" setup>
import wrapper from '@/layouts/wrapper.vue'
import { px2rpx } from '@/utils/tools'
import { COLOR_SECONDARY } from '@/common/constant'
import { postDailyDashboard } from '@/service/safety/daily-control'
import type {
  DailyCheckStatus,
  IDailyDashboardElevator,
  IDailyDashboardResponse,
} from '@/service/safety/type'
import { DAILY_CHECK_STATUS_TEXT, OVERALL_RESULT_TEXT } from '@/service/safety/type'
import { buildDailyCheckDetailUrl } from '@/service/safety/daily-check-url'
import { onShow } from '@dcloudio/uni-app'

const tabs = [
  { label: '全部', value: 'all' as const },
  { label: '未检', value: -1 as DailyCheckStatus },
  { label: '草稿', value: 0 as DailyCheckStatus },
  { label: '已提交', value: 1 as DailyCheckStatus },
]

type FilterValue = 'all' | DailyCheckStatus

const loading = ref(false)
const activeFilter = ref<FilterValue>('all')
const dashboard = reactive<IDailyDashboardResponse>({
  checkDate: '',
  summary: {
    elevatorTotal: 0,
    submittedCount: 0,
    pendingCount: 0,
    draftCount: 0,
    completionRate: 0,
  },
  elevators: [],
})

const filteredElevators = computed(() => {
  if (activeFilter.value === 'all') return dashboard.elevators
  return dashboard.elevators.filter((item) => item.checkStatus === activeFilter.value)
})

const statusClass = (status: DailyCheckStatus) => {
  if (status === 1) return 'done'
  if (status === 0) return 'draft'
  return 'pending'
}

const loadDashboard = async () => {
  loading.value = true
  try {
    const res = await postDailyDashboard()
    Object.assign(dashboard, res)
  } catch {
    dashboard.elevators = []
  } finally {
    loading.value = false
  }
}

const handleBack = () => uni.navigateBack()

const goDetail = (item: IDailyDashboardElevator) => {
  if (item.checkStatus === 1) {
    if (!item.dailyCheckId) {
      uni.showToast({ title: '缺少日检记录ID', icon: 'none' })
      return
    }
  }
  uni.navigateTo({ url: buildDailyCheckDetailUrl(item, dashboard.checkDate) })
}

onShow(() => loadDashboard())
</script>

<style lang="scss" scoped>
.header {
  padding: $rpx-16 $rpx-24;
  color: $color-white;

  .header-nav {
    @extend %flex-center;
    gap: $rpx-12;
    justify-content: flex-start;

    .title {
      @extend %font-size-lg;
      font-weight: 600;
    }
  }

  .check-date {
    @extend %font-size-sm;
    margin-top: $rpx-8;
    opacity: 0.9;
  }
}

.scroll-box {
  flex: 1;
  padding: $rpx-16;
  overflow: scroll;
  background: #f5f5f5;
  border-radius: $rpx-16 $rpx-16 0 0;
}

.summary-card {
  display: flex;
  flex-wrap: wrap;
  gap: $rpx-12;
  padding: $rpx-16;
  margin-bottom: $rpx-16;
  background: $color-white;
  border-radius: $rpx-8;

  .summary-item {
    @extend %flex-column;
    gap: $rpx-4;
    width: calc(50% - $rpx-6);

    .label {
      @extend %font-size-sm;
      color: $color-gray-70;
    }

    .value {
      @extend %font-size-lg;
      font-weight: 600;

      &.done {
        color: $color-green;
      }

      &.pending {
        color: $color-secondary;
      }

      &.draft {
        color: $color-primary;
      }
    }
  }

  .summary-rate {
    width: 100%;
    @extend %font-size-sm;
    padding-top: $rpx-8;
    color: $color-gray-90;
    border-top: $rpx-1 solid $color-border;
  }
}

.filter-tabs {
  @extend %flex-center;
  flex-wrap: wrap;
  gap: $rpx-8;
  margin-bottom: $rpx-16;

  .tab-item {
    @extend %font-size-sm;
    padding: $rpx-8 $rpx-16;
    color: $color-gray-70;
    background: $color-white;
    border-radius: $rpx-16;

    &.active {
      color: $color-white;
      background: $color-primary;
    }
  }
}

.list-item {
  @extend %flex-column;
  gap: $rpx-4;
  padding: $rpx-16;
  margin-bottom: $rpx-12;
  background: $color-white;
  border-radius: $rpx-8;

  .item-top {
    @extend %flex-between;
    gap: $rpx-8;

    .item-name {
      flex: 1;
      @extend %font-size-base;
      font-weight: 600;
    }

    .item-status {
      flex-shrink: 0;
      @extend %font-size-sm;

      &.pending {
        color: $color-secondary;
      }

      &.draft {
        color: $color-primary;
      }

      &.done {
        color: $color-green;
      }
    }
  }

  .item-sub {
    @extend %font-size-sm;
    color: $color-gray-70;
  }
}
</style>
