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
    <!-- 顶部导航 -->
    <view class="header">
      <view class="header-nav">
        <wd-icon name="arrow-left" @click="handleBack" :size="px2rpx(24)" color="white" />
        <view class="title">日管控</view>
      </view>
      <view class="check-date">
        <view class="date-nav-btn" :class="{ disabled: !canGoPrev }" @tap.stop="changeDate(-1)">
          <wd-icon name="arrow-left" :size="px2rpx(14)" color="rgba(255,255,255,0.9)" />
        </view>
        <picker
          mode="date"
          :value="selectedDate"
          :start="minDate"
          :end="today"
          @change="onDatePickerChange"
        >
          <view class="date-picker-trigger">
            <wd-icon name="calendar" :size="px2rpx(14)" color="rgba(255,255,255,0.8)" />
            <text>检查日期：{{ selectedDate || '—' }}</text>
            <wd-icon name="arrow-down" :size="px2rpx(12)" color="rgba(255,255,255,0.7)" />
          </view>
        </picker>
        <view class="date-nav-btn" :class="{ disabled: !canGoNext }" @tap.stop="changeDate(1)">
          <wd-icon name="arrow-right" :size="px2rpx(14)" color="rgba(255,255,255,0.9)" />
        </view>
      </view>
    </view>

    <!-- 主要内容 -->
    <view class="scroll-box">
      <!-- 统计卡片 -->
      <view class="summary-card">
        <view class="summary-item">
          <view class="summary-icon total-icon">
            <wd-icon name="home" :size="px2rpx(20)" color="#5B7FFF" />
          </view>
          <view class="summary-info">
            <text class="label">绑定电梯</text>
            <text class="value">{{ dashboard.summary.elevatorTotal }}</text>
          </view>
        </view>
        <view class="summary-item">
          <view class="summary-icon done-icon">
            <wd-icon name="check-circle" :size="px2rpx(20)" color="#2ED573" />
          </view>
          <view class="summary-info">
            <text class="label">已提交</text>
            <text class="value done">{{ dashboard.summary.submittedCount }}</text>
          </view>
        </view>
        <view class="summary-item">
          <view class="summary-icon pending-icon">
            <wd-icon name="clock" :size="px2rpx(20)" color="#FF9F43" />
          </view>
          <view class="summary-info">
            <text class="label">未检</text>
            <text class="value pending">
              {{ (dashboard.summary.pendingCount || 0) + (dashboard.summary.draftCount || 0) }}
            </text>
          </view>
        </view>
        <view class="summary-rate">
          <view class="rate-bar">
            <view class="rate-fill" :style="{ width: dashboard.summary.completionRate + '%' }" />
          </view>
          <text class="rate-text">完成率 {{ dashboard.summary.completionRate }}%</text>
        </view>
      </view>

      <!-- 筛选标签 -->
      <view class="filter-tabs">
        <view
          v-for="tab in tabs"
          :key="String(tab.value)"
          :class="['tab-item', activeFilter === tab.value ? 'active' : '']"
          @click="activeFilter = tab.value"
        >
          <text class="tab-label">{{ tab.label }}</text>
          <text v-if="activeFilter === tab.value" class="tab-indicator" />
        </view>
      </view>

      <!-- 加载状态 -->
      <wd-loading v-if="loading" />

      <!-- 空状态 -->
      <view v-else-if="filteredElevators.length === 0" class="empty-state">
        <wd-icon name="inbox" :size="px2rpx(48)" color="#D0D3E0" />
        <text class="empty-text">暂无数据</text>
      </view>

      <!-- 列表 -->
      <view
        class="list-item"
        v-for="item in filteredElevators"
        :key="item.elevatorId"
        @click="goDetail(item)"
      >
        <view class="item-header">
          <view class="item-name-wrapper">
            <wd-icon name="home" :size="px2rpx(16)" color="#5B7FFF" />
            <text class="item-name">{{ item.elevatorName }}</text>
          </view>
          <view :class="['item-status', statusClass(item.checkStatus)]">
            <view class="status-dot" />
            <text>{{ statusText(item.checkStatus) }}</text>
          </view>
        </view>

        <view v-if="item.villageName" class="item-row">
          <wd-icon name="location" :size="px2rpx(14)" color="#A4B0BE" />
          <text class="item-text">小区：{{ item.villageName }}</text>
        </view>

        <view class="item-row">
          <wd-icon name="tag" :size="px2rpx(14)" color="#A4B0BE" />
          <text class="item-text">编号：{{ item.elevatorNumber }}</text>
        </view>

        <view v-if="item.officerName" class="item-row">
          <wd-icon name="user" :size="px2rpx(14)" color="#A4B0BE" />
          <text class="item-text">安全员：{{ item.officerName }}</text>
        </view>

        <view class="item-row">
          <wd-icon name="star" :size="px2rpx(14)" color="#A4B0BE" />
          <text class="item-text">评价：{{ OVERALL_RESULT_TEXT[item.overallResult] }}</text>
        </view>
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
import { OVERALL_RESULT_TEXT } from '@/service/safety/type'
import { buildDailyCheckDetailUrl } from '@/service/safety/daily-check-url'
import { useUserStore } from '@/store'
import { onShow, onUnload } from '@dcloudio/uni-app'
import dayjs from 'dayjs'

