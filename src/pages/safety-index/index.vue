<route lang="json5" type="page">
{
  style: {
    navigationBarTitleText: '首页',
    navigationStyle: 'custom',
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
          <template v-if="!isSafetyOfficerRole">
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
          </template>
        </view>
      </view>

      <view class="custom-class-grid">
        <wd-grid :column="isSafetyOfficerRole ? 2 : 3" clickable>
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

      <!-- ===== 近期待办 ===== -->
      <view class="schedule">
        <view class="schedule-header">
          <view class="schedule-title-wrapper">
            <text class="schedule-icon">📌</text>
            <text class="schedule-title">近期待办</text>
            <text v-if="todoTotal > 0" class="schedule-badge">
              {{ todoTotal }}
            </text>
          </view>
          <text class="schedule-more" @click="goTodo">查看全部 →</text>
        </view>

        <!-- 空状态 -->
        <view v-if="todoPreview.length === 0" class="empty-state">
          <text class="empty-icon">✅</text>
          <text class="empty-text">暂无待办任务</text>
        </view>

        <!-- 待办列表 -->
        <view
          class="schedule-item"
          v-for="item in todoPreview"
          :key="`${item.moduleType}-${item.id}`"
          @click="handleTodoClick(item.detailPath)"
        >
          <view class="item-left">
            <view :class="['item-dot', getModuleTypeClass(item.moduleType)]" />
            <view class="item-content">
              <view class="item-top">
                <text class="item-type">{{ item.moduleLabel }}</text>
                <text :class="['item-status', item.status === 1 ? 'done' : 'pending']">
                  {{ item.statusText || '待处理' }}
                </text>
              </view>
              <text class="item-elevator">电梯：{{ item.elevatorName }}</text>
              <text v-if="item.deadline" class="item-deadline">⏰ 截止：{{ item.deadline }}</text>
            </view>
          </view>
          <text class="item-arrow">›</text>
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
  propertyMaintenanceListPage,
  shopPage,
} from '@/common/pages'
import {
  getSafetyTodoModules,
  isSafetyOfficerRole as checkSafetyOfficerRole,
} from '@/common/safety-role'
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
const todoTotal = ref(0)

/** 物业端角色为安全员（不含主要负责人/安全总监）时，不展示周排查、月调度 */
const isSafetyOfficerRole = computed(() => checkSafetyOfficerRole(userStore.userInfo.roleType))

const allModuleList = [
  { id: 1, name: '日管控', url: gridStatic.dailyControl, path: safetyDailyControlPage },
  { id: 2, name: '周排查', url: gridStatic.weeklyInspection, path: safetyWeeklyInspectionPage },
  { id: 3, name: '月调度', url: gridStatic.monthlySchedule, path: safetyMonthlySchedulePage },
  { id: 4, name: '维保计划', url: gridStatic.maintenance, path: propertyMaintenanceListPage },
  { id: 5, name: '电梯档案', url: gridStatic.file, path: liftListPage + '?flag=file' },
  { id: 6, name: '配件商城', url: gridStatic.shop, path: shopPage + '?urlParams=/index/index' },
]

const moduleList = computed(() =>
  isSafetyOfficerRole.value
    ? allModuleList.filter((item) => item.id !== 2 && item.id !== 3)
    : allModuleList,
)

const getModuleTypeClass = (type: string) => {
  const map: Record<string, string> = {
    daily: 'daily',
    weekly: 'weekly',
    monthly: 'monthly',
  }
  return map[type] || ''
}

const loadData = async () => {
  const modules = getSafetyTodoModules(userStore.userInfo.roleType)
  const [statsRes, todoList] = await Promise.all([
    fetchSafetyStats({ modules }),
    fetchSafetyTodoList({ modules }),
  ])
  Object.assign(stats, statsRes)
  todoTotal.value = todoList.length
  todoPreview.value = todoList.slice(0, 5)
}

const handleGridItemClick = (path: string) => {
  if (path.includes('liftListPage') || path.includes('pages/index/index')) {
    uni.switchTab({ url: path })
  } else {
    uni.navigateTo({ url: path })
  }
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
$primary: #5b7fff;
$primary-light: #e8edff;
$orange: #ff9f43;
$orange-light: #fff3e0;
$green: #2ed573;
$green-light: #e8f8ef;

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

    // 针对 2 列布局的样式优化
    &:has(.wd-grid--2) {
      .custom-class-item {
        padding: $rpx-20 $rpx-16 0 0;

        .grid-item-img {
          width: $rpx-55; // 可以稍微放大图标
          height: $rpx-55;
        }
      }
    }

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

  // ===== 近期待办 =====
  .schedule {
    @extend %flex-column;
    gap: $rpx-12;
    margin-top: $rpx-16;

    .schedule-header {
      @extend %flex-between;
      width: 100%;

      .schedule-title-wrapper {
        display: flex;
        gap: $rpx-6;
        align-items: center;

        .schedule-icon {
          font-size: $rpx-18;
          line-height: 1;
        }

        .schedule-title {
          @extend %font-size-base;
          font-weight: 600;
          color: $gray-90;
        }

        .schedule-badge {
          @extend %font-size-xs;
          padding: $rpx-2 $rpx-12;
          font-weight: 500;
          color: $color-white;
          background: $primary;
          border-radius: $rpx-20;
        }
      }

      .schedule-more {
        @extend %font-size-sm;
        padding: $rpx-4 $rpx-8;
        font-weight: 500;
        color: $primary;
        border-radius: $rpx-8;
        transition: all 0.2s;

        &:active {
          background: $primary-light;
        }
      }
    }

    // ===== 空状态 =====
    .empty-state {
      display: flex;
      flex-direction: column;
      gap: $rpx-8;
      align-items: center;
      justify-content: center;
      padding: $rpx-48 $rpx-20;
      background: $color-white;
      border-radius: $rpx-14;

      .empty-icon {
        font-size: 56rpx;
        line-height: 1.2;
      }

      .empty-text {
        @extend %font-size-sm;
        color: $gray-70;
      }
    }

    // ===== 待办列表项 =====
    .schedule-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: $rpx-14 $rpx-16;
      background: $color-white;
      border: 1px solid transparent;
      border-radius: $rpx-14;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);
      transition: all 0.2s;

      &:active {
        border-color: $primary-light;
        box-shadow: 0 4px 16px rgba(91, 127, 255, 0.1);
        transform: scale(0.98);
      }

      .item-left {
        display: flex;
        flex: 1;
        gap: $rpx-12;
        align-items: flex-start;
        min-width: 0;

        .item-dot {
          flex-shrink: 0;
          width: $rpx-8;
          height: $rpx-8;
          margin-top: $rpx-6;
          border-radius: 50%;

          &.daily {
            background: $primary;
          }
          &.weekly {
            background: $orange;
          }
          &.monthly {
            background: $green;
          }
        }

        .item-content {
          display: flex;
          flex: 1;
          flex-direction: column;
          gap: $rpx-4;
          min-width: 0;

          .item-top {
            display: flex;
            gap: $rpx-8;
            align-items: center;
            justify-content: space-between;

            .item-type {
              @extend %font-size-sm;
              font-weight: 500;
              color: $gray-90;
            }

            .item-status {
              @extend %font-size-xs;
              flex-shrink: 0;
              padding: $rpx-2 $rpx-12;
              font-weight: 500;
              border-radius: $rpx-20;

              &.pending {
                color: $orange;
                background: $orange-light;
              }

              &.done {
                color: $green;
                background: $green-light;
              }
            }
          }

          .item-elevator {
            @extend %font-size-xs;
            overflow: hidden;
            color: $gray-70;
            text-overflow: ellipsis;
            white-space: nowrap;
          }

          .item-deadline {
            @extend %font-size-xs;
            color: $gray-70;
          }
        }
      }

      .item-arrow {
        flex-shrink: 0;
        margin-left: $rpx-8;
        font-size: $rpx-28;
        font-weight: 300;
        color: $gray-60;
      }
    }
  }
}
</style>
