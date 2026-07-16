<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '周排查',
  },
}
</route>

<template>
  <wrapper paddingType="top" :backgroundColor="COLOR_SECONDARY">
    <!-- 顶部导航区域 -->
    <view class="header">
      <view class="header-nav">
        <wd-icon name="arrow-left" @click="handleBack" :size="px2rpx(24)" color="white" />
        <view class="title">周排查</view>
        <view class="header-placeholder" />
      </view>

      <!-- 工具栏 -->
      <view class="toolbar-row">
        <view class="year-switcher">
          <view class="year-btn" @click="changeYear(-1)">
            <wd-icon name="arrow-left" :size="px2rpx(14)" color="white" />
          </view>
          <text class="year-text">{{ selectedYear }}年</text>
          <view
            class="year-btn"
            :class="{ disabled: selectedYear >= currentYear }"
            @click="changeYear(1)"
          >
            <wd-icon
              name="arrow-right"
              :size="px2rpx(14)"
              :color="selectedYear >= currentYear ? 'rgba(255,255,255,0.3)' : 'white'"
            />
          </view>
        </view>
        <view class="create-btn" @click="goCreate">
          <wd-icon name="add" :size="px2rpx(16)" color="white" />
          <text>新建报告</text>
        </view>
      </view>
    </view>

    <!-- 主要内容区域 -->
    <view class="scroll-box">
      <!-- 统计卡片 -->
      <view class="summary-card">
        <view class="summary-item">
          <view class="summary-icon total-icon">
            <wd-icon name="file" :size="px2rpx(20)" color="#5B7FFF" />
          </view>
          <view class="summary-info">
            <text class="label">报告总数</text>
            <text class="value">{{ summary.total }}</text>
          </view>
        </view>
        <view class="summary-item">
          <view class="summary-icon draft-icon">
            <wd-icon name="edit" :size="px2rpx(20)" color="#FF9F43" />
          </view>
          <view class="summary-info">
            <text class="label">草稿</text>
            <text class="value draft">{{ summary.draft }}</text>
          </view>
        </view>
        <view class="summary-item">
          <view class="summary-icon submitted-icon">
            <wd-icon name="check-circle" :size="px2rpx(20)" color="#2ED573" />
          </view>
          <view class="summary-info">
            <text class="label">已提交</text>
            <text class="value submitted">{{ summary.submitted }}</text>
          </view>
        </view>
        <view class="summary-item">
          <view class="summary-icon archived-icon">
            <wd-icon name="folder" :size="px2rpx(20)" color="#A4B0BE" />
          </view>
          <view class="summary-info">
            <text class="label">已归档</text>
            <text class="value archived">{{ summary.archived }}</text>
          </view>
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
      <wd-status-tip v-else-if="filteredList.length === 0" type="content" tip="暂无数据" />

      <!-- 报告列表 -->
      <view class="list-item" v-for="item in filteredList" :key="item.id" @click="goDetail(item)">
        <!-- 顶部：名称 + 状态 -->
        <view class="item-header">
          <view class="item-name-wrapper">
            <wd-icon name="home" :size="px2rpx(16)" color="#5B7FFF" />
            <text class="item-name">{{ item.villageName || '未命名' }}</text>
          </view>
          <view :class="['item-status', statusClass(item.status)]">
            <view class="status-dot" />
            <text>{{ WEEKLY_REPORT_STATUS_TEXT[item.status] }}</text>
          </view>
        </view>

        <!-- 报告编号 -->
        <view class="item-row">
          <wd-icon name="tag" :size="px2rpx(14)" color="#A4B0BE" />
          <text class="item-text">编号：{{ item.reportNo || '—' }}</text>
        </view>

        <!-- 周次信息 -->
        <view class="item-row">
          <wd-icon name="calendar" :size="px2rpx(14)" color="#A4B0BE" />
          <text class="item-text">
            第{{ item.weekNo }}周（{{ item.weekStart }} ~ {{ item.weekEnd }}）
          </text>
        </view>

        <!-- 电梯统计数据 -->
        <view class="stats-row">
          <view class="stat-item">
            <wd-icon name="data-board" :size="px2rpx(14)" color="#A4B0BE" />
            <text class="stat-text">电梯 {{ item.elevatorTotal ?? 0 }}</text>
          </view>
          <view class="stat-item normal">
            <view class="stat-dot green" />
            <text class="stat-text">正常 {{ item.normalCount ?? 0 }}</text>
          </view>
          <view class="stat-item hazard">
            <view class="stat-dot orange" />
            <text class="stat-text">隐患 {{ item.hazardCount ?? 0 }}</text>
          </view>
          <view class="stat-item stopped">
            <view class="stat-dot red" />
            <text class="stat-text">停运 {{ item.stoppedCount ?? 0 }}</text>
          </view>
        </view>

        <!-- 隐患信息 -->
        <view v-if="item.hazardTotal" class="hazard-tip">
          <wd-icon name="warning" :size="px2rpx(14)" color="#FF6B6B" />
          <text class="hazard-text">
            未闭环隐患 {{ item.hazardTotal }}
            <text class="hazard-sub">
              （重大 {{ item.majorHazardCount ?? 0 }} / 一般 {{ item.generalHazardCount ?? 0 }}）
            </text>
          </text>
        </view>

        <!-- 摘要 -->
        <view v-if="item.summary" class="item-summary">
          <text class="summary-text">{{ item.summary }}</text>
        </view>
      </view>
    </view>
  </wrapper>