const userStore = useUserStore()

/** role_type：1 主要负责人 / 2 安全总监 / 3 安全员 */
const isDirectorRole = computed(() => {
  const rt = userStore.userInfo.roleType
  const roles = Array.isArray(rt)
    ? rt.map(Number).filter((n) => !Number.isNaN(n))
    : typeof rt === 'number' && !Number.isNaN(rt)
      ? [rt]
      : []
  return roles.some((r) => r === 1 || r === 2)
})

const tabs = [
  { label: '全部', value: 'all' as const },
  { label: '未检', value: -1 as DailyCheckStatus },
  { label: '已提交', value: 1 as DailyCheckStatus },
]

type FilterValue = 'all' | DailyCheckStatus

const today = dayjs().format('YYYY-MM-DD')
const selectedDate = ref(today)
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

const canGoNext = computed(() => selectedDate.value < today)
/** 最多回溯一年 */
const minDate = dayjs().subtract(1, 'year').format('YYYY-MM-DD')
const canGoPrev = computed(() => selectedDate.value > minDate)

const filteredElevators = computed(() => {
  if (activeFilter.value === 'all') return dashboard.elevators
  if (activeFilter.value === -1) {
    // 未检包含原草稿状态
    return dashboard.elevators.filter((item) => item.checkStatus === -1 || item.checkStatus === 0)
  }
  return dashboard.elevators.filter((item) => item.checkStatus === activeFilter.value)
})

const statusClass = (status: DailyCheckStatus) => {
  if (status === 1) return 'submitted'
  return 'pending'
}

const statusText = (status: DailyCheckStatus) => {
  if (status === 1) return '已提交'
  return '未检'
}

const loadDashboard = async (date?: string) => {
  const requestDate = date || selectedDate.value || today
  selectedDate.value = requestDate
  loading.value = true
  try {
    const res = await postDailyDashboard({ checkDate: requestDate })
    Object.assign(dashboard, res)
    // 以本地选择为准，避免接口回写当天日期覆盖选择
    dashboard.checkDate = requestDate
  } catch {
    dashboard.elevators = []
  } finally {
    loading.value = false
  }
}

// 暴露刷新方法给其他页面调用
const refreshData = () => {
  loadDashboard(selectedDate.value)
}

const changeDate = (offset: number) => {
  if (offset < 0 && !canGoPrev.value) return
  if (offset > 0 && !canGoNext.value) return
  const next = dayjs(selectedDate.value).add(offset, 'day').format('YYYY-MM-DD')
  if (next > today || next < minDate) return
  loadDashboard(next)
}

const onDatePickerChange = (e: { detail?: { value?: string } }) => {
  const value = e?.detail?.value
  if (!value || value === selectedDate.value) return
  if (value > today || value < minDate) return
  loadDashboard(value)
}

const handleBack = () => uni.navigateBack()

