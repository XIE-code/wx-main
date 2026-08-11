<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '电梯维修单',
  },
}
</route>

<template>
  <wrapper paddingType="top" :backgroundColor="COLOR_SECONDARY">
    <view class="header">
      <view class="header-nav">
        <wd-icon name="arrow-left" @click="handleClickBack" :size="px2rpx(24)" color="white" />
        <view class="title">电梯维修单</view>
      </view>
    </view>

    <!-- 内容区域 -->
    <view class="scroll-box">
      <view class="container">
        <template v-if="repairList.length > 0">
          <!-- 静态维修单列表 -->
          <view class="repair-item" v-for="(item, index) in repairList" :key="index">
            <text class="repair-title">{{ item.elevatorName }}</text>
            <button class="view-btn" @click="handleClickDetails(item.id)">查看</button>
          </view>

          <!-- 分页组件 -->
          <view class="pagination-container">
            <wd-pagination
              v-model="currentPage"
              :total="total"
              :page-size="pageSize"
              @change="handlePageChange"
              show-icon
              show-message
            />
          </view>
        </template>
        <template v-else>
          <view class="no-data-placeholder">
            <!-- 使用 wot-ui 的 Icon 组件 -->
            <wd-icon name="empty-box" size="100px" color="#2c2c2c" />
            <text class="placeholder-text">暂无维修单</text>
          </view>
        </template>
      </view>
    </view>
  </wrapper>
</template>

<script lang="ts" setup>
import wrapper from '@/layouts/wrapper.vue'
import { useSystemStore } from '@/store'
import { px2rpx } from '@/utils/tools'
import { COLOR_SECONDARY } from '@/common/constant'
import { getLiftReportList } from '@/pages-sub/service/lift/lift'
import { ref, watch } from 'vue'

function handleClickBack() {
  uni.navigateBack()
}

// 分页参数
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

const repairList = ref([])
const fetchLiftReportList = async () => {
  const res = await getLiftReportList({
    page: currentPage.value, // 页码
    limit: String(pageSize.value), // 每页数量
  })
  repairList.value = res.list || []
  total.value = res.total || 0
  console.log(res)
}
fetchLiftReportList()

// 监听页码变化，自动刷新列表
watch(currentPage, (newPage, oldPage) => {
  fetchLiftReportList()
})
// 分页切换
const handlePageChange = (page: number) => {
  currentPage.value = page
}

const handleClickDetails = (id: string) => {
  uni.navigateTo({
    url: '/pages-sub/repair/details?id=' + id,
  })
}
</script>

<style lang="scss" scoped>
.header {
  @extend %flex-column;
  gap: 10rpx;
  padding: 0 24rpx 10rpx;

  .header-nav {
    @extend %flex-center;
    gap: 16rpx;
    justify-content: flex-start;
    height: 82rpx;
    background: $color-secondary;

    .title {
      @extend %font-size-xl;
      color: $color-white;
    }
  }

  .search-bar {
    @extend %flex-center;
    height: 40rpx;
    padding: 8rpx 12rpx;
    background: $color-white;
    border: 1rpx solid $color-border;
    border-radius: 20rpx;

    .search-input {
      flex-grow: 1;
      height: 24rpx;
    }

    .search-btn {
      @extend %btn-reset;
      @extend %flex-center;
      flex-shrink: 0;
      width: 24rpx;
      height: 24rpx;
      background: $color-primary;
      border-radius: 8rpx;
    }
  }
}

.scroll-box {
  flex-grow: 1;
  .container {
    @extend %flex-column;
    height: 100%;
    overflow: scroll;
    background: $color-white;
    padding-bottom: 200rpx;
    border-radius: 20rpx 20rpx 0 0;
    justify-content: flex-start;
  }
}

.add-elevator-btn-container {
  position: fixed;
  bottom: 0;
  left: 0;

  right: 0;
  padding: 16rpx;
  display: flex;
  justify-content: center;
  background-color: white;
  box-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.1);
}

.add-elevator-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  width: 80%;
  height: 48rpx;
  background-color: $color-secondary;
  color: white;
  border-radius: 24rpx;
  font-size: 16rpx;
  border: none;
}

.repair-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx;
  margin-bottom: 16rpx;
  background-color: #fff;
  border: 1rpx solid #eee;
  border-radius: 12rpx;
  box-shadow: 0 2rpx 6rpx rgba(0, 0, 0, 0.05);
}

.repair-title {
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
  position: relative;
  padding-left: 16rpx;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 8rpx;
    height: 8rpx;
    background-color: $color-secondary;
    border-radius: 2rpx;
  }
}

.view-btn {
  padding: 8rpx 20rpx;
  font-size: 24rpx;
  background-color: $color-secondary;
  color: #fff;
  border: none;
  border-radius: 8rpx;
  transition: background 0.3s;

  &:active {
    background-color: darken($color-secondary, 10%);
  }
}

.no-data-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  color: #999;
  font-size: 20px;
}

.placeholder-text {
  /* 提示文字样式 */
  margin: 0;
  padding: 0;
  line-height: 1.4;
}
</style>
