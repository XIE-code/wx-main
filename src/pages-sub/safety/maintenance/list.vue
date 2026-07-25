<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '维保计划',
  },
}
</route>

<template>
  <wrapper paddingType="top" :backgroundColor="COLOR_SECONDARY">
    <view class="header">
      <view class="header-nav">
        <wd-icon name="arrow-left" @click="handleBack" :size="px2rpx(24)" color="white" />
        <view class="title">维保计划</view>
      </view>
    </view>

    <view class="time-header">
      <view class="month-nav">
        <wd-icon name="arrow-left" @click="preMonth()"></wd-icon>
        <view class="page-title">{{ currentDay.year }}年{{ currentDay.month }}月</view>
        <wd-icon name="arrow-right" @click="nextMonth()"></wd-icon>
        <view class="legend">
          <view class="legend-item">
            <view class="legend-box legend-box--filled"></view>
            有维保计划
          </view>
          <view class="legend-item">
            <view class="legend-box legend-box--empty"></view>
            无维保计划
          </view>
        </view>
      </view>

      <!-- 周日历 -->
      <view class="week" v-if="isCollapsed">
        <view class="week-days">
          <view
            :class="`day maintenance-highlight ${idx === curDayIdx ? 'day-selected' : ''} ${
              hasTaskDates[`${date.year}-${date.month}-${date.day}`] ? 'has-task' : ''
            }`"
            v-for="(date, idx) in weekDates"
            :key="`week-${date.year}-${date.month}-${date.day}`"
            @click="handleClickDate(idx)"
          >
            <span class="day-date">{{ date.week }}</span>
            <span class="day-num">{{ date.day }}</span>
            <view
              v-if="hasTaskDates[`${date.year}-${date.month}-${date.day}`]"
              class="task-dot"
            ></view>
          </view>
        </view>
      </view>

      <view class="toggle-button" @click="toggleCalendar">
        <view class="toggle-icon">{{ isCollapsed ? '︾' : '︽' }}</view>
      </view>

      <!-- 月日历 -->
      <view
        v-if="!isCollapsed"
        class="month"
        @touchstart="handleTouchStart"
        @touchend="handleTouchEnd"
      >
        <view class="month-days">
          <view
            v-for="(date, idx) in monthDates"
            :key="`month-${date.year}-${date.month}-${date.day || idx}`"
            :class="[
              'day',
              'maintenance-highlight',
              idx === curMonthDayIdx ? 'day-selected' : '',
              date.isEmpty ? 'day-empty' : '',
              !date.isEmpty && hasTaskDates[`${date.year}-${date.month}-${date.day}`]
                ? 'has-task'
                : '',
            ]"
            @click="handleClickMonthDate(idx)"
          >
            <span class="day-date">{{ date.week }}</span>
            <span class="day-num">{{ date.day }}</span>
            <view
              v-if="!date.isEmpty && hasTaskDates[`${date.year}-${date.month}-${date.day}`]"
              class="task-dot"
            ></view>
          </view>
        </view>
      </view>

      <view class="card-head">
        <view class="status-tabs">
          <view
            v-for="tab in statusTabs"
            :key="String(tab.value)"
            :class="['status-tab', filterType === tab.value ? 'active' : '']"
            @click="handleFilterChange(tab.value)"
          >
            {{ tab.label }}
          </view>
        </view>
        <view class="head-content">
          <view class="head-circle"></view>
          <view class="head-title">{{ getCardHeadTime() }}</view>
        </view>
      </view>
    </view>

    <view class="content">
      <view class="scroll-box">
        <view v-if="loading" class="no-maintenance-tasks">加载中...</view>
        <view v-else-if="maintenanceList.length === 0" class="no-maintenance-tasks">
          今日暂无维保计划
        </view>
        <view
          class="card-item"
          :class="{ 'card-item-disabled': item.isMaintainTan !== 1 }"
          v-for="(item, idx) in maintenanceList"
          :key="item.id || idx"
          @click="handleCardClick(item)"
        >
          <view class="item-title">{{ item.eleName }}</view>
          <view class="item-maintenance">保养类型：{{ item.maintType || '—' }}</view>
          <view class="item-maintenance">保养日期：{{ item.maintTime || '—' }}</view>
          <view class="item-maintenance">
            保养状态：
            <text :class="getItemInfoByMaintenanceType('color', item.isMaintain)">
              {{ getItemInfoByMaintenanceType('text', item.isMaintain) }}
            </text>
          </view>
          <view class="item-maintenance">
            维保记录：
            <text :class="item.isMaintainTan === 1 ? 'font-finish' : 'font-wait'">
              {{ item.isMaintainTan === 1 ? '✅ 已提交' : '⏳ 未提交' }}
            </text>
          </view>
          <view class="item-address">
            <image class="item-address-svg" :src="svgStatic.address" mode="scaleToFill"></image>
            <text class="item-address-text">{{ item.address }}</text>
          </view>
          <!-- 状态标签 -->
          <view v-if="item.isMaintainTan === 1" class="status-tag status-tag-done">已提交</view>
          <view v-else class="status-tag status-tag-pending">未提交</view>
        </view>
      </view>
    </view>
  </wrapper>
</template>

<script lang="ts" setup>
import wrapper from '@/layouts/wrapper.vue'
import dayjs from 'dayjs'
import { svgStatic } from '@/common/static'
import { COLOR_SECONDARY } from '@/common/constant'
import { getWeekDates, getMonthDates, px2rpx } from '@/utils/tools'
import type { IWeekDate } from '@/utils/tools'
import { postPropertyMaintenanceList } from '@/service/maintenance/maintenance'
import type { IMaintenanceItem, isMaintainType } from '@/service/maintenance/type'
import { ref, onMounted, computed } from 'vue'
import { propertyMaintenanceDetailPage } from '@/common/pages'
import { onShow } from '@dcloudio/uni-app'

defineOptions({ name: 'PropertyMaintenanceList' })

// ====================== 状态 ======================
const handleBack = () => uni.navigateBack()
const needRefresh = ref(false)

/**
 * 点击卡片跳转到详情页
 * ✅ 只有已提交（isMaintainTan === 1）的才能点击查看详情
 */
const handleCardClick = (item: IMaintenanceItem) => {
  // ✅ 判断是否已提交
  if (item.isMaintainTan !== 1) {
    uni.showToast({
      title: '该维保记录尚未提交，暂不能查看详情',
      icon: 'none',
      duration: 2000,
    })
    return
  }

  if (!item.id) {
    uni.showToast({ title: '数据异常', icon: 'none' })
    return
  }

  const url = `${propertyMaintenanceDetailPage}?id=${item.id}`

  if (url.includes('liftListPage') || url.includes('pages/index/index')) {
    uni.switchTab({ url })
  } else {
    uni.navigateTo({ url })
  }
}

type FilterType = 0 | 1 | 2 | 3
type ItemInfoType = 'color' | 'text'

const statusTabs: { label: string; value: FilterType }[] = [
  { label: '全部', value: 0 },
  { label: '待维保', value: 1 },
  { label: '已维保', value: 2 },
  { label: '进行中', value: 3 },
]

const filterType = ref<FilterType>(0)
const monthDates = ref<IWeekDate[]>([])
const weekDates = ref<IWeekDate[]>(getWeekDates())
const currentMonth = ref(new Date().getMonth() + 1)
const currentYear = ref(new Date().getFullYear())
const touchstartX = ref(0)
const touchendX = ref(0)
const isCollapsed = ref(true)
const hasTaskDates = ref<Record<string, boolean>>({})
const maintenanceList = ref<IMaintenanceItem[]>([])
const loading = ref(false)

const curDayIdx = ref<number>(
  (() => {
    const day = new Date().getDay()
    return day === 0 ? 6 : day - 1
  })(),
)
const curMonthDayIdx = ref<number>(0)

const currentDay = computed(() => {
  if (curMonthDayIdx.value !== -1 && monthDates.value[curMonthDayIdx.value]) {
    return monthDates.value[curMonthDayIdx.value]
  }
  if (curDayIdx.value !== -1 && weekDates.value[curDayIdx.value]) {
    return weekDates.value[curDayIdx.value]
  }
  return {
    year: new Date().getFullYear(),
    month: String(new Date().getMonth() + 1).padStart(2, '0'),
    day: String(new Date().getDate()).padStart(2, '0'),
    week: '周一',
  }
})

// ✅ 加载数据（供外部调用）
const loadData = () => {
  const dateString = `${currentDay.value.year}-${currentDay.value.month}-${currentDay.value.day}`
  getMaintenanceList(dateString)
  fetchMonthTasks(currentYear.value, currentMonth.value)
}

// ✅ 刷新列表（供外部调用）
const refreshList = () => {
  console.log('🔄 外部触发刷新维保列表')
  needRefresh.value = true
  loadData()
}

const loadMonthData = (year: number, month: number) => {
  monthDates.value = getMonthDates(year, month)
  const today = dayjs().format('YYYY-MM-DD')
  const todayIndex = monthDates.value.findIndex(
    (date) => `${date.year}-${date.month}-${date.day}` === today,
  )
  curMonthDayIdx.value = todayIndex !== -1 ? todayIndex : 0
  fetchMonthTasks(year, month)
}

const preMonth = () => {
  if (currentMonth.value === 1) {
    currentMonth.value = 12
    currentYear.value--
  } else {
    currentMonth.value--
  }
  loadMonthData(currentYear.value, currentMonth.value)
  isCollapsed.value = false
}

const nextMonth = () => {
  if (currentMonth.value === 12) {
    currentMonth.value = 1
    currentYear.value++
  } else {
    currentMonth.value++
  }
  loadMonthData(currentYear.value, currentMonth.value)
  isCollapsed.value = false
}

const handleTouchStart = (e: TouchEvent) => {
  touchstartX.value = e.touches[0].clientX
}

const handleTouchEnd = (e: TouchEvent) => {
  touchendX.value = e.changedTouches[0].clientX
  const diff = touchstartX.value - touchendX.value
  if (Math.abs(diff) > 50) {
    if (diff > 0) nextMonth()
    else preMonth()
  }
}

const handleClickDate = (index: number) => {
  curDayIdx.value = index
  curMonthDayIdx.value = -1
  getMaintenanceList(`${currentDay.value.year}-${currentDay.value.month}-${currentDay.value.day}`)
}

const handleClickMonthDate = (index: number) => {
  curMonthDayIdx.value = index
  curDayIdx.value = -1
  getMaintenanceList(`${currentDay.value.year}-${currentDay.value.month}-${currentDay.value.day}`)
}

const getCardHeadTime = () => {
  const { year, month, day, week } = currentDay.value
  return `${year}/${month}/${day} ${week}`
}

const getMaintenanceList = (dateString: string) => {
  loading.value = true
  const params: Parameters<typeof postPropertyMaintenanceList>[0] = {
    time: dateString,
    limit: 99,
    page: 1,
  }
  if (filterType.value) params.type = filterType.value

  postPropertyMaintenanceList(params)
    .then((result) => {
      maintenanceList.value = result.list || []
      hasTaskDates.value[dateString] = (result.list || []).length > 0
    })
    .catch(() => {
      maintenanceList.value = []
    })
    .finally(() => {
      loading.value = false
    })
}

const fetchMonthTasks = async (year: number, month: number) => {
  try {
    hasTaskDates.value = {}
    const params: Parameters<typeof postPropertyMaintenanceList>[0] = {
      time: `${year}-${String(month).padStart(2, '0')}`,
      limit: 9999,
      page: 1,
    }
    if (filterType.value) params.type = filterType.value

    const maintResult = await postPropertyMaintenanceList(params)
    ;(maintResult.list || []).forEach((item) => {
      if (item.maintTime) {
        const date = dayjs(item.maintTime).format('YYYY-MM-DD')
        hasTaskDates.value[date] = true
      }
    })
  } catch (err) {
    console.error('获取当月维保计划失败:', err)
  }
}

const handleFilterChange = (value: FilterType) => {
  filterType.value = value
  const dateString = `${currentDay.value.year}-${currentDay.value.month}-${currentDay.value.day}`
  getMaintenanceList(dateString)
  fetchMonthTasks(currentYear.value, currentMonth.value)
}

const maintenanceColorArray = ['wait', 'finish', 'current', 'timeout']
const maintenanceTypeArray = ['待维保', '已维保', '进行中', '逾期签到']

const getItemInfoByMaintenanceType = (type: ItemInfoType, isMaintain: isMaintainType) => {
  if (type === 'color') return `font-${maintenanceColorArray[isMaintain - 1]}`
  if (type === 'text') return maintenanceTypeArray[isMaintain - 1]
  return ''
}

const toggleCalendar = () => {
  isCollapsed.value = !isCollapsed.value
}

onShow(() => {
  console.log('📱 维保计划页面显示, needRefresh:', needRefresh.value)
  if (needRefresh.value) {
    console.log('🔄 执行刷新')
    loadData()
    needRefresh.value = false
  }
})
uni.$on('refreshMaintenanceList', () => {
  console.log('🔄 收到刷新事件')
  loadData()
})

onUnload(() => {
  uni.$off('refreshMaintenanceList')
})

onMounted(() => {
  const year = new Date().getFullYear()
  const month = new Date().getMonth() + 1
  loadMonthData(year, month)
  getMaintenanceList(dayjs().format('YYYY-MM-DD'))

  const today = dayjs().format('YYYY-MM-DD')
  const todayIndex = monthDates.value.findIndex(
    (date) => `${date.year}-${date.month}-${date.day}` === today,
  )
  if (todayIndex !== -1) curMonthDayIdx.value = todayIndex
})

defineExpose({
  refreshList,
  loadData,
  needRefresh,
})
</script>

<style lang="scss" scoped>
$rpx-8: px2rpx(8);
$rpx-11: px2rpx(11);
$rpx-19: px2rpx(19);
$rpx-23: px2rpx(23);
$rpx-27: px2rpx(27);
$rpx-28: px2rpx(28);
$rpx-30: px2rpx(30);
$rpx-32: px2rpx(32);
$rpx-38: px2rpx(38);
$rpx-58: px2rpx(58);
$rpx-64: px2rpx(64);
$rpx-130: px2rpx(130);
$color-maintenance-title: rgb(51, 51, 51);
$color-day-border: rgb(248, 237, 226);
$color-date: rgb(171, 171, 171);
$color-date-num: rgb(121, 121, 121);
$color-date-select-border: rgb(169, 139, 152);
$color-card-item-border: rgb(137, 175, 255);
$color-card-item-maintenance: rgb(88, 90, 102);
$color-address: rgb(20, 21, 17);
$color-card-head: rgb(51, 51, 51);
$color-card-item-box-shadow: 0px 0px 10px 0px rgba(0, 0, 0, 0.1);

.header {
  padding: $rpx-16 $rpx-24 $rpx-12;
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

.time-header {
  flex-shrink: 0;
  padding-top: $rpx-16;
  background: $color-white;
  border-radius: $rpx-20 $rpx-20 0 0;

  .month-nav {
    display: flex;
    flex-direction: row;
    align-items: center;
    padding: 0 $rpx-16;
  }

  .page-title {
    @extend %font-size-xl;
    height: $rpx-32;
    margin-left: $rpx-12;
    font-weight: 700;
    line-height: 1;
    color: $color-maintenance-title;
  }

  .legend {
    display: flex;
    gap: 10rpx;
    align-items: center;
    margin-left: 10px;
    font-size: 21rpx;
  }

  .legend-item {
    display: flex;
    gap: 6rpx;
    align-items: center;
  }

  .legend-box {
    width: 20rpx;
    height: 20rpx;

    &--filled {
      background: #cd853f;
    }

    &--empty {
      background: #f0f8ff;
      border: 1px solid #cd853f;
    }
  }

  .day {
    position: relative;

    .task-dot {
      position: absolute;
      bottom: 2px;
      left: 50%;
      width: 4px;
      height: 4px;
      border-radius: 50%;
      transform: translateX(-50%);
    }

    &.maintenance-highlight {
      .task-dot {
        background-color: #cd853f;
      }

      &.has-task {
        border: 1px solid #cd853f !important;
      }
    }
  }

  .week {
    padding: 0 $rpx-16;
    margin-top: $rpx-8;

    .week-days {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: $rpx-8;
    }

    .day {
      @extend %flex-column;
      align-items: center;
      padding: $rpx-1 $rpx-2;
      border: $rpx-1 solid $color-day-border;
      border-radius: $rpx-8;

      .day-date {
        width: $rpx-28;
        height: $rpx-18;
        @extend %font-size-sm;
        font-weight: 300;
        line-height: 160%;
        color: $color-date;
        text-align: center;
      }

      .day-num {
        @extend %font-size;
        font-weight: 500;
        line-height: 160%;
        color: $color-date-num;
        text-align: center;
      }
    }

    .day-selected {
      background: $color-day-border;
      border-color: $color-date-select-border;
    }
  }

  .toggle-button {
    padding: $rpx-10 0;
    color: $color-primary;
    text-align: center;
    cursor: pointer;

    .toggle-icon {
      display: inline-block;
      color: $color-primary;
    }
  }

  .month {
    padding: 0 $rpx-16;
    margin-top: $rpx-8;

    .month-days {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: $rpx-8;
    }

    .day {
      @extend %flex-column;
      align-items: center;
      padding: $rpx-1 $rpx-2;
      border: $rpx-1 solid $color-day-border;
      border-radius: $rpx-8;

      .day-date {
        width: $rpx-28;
        height: $rpx-18;
        @extend %font-size-sm;
        font-weight: 300;
        line-height: 160%;
        color: $color-date;
        text-align: center;
      }

      .day-num {
        @extend %font-size;
        font-weight: 500;
        line-height: 160%;
        color: $color-date-num;
        text-align: center;
      }
    }

    .day-selected {
      background: $color-day-border;
      border-color: $color-date-select-border;
    }
  }

  .card-head {
    @extend %flex-column;
    gap: $rpx-8;
    justify-content: flex-start;
    width: 100%;
    height: auto;
    padding: 0 $rpx-10 $rpx-27;
    margin-top: $rpx-10;
    background: $color-card-head;
    border-radius: $rpx-20 $rpx-20 0 0;

    .status-tabs {
      @extend %flex-row;
      gap: $rpx-8;
      width: calc(100% + #{$rpx-10} * 2);
      padding: $rpx-8 $rpx-10;
      margin-left: -$rpx-10;
      background: #1e90ff;
      border-radius: $rpx-20 $rpx-20 0 0;

      .status-tab {
        @extend %font-size-sm;
        flex: 1;
        padding: $rpx-6 0;
        color: rgba(255, 255, 255, 0.75);
        text-align: center;
        border-radius: $rpx-8;

        &.active {
          font-weight: 600;
          color: #1e90ff;
          background: $color-white;
        }
      }
    }

    .head-content {
      @extend %flex-center;
      gap: $rpx-9;
      justify-content: flex-start;

      .head-circle {
        width: $rpx-8;
        height: $rpx-8;
        background: $color-date-select-border;
        border-radius: 50%;
      }

      .head-title {
        @extend %font-size-base;
        font-weight: 500;
        line-height: 160%;
        color: rgb(236, 236, 236);
      }
    }
  }
}

.content {
  flex-grow: 1;
  margin-top: -$rpx-20;
  overflow: scroll;
  background: $color-white;
  border-radius: $rpx-20 $rpx-20 0 0;

  .scroll-box {
    @extend %flex-column;
    gap: $rpx-16;
    width: 100%;
    padding: $rpx-20 $rpx-30;
    overflow: scroll;

    .card-item {
      @extend %flex-column;
      position: relative;
      gap: $rpx-6;
      justify-content: flex-start;
      height: auto;
      padding: $rpx-12 $rpx-16 $rpx-12 $rpx-14;
      background: $color-white;
      border-color: $color-card-item-border;
      border-style: solid;
      border-width: $rpx-1 $rpx-1 $rpx-1 $rpx-3;
      border-radius: $rpx-14 $rpx-12 $rpx-12 $rpx-14;
      box-shadow: 0px $rpx-4 $rpx-8 0px $color-card-item-box-shadow;
      transition: all 0.3s ease;

      // ✅ 未提交时样式
      &.card-item-disabled {
        opacity: 0.8;
        border-color: #e0e0e0;
        cursor: not-allowed;

        .item-title {
          color: #999;
        }

        .item-maintenance {
          color: #bbb;
        }

        .item-address-text {
          color: #bbb;
        }

        &:active {
          transform: none !important;
        }
      }

      // 点击动画
      &:active:not(.card-item-disabled) {
        transform: scale(0.98);
      }

      .item-title {
        height: $rpx-20;
        @extend %font-size-base;
        font-weight: 700;
        line-height: 1.2;
        @extend %ellipsis;
        color: $color-black;
      }

      .item-maintenance {
        display: flex;
        align-items: flex-end;
        justify-content: flex-start;
        height: $rpx-32;
        @extend %font-size-xs;
        line-height: 1.4;
        color: $color-card-item-maintenance;
      }

      .font-wait {
        color: $color-secondary;
      }
      .font-finish {
        color: $color-primary;
      }
      .font-current {
        color: $color-green;
      }
      .font-timeout {
        color: $color-bg-red;
      }

      .item-address {
        @extend %flex-center;
        gap: $rpx-10;
        justify-content: flex-start;
        height: $rpx-23;

        .item-address-svg {
          width: $rpx-18;
          height: $rpx-18;
        }

        .item-address-text {
          @extend %ellipsis;
          @extend %font-size;
          font-size: $rpx-11;
          line-height: $rpx-20;
          color: $color-address;
        }
      }

      // ✅ 状态标签
      .status-tag {
        position: absolute;
        top: $rpx-12;
        right: $rpx-12;
        padding: $rpx-4 $rpx-14;
        font-size: $rpx-10;
        font-weight: 500;
        border-radius: $rpx-20;

        &-done {
          color: #fff;
          background: linear-gradient(135deg, #2ed573, #26a65b);
        }

        &-pending {
          color: #fff;
          background: linear-gradient(135deg, #ff9f43, #e67e22);
        }
      }
    }
  }
}

.no-maintenance-tasks {
  @extend %flex-center;
  height: $rpx-64;
  font-size: $rpx-24;
  color: #999;
}

.day-empty {
  visibility: hidden;
}
</style>