</template>

<script lang="ts" setup>
import wrapper from '@/layouts/wrapper.vue'
import { px2rpx } from '@/utils/tools'
import { COLOR_SECONDARY } from '@/common/constant'
import { postWeeklyInspectionList } from '@/service/safety/weekly-inspection'
import type { IWeeklyReportListItem, WeeklyReportStatus } from '@/service/safety/type'
import { WEEKLY_REPORT_STATUS_TEXT } from '@/service/safety/type'
import { safetyWeeklyInspectionCreatePage, safetyWeeklyInspectionDetailPage } from '@/common/pages'
import { onShow } from '@dcloudio/uni-app'

const tabs = [
  { label: '全部', value: 'all' as const },
  { label: '草稿', value: 0 as WeeklyReportStatus },
  { label: '已提交', value: 1 as WeeklyReportStatus },
  { label: '已归档', value: 2 as WeeklyReportStatus },
]

type FilterValue = 'all' | WeeklyReportStatus

const currentYear = new Date().getFullYear()
const loading = ref(false)
const selectedYear = ref(currentYear)
const activeFilter = ref<FilterValue>('all')
const reportList = ref<IWeeklyReportListItem[]>([])

const summary = computed(() => {
  const list = reportList.value
  return {
    total: list.length,
    draft: list.filter((item) => item.status === 0).length,
    submitted: list.filter((item) => item.status === 1).length,
    archived: list.filter((item) => item.status === 2).length,
  }
})

const filteredList = computed(() => {
  if (activeFilter.value === 'all') return reportList.value
  return reportList.value.filter((item) => item.status === activeFilter.value)
})

const statusClass = (status: WeeklyReportStatus) => {
  if (status === 1) return 'submitted'
  if (status === 2) return 'archived'
  return 'draft'
}

const loadList = async () => {
  loading.value = true
  try {
    const res = await postWeeklyInspectionList({ year: selectedYear.value })
    reportList.value = res.list || []
  } catch {
    reportList.value = []
  } finally {
    loading.value = false
  }
}

const changeYear = (delta: number) => {
  const next = selectedYear.value + delta
  if (next > currentYear) return
  selectedYear.value = next
  loadList()
}

const handleBack = () => uni.navigateBack()

const goCreate = () => {
  uni.navigateTo({ url: safetyWeeklyInspectionCreatePage })
}

const goDetail = (item: IWeeklyReportListItem) => {
  uni.navigateTo({ url: `${safetyWeeklyInspectionDetailPage}?id=${item.id}` })
}

onShow(() => loadList())
</script>

<style lang="scss" scoped>
// ===== 颜色变量 =====
$primary: #5b7fff;
$primary-light: #e8edff;
$primary-dark: #4a6ae0;
$orange: #ff9f43;
$green: #2ed573;
$red: #ff6b6b;
$gray-50: #f7f8fc;
$gray-60: #eaecf0;
$gray-70: #8c8fa8;
$gray-80: #6b6f8a;
$gray-90: #3d405b;