const goDetail = (item: IDailyDashboardElevator) => {
  // 负责人不可查看/代填未完成的日管控
  if (isDirectorRole.value && item.checkStatus !== 1) {
    uni.showToast({ title: '请等待安全员提交后再签名', icon: 'none' })
    return
  }
  if (item.checkStatus === 1) {
    if (!item.dailyCheckId) {
      uni.showToast({ title: '缺少日检记录ID', icon: 'none' })
      return
    }
  }
  uni.navigateTo({
    url: buildDailyCheckDetailUrl(item, selectedDate.value || dashboard.checkDate),
  })
}

onShow(() => {
  // 检查是否有刷新标记
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  // @ts-ignore
  const needRefresh = currentPage?.$vm?.needRefresh || false

  if (needRefresh) {
    // 如果有刷新标记，重新加载数据
    loadDashboard(selectedDate.value)
    // 重置标记
    if (currentPage?.$vm) {
      // @ts-ignore
      currentPage.$vm.needRefresh = false
    }
  } else {
    // 首次加载或普通返回
    loadDashboard(selectedDate.value)
  }
})

// ✅ 监听刷新事件（从详情页发送）
uni.$on('refreshDailyList', () => {
  loadDashboard(selectedDate.value)
})

// ✅ 页面卸载时移除监听
onUnload(() => {
  uni.$off('refreshDailyList')
})

// ✅ 暴露方法给上一页调用
// @ts-ignore
if (typeof getCurrentInstance !== 'undefined') {
  const instance = getCurrentInstance()
  if (instance) {
    // @ts-ignore
    instance.proxy.refreshData = refreshData
  }
}
</script>

<style lang="scss" scoped>
$primary: #5b7fff;
$primary-light: #e8edff;
$green: #2ed573;
$orange: #ff9f43;
$gray-50: #f7f8fc;
$gray-60: #eaecf0;
$gray-70: #8c8fa8;
$gray-80: #6b6f8a;
$gray-90: #3d405b;

.header {
  padding: $rpx-16 $rpx-24 $rpx-20;
  color: $color-white;

  .header-nav {
    @extend %flex-center;
    gap: $rpx-12;
    justify-content: flex-start;

    .title {
      @extend %font-size-lg;
      font-weight: 700;
      letter-spacing: 1px;
    }
  }

  .check-date {
    display: flex;
    gap: $rpx-10;
    align-items: center;
    justify-content: center;
    margin-top: $rpx-8;
    opacity: 0.95;
    @extend %font-size-sm;

    .date-nav-btn {
      @extend %flex-center;
      width: $rpx-28;
      height: $rpx-28;
      background: rgba(255, 255, 255, 0.18);
      border-radius: 50%;

      &.disabled {
        opacity: 0.35;
      }
    }

    .date-picker-trigger {
      display: flex;
      gap: $rpx-6;
      align-items: center;
      padding: $rpx-4 $rpx-8;
      background: rgba(255, 255, 255, 0.12);
      border-radius: $rpx-8;
    }
  }
}

.scroll-box {
  flex: 1;
  padding: $rpx-16;
  margin-top: -$rpx-8;
  overflow: scroll;
  background: $gray-50;
  border-radius: $rpx-20 $rpx-20 0 0;
}

