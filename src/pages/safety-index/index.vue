<route lang="json5" type="page">
{
  style: {
    navigationBarTitleText: '首页',
  },
}
</route>

<template>
  <wrapper paddingType="height" :paddingBottom="90">
    <view class="navigation">
      <image class="logo" :src="imageStatic.homeLogo" mode="aspectFit"></image>
      <view class="welcome">
        <text class="welcome-name">{{ userInfo.realname || userInfo.userName }}</text>
        <text class="welcome-company">{{ userInfo.companyName }}</text>
      </view>
    </view>

    <view class="scroll-box">
      <view class="notification">
        <view class="notification-container">
          <view class="stat-item">
            <text class="text">日管控待办</text>
            <text class="number">{{ stats.dailyPending ?? 0 }}</text>
          </view>
          <view class="separator"></view>
          <view class="stat-item">
            <text class="text">周排查待办</text>
            <text class="number">{{ stats.weeklyPending ?? 0 }}</text>
          </view>
          <view class="separator"></view>
          <view class="stat-item">
            <text class="text">月调度待办</text>
            <text class="number">{{ stats.monthlyPending ?? 0 }}</text>
          </view>
        </view>
      </view>

      <view class="custom-class-grid">
        <wd-grid :column="3" clickable>
          <wd-grid-item
            use-icon-slot
            use-text-slot
            v-for="item in moduleList"
            :key="item.id"
            :iconSize="px2rpx(55)"
            custom-class="custom-class-item"
            @tap="handleGridItemClick(item.path)"
          >
            <template #icon>
              <image :src="item.url" mode="aspectFit" class="grid-item-img" />
            </template>
            <template #text>
              <text class="grid-item-text">{{ item.name }}</text>
            </template>
          </wd-grid-item>
        </wd-grid>
      </view>

      <view class="schedule">
        <view class="schedule-header">
          <text class="schedule-title">近期待办</text>
          <text class="schedule-more" @click="goTodo">查看全部</text>
        </view>
        <wd-status-tip v-if="todoPreview.length === 0" type="content" tip="暂无待办任务" />
        <view
          class="schedule-item"
          v-for="item in todoPreview"
          :key="`${item.moduleType}-${item.id}`"
          @click="handleTodoClick(item.detailPath)"
        >
          <view class="item-row">
            <text class="type-tag">{{ item.moduleLabel }}</text>
            <text class="item-status">{{ item.statusText || '待处理' }}</text>
          </view>
          <view class="item-elevator-name">电梯：{{ item.elevatorName }}</view>
          <view v-if="item.deadline" class="item-deadline">截止：{{ item.deadline }}</view>
        </view>
      </view>
    </view>
  </wrapper>
  <xmTabbar></xmTabbar>
</template>

<script lang="ts" setup>
import xmTabbar from '@/components/xm-tabbar/xm-tabbar.vue'
import Wrapper from '@/layouts/wrapper.vue'
import { px2rpx } from '@/utils/tools'
import { gridStatic, imageStatic } from '@/common/static'
import {
  liftListPage,
  safetyDailyControlPage,
  safetyWeeklyInspectionPage,
  safetyMonthlySchedulePage,
  safetyTodoPage,
} from '@/common/pages'
import { useUserStore, useSystemStore } from '@/store'
import { fetchSafetyStats, fetchSafetyTodoList } from '@/service/safety/todo'
import type { ISafetyStatsResponse, ISafetyTodoItem } from '@/service/safety/type'
import { onShow } from '@dcloudio/uni-app'

defineOptions({ name: 'SafetyIndex' })

const userStore = useUserStore()
const systemStore = useSystemStore()
const userInfo = userStore.userInfo

const stats = reactive<ISafetyStatsResponse>({
  dailyPending: 0,
  weeklyPending: 0,
  monthlyPending: 0,
})
const todoPreview = ref<ISafetyTodoItem[]>([])