// ===== 顶部导航 =====
.header {
  padding: $rpx-20 $rpx-24 $rpx-16;
  color: $color-white;

  .header-nav {
    @extend %flex-between;
    gap: $rpx-12;

    .title {
      flex: 1;
      @extend %font-size-lg;
      font-weight: 700;
      text-align: center;
      letter-spacing: 2px;
    }

    .header-placeholder {
      flex-shrink: 0;
      width: $rpx-24;
    }
  }

  .toolbar-row {
    @extend %flex-between;
    gap: $rpx-12;
    margin-top: $rpx-16;
  }

  .year-switcher {
    @extend %flex-center;
    gap: $rpx-6;
    padding: $rpx-6 $rpx-12;
    background: rgba(255, 255, 255, 0.2);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.1);
    border-radius: $rpx-24;

    .year-btn {
      @extend %flex-center;
      width: $rpx-32;
      height: $rpx-32;
      border-radius: 50%;
      transition: all 0.2s;

      &:active:not(.disabled) {
        background: rgba(255, 255, 255, 0.2);
        transform: scale(0.92);
      }

      &.disabled {
        pointer-events: none;
        opacity: 0.5;
      }
    }

    .year-text {
      @extend %font-size-sm;
      min-width: $rpx-72;
      font-weight: 600;
      text-align: center;
      letter-spacing: 0.5px;
    }
  }

  .create-btn {
    @extend %flex-center;
    flex-shrink: 0;
    gap: $rpx-6;
    padding: $rpx-10 $rpx-20;
    font-weight: 600;
    color: $color-white;
    background: rgba(255, 255, 255, 0.25);
    backdrop-filter: blur(10px);
    border: 1px solid rgba(255, 255, 255, 0.4);
    border-radius: $rpx-24;
    transition: all 0.2s;
    @extend %font-size-sm;

    &:active {
      background: rgba(255, 255, 255, 0.35);
      transform: scale(0.95);
    }
  }
}

// ===== 滚动内容区 =====
.scroll-box {
  flex: 1;
  padding: $rpx-16 $rpx-16 0;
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
      &.draft-icon {
        background: rgba(255, 159, 67, 0.12);
      }
      &.submitted-icon {
        background: rgba(46, 213, 115, 0.12);
      }
      &.archived-icon {
        background: rgba(164, 176, 190, 0.15);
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

        &.draft {
          color: $orange;
        }
        &.submitted {
          color: $green;
        }
        &.archived {
          color: $gray-70;
        }
      }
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

  // 顶部：名称 + 状态
  .item-header {
    @extend %flex-between;
    gap: $rpx-8;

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

      &.draft {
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

      &.archived {
        color: $gray-70;
        background: rgba(164, 176, 190, 0.12);
        .status-dot {
          background: $gray-70;
        }
      }
    }
  }

  // 行信息
  .item-row {
    display: flex;
    gap: $rpx-6;
    align-items: center;

    .item-text {
      @extend %font-size-xs;
      overflow: hidden;
      color: $gray-70;
      text-overflow: ellipsis;
      word-break: break-all;
      white-space: nowrap;
    }
  }

  // 统计数据行
  .stats-row {
    display: flex;
    flex-wrap: wrap;
    gap: $rpx-8;
    margin-top: $rpx-2;

    .stat-item {
      display: flex;
      gap: $rpx-4;
      align-items: center;
      padding: $rpx-4 $rpx-10;
      color: $gray-70;
      background: $gray-50;
      border-radius: $rpx-10;
      @extend %font-size-xs;

      .stat-dot {
        flex-shrink: 0;
        width: $rpx-6;
        height: $rpx-6;
        border-radius: 50%;

        &.green {
          background: $green;
        }
        &.orange {
          background: $orange;
        }
        &.red {
          background: $red;
        }
      }

      .stat-text {
        white-space: nowrap;
      }

      &.normal .stat-text {
        color: $green;
      }
      &.hazard .stat-text {
        color: $orange;
      }
      &.stopped .stat-text {
        color: $red;
      }
    }
  }

  // 隐患提示
  .hazard-tip {
    display: flex;
    gap: $rpx-6;
    align-items: flex-start;
    padding: $rpx-8 $rpx-10;
    background: rgba(255, 107, 107, 0.06);
    border-left: 2px solid $red;
    border-radius: $rpx-8;

    .hazard-text {
      @extend %font-size-xs;
      line-height: 1.5;
      color: $red;
      word-break: break-all;

      .hazard-sub {
        color: rgba(255, 107, 107, 0.7);
      }
    }
  }

  // 摘要
  .item-summary {
    padding-top: $rpx-8;
    margin-top: $rpx-4;
    border-top: 1px solid $gray-60;

    .summary-text {
      @extend %font-size-xs;
      display: -webkit-box;
      overflow: hidden;
      line-height: 1.6;
      color: $gray-80;
      word-break: break-all;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }
  }
}

// ===== 空状态覆盖 =====
:deep(.wd-status-tip) {
  padding: $rpx-40 0;
}
</style>
