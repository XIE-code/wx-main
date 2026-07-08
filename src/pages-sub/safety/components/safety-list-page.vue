<template>
  <wrapper paddingType="top" :backgroundColor="COLOR_SECONDARY">
    <view class="header">
      <view class="header-nav">
        <wd-icon name="arrow-left" @click="handleBack" :size="px2rpx(24)" color="white" />
        <view class="title">{{ title }}</view>
      </view>
    </view>

    <view class="scroll-box">
      <view class="filter-tabs">
        <view
          v-for="tab in tabs"
          :key="tab.value"
          :class="['tab-item', activeStatus === tab.value ? 'active' : '']"
          @click="onStatusChange(tab.value)"
        >
          {{ tab.label }}
        </view>
      </view>

      <wd-status-tip v-if="!loading && list.length === 0" type="content" tip="暂无数据" />

      <view class="list-item" v-for="item in list" :key="item.id" @click="goDetail(item.id)">
        <view class="item-top">
          <text class="item-name">{{ item.elevatorName }}</text>
          <text :class="['item-status', item.status === 1 ? 'done' : 'pending']">
            {{ item.statusText || (item.status === 1 ? '已完成' : '待处理') }}
          </text>
        </view>
        <view v-if="item.deadline" class="item-deadline">截止：{{ item.deadline }}</view>
      </view>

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
}

.scroll-box {
  flex: 1;
  padding: $rpx-16;
  overflow: scroll;
  background: #f5f5f5;
  border-radius: $rpx-16 $rpx-16 0 0;
}

.filter-tabs {
  @extend %flex-center;
  gap: $rpx-12;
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
  gap: $rpx-8;
  padding: $rpx-16;
  margin-bottom: $rpx-12;
  background: $color-white;
  border-radius: $rpx-8;

  .item-top {
    @extend %flex-between;

    .item-name {
      @extend %font-size-base;
      font-weight: 600;
    }

    .item-status {
      @extend %font-size-sm;

      &.pending {
        color: $color-secondary;
      }

      &.done {
        color: $color-green;
      }
    }
  }

  .item-deadline {
    @extend %font-size-sm;
    color: $color-gray-70;
  }
}

.pagination-container {
  margin-top: $rpx-16;
}
</style>
