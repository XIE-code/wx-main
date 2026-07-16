<template>
  <wrapper paddingType="top" :backgroundColor="COLOR_SECONDARY">
    <!-- 顶部导航 -->
    <view class="header">
      <view class="header-nav">
        <wd-icon name="arrow-left" @click="handleBack" :size="px2rpx(24)" color="white" />
        <view class="title">{{ title }}</view>
      </view>
    </view>

    <!-- 主要内容 -->
    <view class="scroll-box">
      <!-- 筛选标签 -->
      <view class="filter-tabs">
        <view
          v-for="tab in tabs"
          :key="tab.value"
          :class="['tab-item', activeStatus === tab.value ? 'active' : '']"
          @click="onStatusChange(tab.value)"
        >
          <text class="tab-label">{{ tab.label }}</text>
          <text v-if="activeStatus === tab.value" class="tab-indicator" />
        </view>
      </view>

      <!-- 加载状态 -->
      <wd-loading v-if="loading" />

      <!-- 空状态 -->
      <!-- 空状态 -->
      <view v-if="!loading && list.length === 0" class="empty-state">
        <wd-icon name="file" :size="px2rpx(48)" color="#D0D3E0" />
        <text class="empty-text">暂无数据</text>
      </view>

      <!-- 列表 -->
      <view class="list-item" v-for="item in list" :key="item.id" @click="goDetail(item.id)">
        <view class="item-header">
          <view class="item-name-wrapper">
            <wd-icon name="home" :size="px2rpx(16)" color="#5B7FFF" />
            <text class="item-name">{{ item.elevatorName }}</text>
          </view>
          <view :class="['item-status', item.status === 1 ? 'done' : 'pending']">
            <view class="status-dot" />
            <text>{{ item.statusText || (item.status === 1 ? '已完成' : '待处理') }}</text>
          </view>
        </view>

        <view v-if="item.deadline" class="item-deadline">
          <wd-icon name="time" :size="px2rpx(14)" color="#A4B0BE" />
          <text>截止：{{ item.deadline }}</text>
        </view>
      </view>

      <!-- 分页 -->
      <view v-if="total > pageSize" class="pagination-container">
        <wd-pagination
          v-model="currentPage"
          :total="total"
          :page-size="pageSize"
          @change="handlePageChange"
          show-icon
        />
      </view>
    </view>
  </wrapper>
</template>

<script lang="ts" setup>
import wrapper from '@/layouts/wrapper.vue'
import { px2rpx } from '@/utils/tools'
import { COLOR_SECONDARY } from '@/common/constant'
import { useSafetyList } from '../composables/useSafetyList'
import type { ISafetyListItem, SafetyOrderStatus } from '@/service/safety/type'
import { onShow } from '@dcloudio/uni-app'

const props = defineProps<{
  title: string
  detailPage: string
  fetchList: (params: {
    page?: number
    limit?: number | string
    status?: SafetyOrderStatus
  }) => Promise<{ list: ISafetyListItem[]; total: number }>
}>()

const tabs = [
  { label: '全部', value: '' as const },
  { label: '待处理', value: 0 as SafetyOrderStatus },
  { label: '已完成', value: 1 as SafetyOrderStatus },
]

const activeStatus = ref<SafetyOrderStatus | ''>('')

const {
  list,
  total,
  currentPage,
  pageSize,
  loading,
  loadList,
  handlePageChange,
  handleStatusChange,
} = useSafetyList(props.fetchList)

const onStatusChange = (val: SafetyOrderStatus | '') => {
  activeStatus.value = val
  handleStatusChange(val)
}

const handleBack = () => uni.navigateBack()

const goDetail = (id: number) => {
  uni.navigateTo({ url: `${props.detailPage}?id=${id}` })
}

onShow(() => loadList())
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
}

.scroll-box {
  flex: 1;
  padding: $rpx-16;
  margin-top: -$rpx-8;
  overflow: scroll;
  background: $gray-50;
  border-radius: $rpx-20 $rpx-20 0 0;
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
  gap: $rpx-8;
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

      &.done {
        color: $green;
        background: rgba(46, 213, 115, 0.1);
        .status-dot {
          background: $green;
        }
      }
    }
  }

  .item-deadline {
    display: flex;
    gap: $rpx-6;
    align-items: center;
    color: $gray-70;
    @extend %font-size-xs;
  }
}

// ===== 分页 =====
.pagination-container {
  padding: $rpx-8 0;
}
</style>
