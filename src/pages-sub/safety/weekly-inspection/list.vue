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
    <view class="header">
      <view class="header-nav">
        <wd-icon name="arrow-left" @click="handleBack" :size="px2rpx(24)" color="white" />
        <view class="title">周排查</view>
        <view class="header-placeholder" />
      </view>
      <view class="toolbar-row">
        <view class="year-switcher">
          <view class="year-btn" @click="changeYear(-1)">
            <wd-icon name="arrow-left" :size="px2rpx(16)" color="white" />
          </view>
          <text class="year-text">{{ selectedYear }}年</text>
          <view
            class="year-btn"
            :class="{ disabled: selectedYear >= currentYear }"
            @click="changeYear(1)"
          >
            <wd-icon
              name="arrow-right"
              :size="px2rpx(16)"
              :color="selectedYear >= currentYear ? 'rgba(255,255,255,0.4)' : 'white'"
            />
          </view>
        </view>
        <view class="create-btn" @click="goCreate">
          <wd-icon name="add" :size="px2rpx(14)" color="white" />
          <text>新建周排查报告</text>
        </view>
      </view>
    </view>

    <view class="scroll-box">
      <view class="summary-card">
        <view class="summary-item">
          <text class="label">报告总数</text>
          <text class="value">{{ summary.total }}</text>
        </view>
        <view class="summary-item">
          <text class="label">草稿</text>
          <text class="value draft">{{ summary.draft }}</text>
        </view>
        <view class="summary-item">
          <text class="label">已提交</text>
          <text class="value done">{{ summary.submitted }}</text>
        </view>
        <view class="summary-item">
          <text class="label">已归档</text>
          <text class="value archived">{{ summary.archived }}</text>
        </view>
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

      <wd-loading v-if="loading" />

      <wd-status-tip v-else-if="filteredList.length === 0" type="content" tip="暂无数据" />

      <view class="list-item" v-for="item in filteredList" :key="item.id" @click="goDetail(item)">
        <view class="item-top">
          <text class="item-name">{{ item.villageName || '—' }}</text>
          <text :class="['item-status', statusClass(item.status)]">
            {{ WEEKLY_REPORT_STATUS_TEXT[item.status] }}
          </text>
        </view>
        <view class="item-sub">报告编号：{{ item.reportNo || '—' }}</view>
        <view class="item-sub">
          第{{ item.weekNo }}周（{{ item.weekStart }} ~ {{ item.weekEnd }}）
        </view>
        <view class="stats-row">
          <text class="stat">电梯 {{ item.elevatorTotal ?? 0 }}</text>
          <text class="stat normal">正常 {{ item.normalCount ?? 0 }}</text>
          <text class="stat hazard">隐患 {{ item.hazardCount ?? 0 }}</text>
          <text class="stat stopped">停运 {{ item.stoppedCount ?? 0 }}</text>
        </view>
        <view v-if="item.hazardTotal" class="item-sub hazard-tip">
          未闭环隐患 {{ item.hazardTotal }}（重大 {{ item.majorHazardCount ?? 0 }} / 一般
          {{ item.generalHazardCount ?? 0 }}）
        </view>
        <view v-if="item.summary" class="item-summary">{{ item.summary }}</view>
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
  if (status === 1) return 'done'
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
.header {
  padding: $rpx-16 $rpx-24;
  color: $color-white;

  .header-nav {
    @extend %flex-between;
    gap: $rpx-12;

    .title {
      flex: 1;
      @extend %font-size-lg;
      font-weight: 600;
      text-align: center;
    }

    .header-placeholder {
      flex-shrink: 0;
      width: $rpx-24;
    }
  }

  .toolbar-row {
    @extend %flex-between;
    gap: $rpx-12;
    margin-top: $rpx-12;
  }

  .year-switcher {
    @extend %flex-center;
    gap: $rpx-8;
    padding: $rpx-4 $rpx-8;
    background: rgba(255, 255, 255, 0.15);
    border-radius: $rpx-20;

    .year-btn {
      @extend %flex-center;
      width: $rpx-28;
      height: $rpx-28;

      &.disabled {
        pointer-events: none;
      }
    }

    .year-text {
      @extend %font-size-sm;
      min-width: $rpx-64;
      font-weight: 500;
      text-align: center;
    }
  }

  .create-btn {
    @extend %flex-center;
    flex-shrink: 0;
    gap: $rpx-4;
    padding: $rpx-8 $rpx-16;
    @extend %font-size-sm;
    font-weight: 500;
    color: $color-white;
    background: rgba(255, 255, 255, 0.2);
    border: $rpx-1 solid rgba(255, 255, 255, 0.5);
    border-radius: $rpx-20;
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

      &.draft {
        color: $color-primary;
      }

      &.archived {
        color: $color-gray-90;
      }
    }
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

      &.draft {
        color: $color-primary;
      }

      &.done {
        color: $color-green;
      }

      &.archived {
        color: $color-gray-90;
      }
    }
  }

  .item-sub {
    @extend %font-size-sm;
    color: $color-gray-70;

    &.hazard-tip {
      color: $color-secondary;
    }
  }

  .stats-row {
    @extend %flex-center;
    flex-wrap: wrap;
    gap: $rpx-12;
    margin-top: $rpx-4;

    .stat {
      @extend %font-size-sm;
      color: $color-gray-90;

      &.normal {
        color: $color-green;
      }

      &.hazard {
        color: $color-secondary;
      }

      &.stopped {
        color: $color-primary;
      }
    }
  }

  .item-summary {
    @extend %font-size-sm;
    display: -webkit-box;
    padding-top: $rpx-8;
    margin-top: $rpx-4;
    overflow: hidden;
    color: $color-gray-70;
    border-top: $rpx-1 solid $color-border;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
  }
}
</style>