const moduleList = reactive([
  { id: 1, name: '日管控', url: gridStatic.dailyControl, path: safetyDailyControlPage },
  { id: 2, name: '周排查', url: gridStatic.weeklyInspection, path: safetyWeeklyInspectionPage },
  { id: 3, name: '月调度', url: gridStatic.monthlySchedule, path: safetyMonthlySchedulePage },
  { id: 4, name: '电梯档案', url: gridStatic.file, path: liftListPage + '?flag=file' },
])

const loadData = async () => {
  const [statsRes, todoList] = await Promise.all([fetchSafetyStats(), fetchSafetyTodoList()])
  Object.assign(stats, statsRes)
  todoPreview.value = todoList.slice(0, 5)
}

const handleGridItemClick = (path: string) => {
  uni.navigateTo({ url: path })
}

const handleTodoClick = (path: string) => {
  uni.navigateTo({ url: path })
}

const goTodo = () => {
  systemStore.setTabBarIdx(1)
  uni.redirectTo({ url: safetyTodoPage })
}

onShow(() => {
  systemStore.setTabBarIdx(0)
  if (process.env.UNI_PLATFORM === 'h5') {
    uni.hideTabBar()
  }
  loadData()
})
</script>

<style lang="scss" scoped>
$rpx-45: px2rpx(45);

.navigation {
  @extend %flex-between;
  gap: $rpx-12;
  padding: $rpx-16 $rpx-24;

  .logo {
    flex-shrink: 0;
    width: $rpx-48;
    height: $rpx-48;
  }

  .welcome {
    flex: 1;
    @extend %flex-column;
    gap: $rpx-4;

    .welcome-name {
      @extend %font-size-lg;
      font-weight: 600;
      color: $color-title;
    }

    .welcome-company {
      @extend %font-size-sm;
      color: $color-gray-70;
    }
  }
}

.scroll-box {
  flex-grow: 1;
  overflow: scroll;
  @extend %padding-base;

  .notification {
    .notification-container {
      @extend %flex-center;
      gap: $rpx-8;
      padding: $rpx-16;
      background: $color-white;
      border-radius: $rpx-20;
      box-shadow: 0 $rpx-4 $rpx-28 0 $color-black-05;

      .stat-item {
        @extend %flex-column;
        flex: 1;
        gap: $rpx-8;
        align-items: center;

        .text {
          @extend %font-size-sm;
          color: $color-title;
        }

        .number {
          @extend %font-size-lg;
          font-weight: 600;
          color: $color-secondary;
        }
      }

      .separator {
        flex-shrink: 0;
        width: 0;
        height: $rpx-40;
        border: $rpx-1 solid rgb(227, 227, 227);
      }
    }
  }

  .custom-class-grid {
    padding: $rpx-16 0;

    :deep(.custom-class-item) {
      padding: $rpx-16 $rpx-10 0 0;

      .grid-item-img {
        width: $rpx-45;
        height: $rpx-45;
      }

      .grid-item-text {
        @extend %font-size-base;
        color: $color-black;
        text-align: center;
      }
    }
  }

  .schedule {
    @extend %flex-column;
    gap: $rpx-16;
    margin-top: $rpx-16;

    .schedule-header {
      @extend %flex-between;
      width: 100%;

      .schedule-title {
        @extend %font-size-xl;
        color: $color-title;
      }

      .schedule-more {
        @extend %font-size-sm;
        color: $color-primary;
      }
    }

    .schedule-item {
      @extend %flex-column;
      gap: $rpx-4;
      width: 100%;
      padding: $rpx-12;
      background: $color-white;
      border: $rpx-1 solid $color-border;
      border-radius: $rpx-8;

      .item-row {
        @extend %flex-between;

        .type-tag {
          @extend %font-size-sm;
          padding: $rpx-2 $rpx-8;
          color: $color-primary;
          background: rgba(83, 157, 243, 0.15);
          border-radius: $rpx-4;
        }

        .item-status {
          @extend %font-size-sm;
          color: $color-secondary;
        }
      }

      .item-elevator-name,
      .item-deadline {
        @extend %font-size-base;
        color: $color-gray-90;
      }
    }
  }
}
</style>
