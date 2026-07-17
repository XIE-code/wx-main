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
    <!-- 头部 -->
    <view class="header">
      <view class="header-top">
        <text class="header-title">待办事项</text>
        <text class="header-count">{{ todoList.length }}</text>
      </view>
      <text class="header-sub">{{ headerSub }}</text>
    </view>

    <!-- 内容 -->
    <view class="scroll-box">
      <wd-loading v-if="loading" />

      <!-- 空状态 -->
      <view v-else-if="todoList.length === 0" class="empty-state">
        <text class="empty-icon">🎉</text>
        <text class="empty-text">暂无待办任务</text>
        <text class="empty-desc">太棒了，所有任务已完成！</text>
      </view>

      <!-- 待办列表 -->
      <view v-else>
        <view class="list-header">
          <text class="list-header-text">共 {{ todoList.length }} 项待办</text>
        </view>

        <view
          class="todo-item"
          v-for="(item, index) in todoList"
          :key="`${item.moduleType}-${item.id}`"
          @click="handleItemClick(item.detailPath)"
        >
          <!-- 序号 + 类型标签 + 状态（同一行） -->
          <view class="item-top">
            <view class="item-left">
              <text class="item-index">{{ index + 1 }}</text>
              <view :class="['type-tag', getModuleClass(item.moduleType)]">
                <view class="type-dot" />
                <text>{{ item.moduleLabel }}</text>
              </view>
            </view>
            <view :class="['item-status', item.status === 1 ? 'done' : 'pending']">
              <view class="status-dot" />
              <text>{{ item.statusText || '待处理' }}</text>
            </view>
          </view>

          <!-- 电梯名称（独立一行） -->
          <view class="item-elevator">
            <wd-icon name="home" :size="px2rpx(16)" color="#5B7FFF" />
            <text class="item-elevator-name">{{ item.elevatorName }}</text>
          </view>

          <!-- 截止时间（独立一行） -->
          <view v-if="item.deadline" class="item-deadline">
            <wd-icon name="time" :size="px2rpx(14)" color="#FF6B6B" />
            <text>截止：{{ item.deadline }}</text>
          </view>

          <!-- 底部：电梯编号 + 右箭头 -->
          <view class="item-bottom">
            <text class="item-elevator-no">电梯编号：{{ item.elevatorNumber || '--' }}</text>
            <wd-icon name="arrow-right" :size="px2rpx(14)" color="#D0D3E0" />
          </view>
        </view>
      </view>
    </view>
  </wrapper>
  <xmTabbar />
</template>

<script lang="ts" setup>
import xmTabbar from '@/components/xm-tabbar/xm-tabbar.vue'
import Wrapper from '@/layouts/wrapper.vue'
import { px2rpx } from '@/utils/tools'
import { getSafetyTodoModules, isSafetyOfficerRole } from '@/common/safety-role'
import { useSystemStore, useUserStore } from '@/store'
import { fetchSafetyTodoList } from '@/service/safety/todo'
import type { ISafetyTodoItem } from '@/service/safety/type'
import { onShow } from '@dcloudio/uni-app'

defineOptions({ name: 'SafetyTodo' })

const systemStore = useSystemStore()
const userStore = useUserStore()
const todoList = ref<ISafetyTodoItem[]>([])
const loading = ref(false)

const headerSub = computed(() =>
  isSafetyOfficerRole(userStore.userInfo.roleType) ? '日管控' : '日管控 / 周排查 / 月调度',
)

const getModuleClass = (type: string) => {
  const map: Record<string, string> = {
    daily: 'daily',
    weekly: 'weekly',
    monthly: 'monthly',
  }
  return map[type] || ''
}

