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
        <!-- 搜索/筛选栏（可选） -->
        <view class="filter-bar" v-if="repairList.length > 0">
          <text class="filter-total">共 {{ total }} 条维修单</text>
        </view>

        <template v-if="repairList.length > 0">
          <!-- 维修单列表 -->
          <view
            class="repair-item"
            v-for="(item, index) in repairList"
            :key="index"
            @click="handleClickDetails(item.id)"
          >
            <!-- 状态标签 -->
            <view class="repair-header">
              <text class="repair-title">{{ item.elevatorName || '未命名电梯' }}</text>
              <view class="status-tag" :class="getStatusClass(item.status)">
                {{ getStatusText(item.status) }}
              </view>
            </view>

            <!-- 申请人信息 -->
            <view class="repair-info-row">
              <wd-icon name="user" size="14" color="#86909c" />
              <text class="repair-info-label">申请人：</text>
              <text class="repair-info-value">
                {{ item.applyRealname || item.realname || '未知' }}
              </text>
            </view>

            <!-- 故障说明 -->
            <view class="repair-info-row repair-desc-row">
              <wd-icon name="edit" size="14" color="#86909c" />
              <text class="repair-info-label">故障说明：</text>
              <text class="repair-info-value repair-desc">
                {{ item.faultDesc || item.reason || '暂无描述' }}
              </text>
            </view>

            <!-- 申请时间 -->
            <view class="repair-info-row">
              <wd-icon name="time" size="14" color="#86909c" />
              <text class="repair-info-label">申请时间：</text>
              <text class="repair-info-value">
                {{ formatTime(item.updateTime || item.createTime) }}
              </text>
            </view>

            <!-- 操作按钮 -->
            <view class="repair-footer">
              <button class="view-btn" @click.stop="handleClickDetails(item.id)">查看详情</button>
            </view>
          </view>

          <!-- 列表底部占位，防止内容被固定分页遮挡 -->
          <view class="list-bottom-placeholder"></view>
        </template>

        <template v-else>
          <view class="no-data-placeholder">
            <wd-icon name="empty-box" size="100px" color="#2c2c2c" />
            <text class="placeholder-text">暂无维修单</text>
          </view>
        </template>
      </view>
    </view>

    <!-- ========== 固定底部分页（一行紧凑 + 浅蓝色背景） ========== -->
    <view class="fixed-pagination" v-if="repairList.length > 0">
      <view class="pagination-wrapper">
        <text class="pagination-info">第 {{ currentPage }}/{{ totalPages }} 页</text>
        <wd-pagination
          v-model="currentPage"
          :total="total"
          :page-size="pageSize"
          @change="handlePageChange"
          show-icon
          custom-class="custom-pagination"
        />
        <text class="pagination-total">{{ total }}条</text>
      </view>
    </view>
  </wrapper>
</template>

<script lang="ts" setup>
import wrapper from '@/layouts/wrapper.vue'
import { px2rpx } from '@/utils/tools'
import { COLOR_SECONDARY } from '@/common/constant'
import { getLiftReportList } from '@/pages-sub/service/lift/lift'
import { ref, watch, onMounted, computed } from 'vue'
import dayjs from 'dayjs'

// ==================== 工具函数 ====================
function handleClickBack() {
  uni.navigateBack()
}

// 格式化时间
const formatTime = (timestamp: string | number | undefined) => {
  if (!timestamp) return '-'
  // 如果是数字且长度小于10，视为秒级时间戳
  if (typeof timestamp === 'number' && timestamp.toString().length <= 10) {
    return dayjs.unix(timestamp).format('YYYY-MM-DD HH:mm')
  }
  // 否则按普通日期处理
  return dayjs(timestamp).format('YYYY-MM-DD HH:mm')
}

// 获取状态文本
const getStatusText = (status: number) => {
  const statusMap: Record<number, string> = {
    0: '待审核',
    1: '审核中',
    2: '待报价',
    3: '报价中',
    4: '待确认',
    5: '待配件',
    6: '待安装',
    7: '待结案',
    8: '已结案',
  }
  return statusMap[status] || `状态${status}`
}

// 获取状态样式
const getStatusClass = (status: number) => {
  const classMap: Record<number, string> = {
    0: 'status-pending',
    1: 'status-processing',
    2: 'status-quote',
    3: 'status-quote',
    4: 'status-confirm',
    5: 'status-parts',
    6: 'status-install',
    7: 'status-closing',
    8: 'status-done',
  }
  return classMap[status] || 'status-default'
}