// ===== 统计卡片 =====
.summary-card {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: $rpx-10;
  padding: $rpx-14;
  margin-bottom: $rpx-16;
  background: $color-white;
  border-radius: $rpx-16;
  box-shadow: 0 2px 12px rgba(91, 127, 255, 0.08);

  .summary-item {
    display: flex;
    gap: $rpx-10;
    align-items: center;
    padding: $rpx-10 $rpx-12;
    background: $gray-50;
    border-radius: $rpx-12;
    transition: all 0.2s;

    &:active {
      transform: scale(0.97);
    }

    .summary-icon {
      @extend %flex-center;
      flex-shrink: 0;
      width: $rpx-36;
      height: $rpx-36;
      border-radius: $rpx-10;

      &.total-icon {
        background: rgba(91, 127, 255, 0.12);
      }
      &.done-icon {
        background: rgba(46, 213, 115, 0.12);
      }
      &.pending-icon {
        background: rgba(255, 159, 67, 0.12);
      }
    }

    .summary-info {
      flex: 1;
      min-width: 0;

      .label {
        display: block;
        line-height: 1.3;
        color: $gray-70;
        @extend %font-size-xs;
      }

      .value {
        display: block;
        font-weight: 700;
        line-height: 1.4;
        color: $gray-90;
        @extend %font-size-lg;

        &.done {
          color: $green;
        }
        &.pending {
          color: $orange;
        }
      }
    }
  }

  .summary-rate {
    grid-column: 1 / -1;
    padding-top: $rpx-10;
    margin-top: $rpx-4;
    border-top: 1px solid $gray-60;

    .rate-bar {
      width: 100%;
      height: $rpx-6;
      overflow: hidden;
      background: $gray-60;
      border-radius: $rpx-3;

      .rate-fill {
        height: 100%;
        background: linear-gradient(90deg, #5b7fff, #7b93ff);
        border-radius: $rpx-3;
        transition: width 0.6s ease;
      }
    }

    .rate-text {
      display: block;
      margin-top: $rpx-6;
      font-weight: 500;
      color: $gray-80;
      text-align: right;
      @extend %font-size-sm;
    }
  }
}

// ===== 筛选标签 =====
.filter-tabs {
  display: flex;
  gap: $rpx-6;
  padding: $rpx-4;
  margin-bottom: $rpx-14;
  background: $color-white;
  border-radius: $rpx-14;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);

  .tab-item {
    position: relative;
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: center;
    padding: $rpx-10 $rpx-4;
    font-weight: 500;
    color: $gray-70;
    cursor: pointer;
    border-radius: $rpx-10;
    transition: all 0.3s;
    @extend %font-size-sm;

    .tab-label {
      position: relative;
      z-index: 1;
    }

    .tab-indicator {
      position: absolute;
      bottom: $rpx-4;
      left: 50%;
      width: $rpx-20;
      height: $rpx-3;
      background: $primary;
      border-radius: $rpx-2;
      transition: all 0.3s;
      transform: translateX(-50%);
    }

    &.active {
      font-weight: 600;
      color: $primary;
      background: $primary-light;
    }

    &:active:not(.active) {
      background: $gray-50;
    }
  }
}

// ===== 空状态 =====
.empty-state {
  display: flex;
  flex-direction: column;
  gap: $rpx-12;
  align-items: center;
  justify-content: center;
  padding: $rpx-60 $rpx-20;

  .empty-text {
    @extend %font-size-sm;
    color: $gray-70;
    text-align: center;
  }
}

// ===== 列表卡片 =====
.list-item {
  @extend %flex-column;
  gap: $rpx-6;
  padding: $rpx-16;
  margin-bottom: $rpx-12;
  background: $color-white;
  border: 1px solid transparent;
  border-radius: $rpx-16;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  transition: all 0.2s;

  &:active {
    border-color: $primary-light;
    box-shadow: 0 4px 16px rgba(91, 127, 255, 0.12);
    transform: scale(0.99);
  }

  .item-header {
    @extend %flex-between;
    gap: $rpx-8;
    margin-bottom: $rpx-2;

    .item-name-wrapper {
      display: flex;
      flex: 1;
      gap: $rpx-6;
      align-items: center;
      min-width: 0;

      .item-name {
        @extend %font-size-base;
        overflow: hidden;
        font-weight: 600;
        color: $gray-90;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }

    .item-status {
      display: flex;
      flex-shrink: 0;
      gap: $rpx-4;
      align-items: center;
      padding: $rpx-4 $rpx-10;
      font-weight: 500;
      border-radius: $rpx-12;
      @extend %font-size-xs;

      .status-dot {
        flex-shrink: 0;
        width: $rpx-6;
        height: $rpx-6;
        border-radius: 50%;
      }

      &.pending {
        color: $orange;
        background: rgba(255, 159, 67, 0.1);
        .status-dot {
          background: $orange;
        }
      }

      &.submitted {
        color: $green;
        background: rgba(46, 213, 115, 0.1);
        .status-dot {
          background: $green;
        }
      }
    }
  }

  .item-row {
    display: flex;
    gap: $rpx-6;
    align-items: center;

    .item-text {
      @extend %font-size-xs;
      overflow: hidden;
      color: $gray-70;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
}
</style>