const loadList = async () => {
  loading.value = true
  try {
    todoList.value = await fetchSafetyTodoList({
      modules: getSafetyTodoModules(userStore.userInfo.roleType),
    })
  } catch {
    todoList.value = []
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
$primary: #5b7fff;
$primary-light: #e8edff;
$orange: #ff9f43;
$orange-light: #fff3e0;
$green: #2ed573;
$green-light: #e8f8ef;
$red: #ff6b6b;
$gray-50: #f7f8fc;
$gray-60: #eaecf0;
$gray-70: #8c8fa8;
$gray-80: #6b6f8a;
$gray-90: #3d405b;

.header {
  padding: $rpx-20 $rpx-24 $rpx-12;

  .header-top {
    display: flex;
    gap: $rpx-12;
    align-items: center;

    .header-title {
      @extend %font-size-xl;
      font-weight: 700;
      color: $gray-90;
    }

    .header-count {
      @extend %font-size-xs;
      padding: $rpx-2 $rpx-14;
      font-weight: 600;
      color: $color-white;
      background: $red;
      border-radius: $rpx-20;
    }
  }

  .header-sub {
    @extend %font-size-sm;
    margin-top: $rpx-4;
    color: $gray-70;
  }
}

.scroll-box {
  flex: 1;
  overflow: scroll;
  @extend %padding-base;
  background: $gray-50;
  border-radius: $rpx-20 $rpx-20 0 0;
}

// ===== 空状态 =====
.empty-state {
  display: flex;
  flex-direction: column;
  gap: $rpx-8;
  align-items: center;
  justify-content: center;
  padding: $rpx-80 $rpx-20;
  background: $color-white;
  border-radius: $rpx-16;

  .empty-icon {
    font-size: 72rpx;
    line-height: 1.2;
  }

  .empty-text {
    @extend %font-size-base;
    font-weight: 600;
    color: $gray-90;
  }

  .empty-desc {
    @extend %font-size-sm;
    color: $gray-70;
  }
}

// ===== 列表头部 =====
.list-header {
  padding: $rpx-4 $rpx-6 $rpx-12;

  .list-header-text {
    @extend %font-size-xs;
    font-weight: 500;
    color: $gray-70;
  }
}

// ===== 待办项 =====
.todo-item {
  display: flex;
  flex-direction: column;
  gap: $rpx-10;
  padding: $rpx-18 $rpx-18 $rpx-14;
  margin-bottom: $rpx-12;
  background: $color-white;
  border: 1px solid transparent;
  border-radius: $rpx-16;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
  transition: all 0.2s;

  &:active {
    border-color: $primary-light;
    box-shadow: 0 4px 16px rgba(91, 127, 255, 0.1);
    transform: scale(0.98);
  }

  // ===== 第一行：序号 + 类型标签 + 状态 =====
  .item-top {
    display: flex;
    align-items: center;
    justify-content: space-between;

    .item-left {
      display: flex;
      gap: $rpx-10;
      align-items: center;

      .item-index {
        @extend %font-size-xs;
        display: flex;
        align-items: center;
        justify-content: center;
        width: $rpx-36;
        height: $rpx-36;
        font-weight: 600;
        color: $gray-70;
        background: $gray-50;
        border-radius: 50%;
      }

      .type-tag {
        display: flex;
        gap: $rpx-6;
        align-items: center;
        padding: $rpx-6 $rpx-16;
        font-weight: 500;
        border-radius: $rpx-20;
        @extend %font-size-xs;

        .type-dot {
          flex-shrink: 0;
          width: $rpx-8;
          height: $rpx-8;
          border-radius: 50%;
        }

        &.daily {
          color: $primary;
          background: $primary-light;
          .type-dot {
            background: $primary;
          }
        }

        &.weekly {
          color: $orange;
          background: $orange-light;
          .type-dot {
            background: $orange;
          }
        }

        &.monthly {
          color: $green;
          background: $green-light;
          .type-dot {
            background: $green;
          }
        }
      }
    }

    .item-status {
      display: flex;
      gap: $rpx-6;
      align-items: center;
      padding: $rpx-4 $rpx-14;
      font-weight: 500;
      border-radius: $rpx-20;
      @extend %font-size-xs;

      .status-dot {
        flex-shrink: 0;
        width: $rpx-8;
        height: $rpx-8;
        border-radius: 50%;
      }

      &.pending {
        color: $orange;
        background: $orange-light;
        .status-dot {
          background: $orange;
        }
      }

      &.done {
        color: $green;
        background: $green-light;
        .status-dot {
          background: $green;
        }
      }
    }
  }

  // ===== 第二行：电梯名称 =====
  .item-elevator {
    display: flex;
    gap: $rpx-8;
    align-items: center;
    padding: $rpx-6 0;

    .item-elevator-name {
      @extend %font-size-base;
      font-weight: 600;
      color: $gray-90;
    }
  }

  // ===== 第三行：截止时间 =====
  .item-deadline {
    display: flex;
    gap: $rpx-8;
    align-items: center;
    padding: $rpx-4 0;
    color: $red;
    @extend %font-size-sm;
  }

  // ===== 第四行：电梯编号 + 右箭头 =====
  .item-bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-top: $rpx-10;
    border-top: 1px solid $gray-60;

    .item-elevator-no {
      @extend %font-size-xs;
      color: $gray-70;
    }
  }
}
</style>