// ==================== 分页参数 ====================
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// ==================== 数据 ====================
const repairList = ref<any[]>([])

// 计算总页数
const totalPages = computed(() => {
  return Math.ceil(total.value / pageSize.value) || 1
})

// ==================== 获取列表 ====================
const fetchLiftReportList = async () => {
  try {
    const res = await getLiftReportList({
      page: currentPage.value,
      limit: String(pageSize.value),
    })
    repairList.value = res.list || []
    total.value = res.total || 0
    console.log('📋 维修单列表:', res)
  } catch (error) {
    console.error('获取维修单列表失败:', error)
    uni.showToast({
      title: '获取数据失败',
      icon: 'none',
    })
  }
}

// ==================== 监听页码变化 ====================
watch(currentPage, () => {
  fetchLiftReportList()
})

// ==================== 分页切换 ====================
const handlePageChange = (page: number) => {
  currentPage.value = page
}

// ==================== 查看详情 ====================
const handleClickDetails = (id: string | number) => {
  if (!id) {
    uni.showToast({ title: '缺少维修单ID', icon: 'none' })
    return
  }
  uni.navigateTo({
    url: `/pages-sub/repair/details?id=${id}`,
  })
}

// ==================== 生命周期 ====================
onMounted(() => {
  fetchLiftReportList()
})
</script>

<style lang="scss" scoped>
// ==================== 基础变量 ====================
$color-primary: #4080ff;
$color-secondary: #ffb017;
$color-white: #ffffff;
$color-border: #e5e6eb;
$color-text-main: #1d2129;
$color-text-aux: #4e5969;
$color-text-light: #86909c;

$rpx-8: 8rpx;
$rpx-12: 12rpx;
$rpx-16: 16rpx;
$rpx-20: 20rpx;
$rpx-24: 24rpx;

%flex-center {
  display: flex;
  align-items: center;
}

%flex-column {
  display: flex;
  flex-direction: column;
}

// ==================== 导航栏 ====================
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
      font-size: 28rpx;
      color: $color-white;
      font-weight: 600;
    }
  }
}

// ==================== 滚动容器 ====================
.scroll-box {
  flex-grow: 1;
  padding-bottom: 80rpx; // 为固定分页留出空间

  .container {
    @extend %flex-column;
    height: 100%;
    overflow-y: auto;
    padding: 20rpx 24rpx 20rpx;
    background: #f5f7fa;
    gap: 16rpx;
    border-radius: 20rpx 20rpx 0 0;
  }
}

// ==================== 列表底部占位 ====================
.list-bottom-placeholder {
  height: 10rpx;
  flex-shrink: 0;
}

// ==================== 筛选栏 ====================
.filter-bar {
  display: flex;
  justify-content: flex-end;
  padding: 8rpx 4rpx;

  .filter-total {
    font-size: 24rpx;
    color: $color-text-light;
  }
}

