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
            <svg
              t="1761811460386"
              class="icon"
              viewBox="0 0 1024 1024"
              version="1.1"
              xmlns="http://www.w3.org/2000/svg"
              p-id="6987"
              width="100"
              height="100"
            >
              <path
                d="M274.06 417.364h436.158c11.935 0 21.663-9.719 21.663-21.718 0-11.99-9.719-21.663-21.663-21.663H274.06c-12.056 0-21.718 9.72-21.718 21.663s9.662 21.718 21.718 21.718z m0 0"
                p-id="6988"
                fill="#2c2c2c"
              ></path>
              <path
                d="M544.73 933.367H109.439V203.832h112.035c11.999 0 21.718-9.728 21.718-21.718 0-12-9.728-21.663-21.718-21.663H109.438c-23.934 0-43.38 19.447-43.38 43.38v729.48c0 23.878 19.446 43.324 43.38 43.324H545.54c23.105-7.224 22.09-34.183-0.81-43.268z m0 0M319.888 205.172h344.39c11.99 0 21.718-9.728 21.718-21.662s-9.728-21.718-21.718-21.718h-66.504c0.289-2.914 0.754-5.818 0.754-8.788 0-58.712-47.746-106.459-106.45-106.459-58.637 0-106.449 47.747-106.449 106.45 0 3.025 0.466 5.883 0.82 8.788h-66.56c-12 0-21.719 9.728-21.719 21.718 0 12 9.719 21.671 21.718 21.671z m172.19-115.246c34.826 0 63.014 28.3 63.014 63.069 0 3.09-0.698 5.883-1.108 8.788H430.238c-0.465-2.914-1.22-5.707-1.22-8.788 0-34.77 28.3-63.07 63.06-63.07z m0 0M918.174 203.832c-0.065-23.943-19.512-43.38-43.38-43.38h-110.35c-12 0-21.606 9.718-21.606 21.718 0 11.99 9.607 21.718 21.606 21.718h110.35v322.03c3.426 29.118 35.393 35.941 43.38 4.69V203.833z m0 0"
                p-id="6989"
                fill="#2c2c2c"
              ></path>
              <path
                d="M474.633 746.785H274.06c-12.056 0-21.718 9.783-21.718 21.727 0 11.934 9.672 21.718 21.718 21.718h200.573c11.32-1.862 20.592-10.044 20.797-21.718 0-13.591-12.046-20.294-20.797-21.727z m0 0M567.11 596.322c6.135-5.055 14.513-31.204-6.228-35.943H274.06c-12.056 0-21.718 9.784-21.718 21.728s9.672 21.718 21.718 21.718h280.566c2.449-1.117 2.588 0.652 12.484-7.503z m0 0M895.86 615.564c-40.038-40.039-93.267-62.092-149.904-62.092-56.627 0-109.866 22.053-149.895 62.092-40.048 40.038-62.092 93.267-62.092 149.895 0 56.627 22.044 109.866 62.092 149.904 40.038 40.038 93.268 62.092 149.895 62.092 56.627 0 109.857-22.054 149.904-62.092 40.039-40.038 62.092-93.268 62.092-149.904-0.01-56.618-22.063-109.848-62.092-149.895zM570.638 765.459c0-96.675 78.652-175.318 175.318-175.318 96.675 0 175.318 78.643 175.318 175.318 0 96.675-78.643 175.327-175.318 175.327-96.666 0-175.318-78.652-175.318-175.327m296.671-18.32H764.295V644.123c0-10.128-8.21-18.339-18.339-18.339-10.128 0-18.339 8.201-18.339 18.339v121.344c0 10.128 8.21 18.348 18.34 18.348h121.352c10.129 0 18.33-8.21 18.33-18.348 0-10.128-8.201-18.33-18.33-18.33z m0 0"
                p-id="6990"
                fill="#2c2c2c"
              ></path>
            </svg>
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