// ==================== 维修单卡片 ====================
.repair-item {
  background: #ffffff;
  border-radius: 16rpx;
  padding: 24rpx 24rpx 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.06);
  border: 1rpx solid #f0f0f0;
  transition: all 0.3s ease;

  &:active {
    transform: scale(0.98);
    background: #fafafa;
  }

  // ===== 头部：标题 + 状态 =====
  .repair-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16rpx;
    padding-bottom: 12rpx;
    border-bottom: 1rpx solid #f5f5f5;

    .repair-title {
      font-size: 30rpx;
      font-weight: 600;
      color: $color-text-main;
      position: relative;
      padding-left: 16rpx;
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;

      &::before {
        content: '';
        position: absolute;
        left: 0;
        top: 50%;
        transform: translateY(-50%);
        width: 6rpx;
        height: 28rpx;
        background: $color-secondary;
        border-radius: 4rpx;
      }
    }

    .status-tag {
      padding: 4rpx 16rpx;
      border-radius: 20rpx;
      font-size: 22rpx;
      font-weight: 500;
      flex-shrink: 0;
      white-space: nowrap;

      &.status-pending {
        background: #fff7e6;
        color: #fa8c16;
      }
      &.status-processing {
        background: #e6f7ff;
        color: #1890ff;
      }
      &.status-quote {
        background: #f9f0ff;
        color: #722ed1;
      }
      &.status-confirm {
        background: #fff7e6;
        color: #fa8c16;
      }
      &.status-parts {
        background: #e6fffb;
        color: #13c2c2;
      }
      &.status-install {
        background: #e6f7ff;
        color: #1890ff;
      }
      &.status-closing {
        background: #f6ffed;
        color: #52c41a;
      }
      &.status-done {
        background: #f6ffed;
        color: #52c41a;
      }
      &.status-default {
        background: #f5f5f5;
        color: #8c8c8c;
      }
    }
  }

  // ===== 信息行 =====
  .repair-info-row {
    display: flex;
    align-items: flex-start;
    padding: 6rpx 0;
    font-size: 26rpx;
    color: $color-text-aux;
    line-height: 1.6;

    .repair-info-label {
      flex-shrink: 0;
      color: $color-text-light;
      margin-left: 4rpx;
    }

    .repair-info-value {
      flex: 1;
      color: $color-text-main;
      word-break: break-all;
    }

    // 故障说明特殊处理 - 支持多行
    &.repair-desc-row {
      .repair-desc {
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }
  }

  // ===== 底部操作 =====
  .repair-footer {
    display: flex;
    justify-content: flex-end;
    margin-top: 16rpx;
    padding-top: 12rpx;
    border-top: 1rpx solid #f5f5f5;

    .view-btn {
      padding: 10rpx 32rpx;
      font-size: 24rpx;
      font-weight: 500;
      color: #ffffff;
      background: linear-gradient(135deg, #ffb017, #f59e0b);
      border: none;
      border-radius: 20rpx;
      transition: all 0.3s ease;
      box-shadow: 0 4rpx 12rpx rgba(245, 158, 11, 0.3);

      &:active {
        opacity: 0.85;
        transform: scale(0.95);
      }
    }
  }
}

// ==================== 固定底部分页（一行紧凑 + 浅蓝色背景） ====================
.fixed-pagination {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 100;
  padding: 12rpx 16rpx 16rpx;
  background: #ebf5ff;

  .pagination-wrapper {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 6rpx 16rpx;
    background: rgba(255, 255, 255, 0.85);
    border-radius: 12rpx;
    box-shadow:
      0 -2rpx 12rpx rgba(64, 128, 255, 0.06),
      0 2rpx 8rpx rgba(64, 128, 255, 0.04);
    gap: 8rpx;
    min-height: 60rpx;
    border: 1rpx solid rgba(64, 128, 255, 0.1);

    .pagination-info {
      font-size: 22rpx;
      color: #4e5969;
      font-weight: 500;
      flex-shrink: 0;
      white-space: nowrap;
    }

    .pagination-total {
      font-size: 20rpx;
      color: #86909c;
      flex-shrink: 0;
      white-space: nowrap;
    }

    :deep(.custom-pagination) {
      flex: 1;
      min-width: 0;

      .wd-pagination {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 4rpx;

        .wd-pagination__btn {
          width: 48rpx;
          height: 42rpx;
          border-radius: 8rpx;
          background: transparent;
          border: 1rpx solid #d6e4ff;
          transition: all 0.3s ease;
          flex-shrink: 0;

          .wd-icon {
            font-size: 28rpx;
            color: #4080ff;
          }

          &.wd-pagination__btn--disabled {
            opacity: 0.3;
            background: transparent;
            border-color: #e8edf5;

            .wd-icon {
              color: #b0c4de;
            }
          }

          &:not(.wd-pagination__btn--disabled):active {
            transform: scale(0.92);
            background: #e8f0fe;
          }
        }

        .wd-pagination__pager {
          display: flex;
          align-items: center;
          gap: 4rpx;

          .wd-pagination__number {
            min-width: 38rpx;
            height: 42rpx;
            padding: 0 8rpx;
            border-radius: 8rpx;
            font-size: 24rpx;
            font-weight: 500;
            color: #4e5969;
            background: transparent;
            border: 1rpx solid transparent;
            transition: all 0.3s ease;
            flex-shrink: 0;
            display: flex;
            align-items: center;
            justify-content: center;

            &.wd-pagination__number--active {
              color: #ffffff;
              background: linear-gradient(135deg, #4080ff, #2d6bcb);
              border-color: #4080ff;
              box-shadow: 0 2rpx 8rpx rgba(64, 128, 255, 0.3);
            }

            &:not(.wd-pagination__number--active):active {
              transform: scale(0.92);
              background: #e8f0fe;
            }
          }

          .wd-pagination__ellipsis {
            color: #b0c4de;
            font-size: 24rpx;
            padding: 0 2rpx;
          }
        }

        .wd-pagination__total {
          display: none;
        }
      }
    }
  }
}

// ==================== 空状态 ====================
.no-data-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  padding: 80rpx 20rpx;
  color: #999;

  .placeholder-text {
    margin-top: 20rpx;
    font-size: 28rpx;
    color: $color-text-light;
  }
}
</style>
