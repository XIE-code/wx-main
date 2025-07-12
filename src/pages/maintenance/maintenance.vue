<route lang="json5" type="page">
{
  style: {
    navigationBarTitleText: '保养',
  },
}
</route>

<template>
  <!-- 自定义布局组件，用于包裹整个页面内容。 -->
  <wrapper paddingType="top" :paddingBottom="90">
    <!-- 页面的头部区域，显示当前月份和一周的日历。 -->
    <view class="time-header">
      <!-- 显示当前选中日期的年份和月份 -->
      <view style="display: flex; flex-direction: row">
        <wd-icon name="arrow-left" @click="preMonth()"></wd-icon>
        <view class="page-title">{{ currentDay.year }}年{{ currentDay.month }}月</view>
        <wd-icon name="arrow-right" @click="nextMonth()"></wd-icon>
        <view style="display: flex; align-items: center; margin-left: 10px">
          <!-- 添加正方形有色盒子 -->
          <view style="width: 20rpx; height: 20rpx; background: #cd853f; margin-left: 20rpx"></view>
          有维修计划
        </view>
        <view style="display: flex; align-items: center; margin-left: 10rpx">
          <!-- 添加正方形有色盒子 -->
          <view
            style="width: 20rpx; height: 20rpx; background: #f0f8ff; border: 1px solid #cd853f"
          ></view>
          无维修计划
        </view>
      </view>

      <!-- 周日历部分 -->
      <view class="week" v-if="isCollapsed">
        <!-- <view class="weekdays">
          <view v-for="day in ['日', '一', '二', '三', '四', '五', '六']" :key="day">
            {{ day }}
          </view>
        </view> -->
        <view class="week-days">
          <view
            :class="`day ${idx === curDayIdx ? 'day-selected' : ''} ${
              hasTaskDates[`${date.year}-${date.month}-${date.day}`] ? 'has-task' : ''
            }`"
            v-for="(date, idx) in weekDates"
            :key="`${date.year}-${date.month}-${date.day}`"
            @click="handleClickDate(idx)"
          >
            <span class="day-date">{{ date.week }}</span>
            <span class="day-num">{{ date.day }}</span>
            <!-- 添加蓝色小点 -->
            <view
              v-if="hasTaskDates[`${date.year}-${date.month}-${date.day}`]"
              class="task-dot"
            ></view>
          </view>
        </view>
      </view>

      <!-- 折叠按钮 -->
      <view class="toggle-button" @click="toggleCalendar">
        <view color="#000" class="toggle-icon">{{ isCollapsed ? '︾' : '︽' }}</view>
      </view>

      <!-- 月日历部分，默认隐藏 -->
      <view
        v-if="!isCollapsed"
        class="month"
        @touchstart="handleTouchStart"
        @touchend="handleTouchEnd"
      >
        <!-- 星期表头 -->
        <!-- <view class="weekdays">
          <view v-for="day in ['日', '一', '二', '三', '四', '五', '六']" :key="day">
            {{ day }}
          </view>
        </view> -->
        <view class="month-days">
          <view
            v-for="(date, idx) in monthDates"
            :key="`${date.year}-${date.month}-${date.day}`"
            :class="[
              'day',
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
            <!-- 添加蓝色小点 -->
            <view
              v-if="!date.isEmpty && hasTaskDates[`${date.year}-${date.month}-${date.day}`]"
              class="task-dot"
            ></view>
          </view>
        </view>
      </view>

      <!-- 显示当前选中日期的详细时间信息，如“2024/10/10 星期四” -->
      <view class="card-head">
        <view class="head-circle"></view>
        <view class="head-title">{{ getCardHeadTime() }}</view>
      </view>
    </view>

    <!-- 页面的主要内容区域，显示保养任务列表。 -->
    <view class="content">
      <view class="scroll-box">
        <!-- 页面为空的时候显示今日暂无维保任务 -->
        <view v-if="maintenanceList.length === 0" class="no-maintenance-tasks">
          今日暂无维保任务
        </view>
        <view
          class="card-item"
          @click="handleSignIn(item)"
          v-for="(item, idx) in maintenanceList"
          :key="idx"
        >
          <view class="item-title">{{ item.eleName }}</view>
          <view class="item-maintenance">保养类型：{{ item.maintType }}</view>
          <view class="item-maintenance">
            保养状态：
            <text :class="getItemInfoByMaintenanceType('color', item.isMaintain)">
              {{ getItemInfoByMaintenanceType('text', item.isMaintain) }}
            </text>
          </view>
          <view class="item-address">
            <image class="item-address-svg" :src="svgStatic.address" mode="scaleToFill"></image>
            <text class="item-address-text">{{ item.address }}</text>
          </view>
        </view>
      </view>
    </view>
  </wrapper>

  <xm-tabbar></xm-tabbar>
</template>

<script lang="ts" setup>
/* component */
import xmTabbar from '@/components/xm-tabbar/xm-tabbar.vue'
import wrapper from '@/layouts/wrapper.vue'

import dayjs from 'dayjs'
// svg
import { svgStatic } from '@/common/static'
/* tools */
import { getWeekDates, getMonthDates } from '@/utils/tools'

import type { IWeekDate } from '@/utils/tools'
import { postMaintenanceList } from '@/service/maintenance/maintenance'
import { IMaintenanceItem, isMaintainType } from '@/service/maintenance/type'
import { signInPage } from '@/common/pages'
import { ref, onMounted, computed } from 'vue'

const monthDates = ref<IWeekDate[]>([])
const weekDates = ref<IWeekDate[]>(getWeekDates())
const currentMonth = ref(new Date().getMonth() + 1) // 当前月份
const currentYear = ref(new Date().getFullYear())

// 添加触摸事件相关变量
const touchstartX = ref(0)
const touchendX = ref(0)

// 加载月份数据
const loadMonthData = (year: number, month: number) => {
  monthDates.value = getMonthDates(year, month)
  // 获取到当天的日期字符串
  const today = dayjs().format('YYYY-MM-DD')
  const todayIndex = monthDates.value.findIndex(
    (date) => `${date.year}-${date.month}-${date.day}` === today,
  )
  curMonthDayIdx.value = todayIndex !== -1 ? todayIndex : 0

  // 加载当月任务数据
  fetchMonthTasks(year, month)
}

// 判断是否为今日
const isToday = (date: { year: number; month: number; day: number }) => {
  const today = dayjs()
  return today.isSame(dayjs(`${date.year}-${date.month}-${date.day}`), 'day')
}

// 切换到上个月
const preMonth = () => {
  console.log('切换到上个月前:', currentYear.value, currentMonth.value)
  if (currentMonth.value === 1) {
    currentMonth.value = 12
    currentYear.value--
  } else {
    currentMonth.value--
  }
  console.log('切换到上个月后:', currentYear.value, currentMonth.value)
  loadMonthData(currentYear.value, currentMonth.value)
  // 确保月日历保持打开状态
  isCollapsed.value = false
}

// 切换到上个月
const nextMonth = () => {
  console.log('切换到下个月前:', currentYear.value, currentMonth.value)
  if (currentMonth.value === 12) {
    currentMonth.value = 1
    currentYear.value++
  } else {
    currentMonth.value++
  }
  console.log('切换到下个月后:', currentYear.value, currentMonth.value)
  loadMonthData(currentYear.value, currentMonth.value)
  // 确保月日历保持打开状态
  isCollapsed.value = false
}
// 触摸开始事件
const handleTouchStart = (e: TouchEvent) => {
  touchstartX.value = e.touches[0].clientX
}

// 触摸结束事件
const handleTouchEnd = (e: TouchEvent) => {
  touchendX.value = e.changedTouches[0].clientX
  handleSwipe()
}

// 处理滑动逻辑
const handleSwipe = () => {
  const diff = touchstartX.value - touchendX.value
  if (Math.abs(diff) > 50) {
    // 滑动阈值
    if (diff > 0) {
      nextMonth() // 向左滑动，切换到下个月
    } else {
      preMonth() // 向右滑动，切换到上个月
    }
  }
}

onMounted(() => {
  loadMonthData(currentYear.value, currentMonth.value)
  const today = dayjs().format('YYYY-MM-DD')
  getMaintenanceList(today)
  // 加载当前周的任务数据
  weekDates.value.forEach((date) => {
    const dateStr = `${date.year}-${date.month}-${date.day}`
    if (!hasTaskDates.value[dateStr]) {
      getMaintenanceList(dateStr)
    }
  })
})

// 控制日历折叠状态
const isCollapsed = ref(true)

onMounted(() => {
  const currentDate = new Date()
  const year = currentDate.getFullYear()
  const month = currentDate.getMonth() + 1
  monthDates.value = getMonthDates(year, month)
  // 获取到当天的日期字符串
  const today = dayjs().format('YYYY-MM-DD')
  // 查找当天在 monthDates 中的索引
  const todayIndex = monthDates.value.findIndex(
    (date) => `${date.year}-${date.month}-${date.day}` === today,
  )
  // 如果找到当天的索引，更新 curMonthDayIdx
  if (todayIndex !== -1) {
    curMonthDayIdx.value = todayIndex
  }
})

// 周日历当前选中日期索引
const curDayIdx = ref<number>(
  (() => {
    const day = new Date().getDay()
    return day === 0 ? 6 : day - 1
  })(),
)
// 月日历当前选中日期索引
const curMonthDayIdx = ref<number>(0)
// 计算当前选中的日期，根据是月日历还是周日历选中状态切换
const currentDay = computed(() => {
  if (curMonthDayIdx.value !== -1 && monthDates.value[curMonthDayIdx.value]) {
    return monthDates.value[curMonthDayIdx.value]
  }
  if (curDayIdx.value !== -1 && weekDates.value[curDayIdx.value]) {
    return weekDates.value[curDayIdx.value]
  }
  // 添加默认值
  return {
    year: new Date().getFullYear(),
    month: String(new Date().getMonth() + 1).padStart(2, '0'),
    day: String(new Date().getDate()).padStart(2, '0'),
    week: '周一', // 可以根据实际情况修改默认值
  }
})

/* 更换周日历当前日期 */
const handleClickDate = (index: number) => {
  curDayIdx.value = index
  curMonthDayIdx.value = -1 // 表示当前选中的是周日历
  const dateString = `${currentDay.value.year}-${currentDay.value.month}-${currentDay.value.day}`
  getMaintenanceList(dateString)
}

/* 更换月日历当前日期 */
const handleClickMonthDate = (index: number) => {
  curMonthDayIdx.value = index
  curDayIdx.value = -1 // 表示当前选中的是月日历
  const dateString = `${currentDay.value.year}-${currentDay.value.month}-${currentDay.value.day}`
  getMaintenanceList(dateString)
}

/* 获取card头部时间 */
const getCardHeadTime = () => {
  const { year, month, day, week } = currentDay.value
  return `${year}/${month}/${day} ${week}`
}

// 添加一个存储有任务日期的对象
const hasTaskDates = ref<Record<string, boolean>>({})
// 保养任务列表
const maintenanceList = ref<IMaintenanceItem[]>([])

// 获取保养任务列表
const getMaintenanceList = (dateString: string) => {
  postMaintenanceList({
    time: dateString,
    limit: 99,
    page: 1,
  })
    .then((result) => {
      maintenanceList.value = result.list
      saveDataToStorage(result.list) // 保存到 localStorage

      // 更新有任务的日期
      hasTaskDates.value[dateString] = result.list.length > 0
    })
    .catch((err) => {
      loadDataFromStorage() // 从 localStorage 加载数据
    })
}

// 添加获取当月所有任务的方法
const fetchMonthTasks = async (year: number, month: number) => {
  try {
    const result = await postMaintenanceList({
      time: `${year}-${String(month).padStart(2, '0')}`,
      limit: 9999,
      page: 1,
    })
    // 更新有任务的日期
    result.list.forEach((item) => {
      const date = dayjs(item.maintTime).format('YYYY-MM-DD')
      hasTaskDates.value[date] = true
    })
  } catch (err) {
    console.error('获取当月任务失败:', err)
  }
}

// 存储数据到 localStorage
const saveDataToStorage = (data) => {
  uni.setStorageSync('maintenanceList', JSON.stringify(data))
}

// 从 localStorage 加载数据
const loadDataFromStorage = () => {
  const storedData = uni.getStorageSync('maintenanceList')
  if (storedData) {
    maintenanceList.value = JSON.parse(storedData)
  }
}

// 页面初始化时立即加载当前日期的保养任务
onMounted(() => {
  const today = dayjs().format('YYYY-MM-DD')
  getMaintenanceList(today)
})
// 小程序启动，或从后台进入前台显示的时候触发，页面显示时重新加载数据
onShow(() => {
  // 隐藏底部标签栏
  if (process.env.UNI_PLATFORM === 'h5') {
    uni.hideTabBar()
  }
})

/* 根据item的状态返回颜色、文字 */
type itemType = 'color' | 'text'
const maintenanceColorArray = ['wait', 'finish', 'current', 'timeout']
const maintenanceTypeArray = ['待维保', '已维保', '进行中', '逾期签到']
/* 根据item的状态返回颜色、文字 */
const getItemInfoByMaintenanceType = (type: itemType, isMaintain: isMaintainType) => {
  if (type === 'color') {
    return `font-${maintenanceColorArray[isMaintain - 1]}`
  }

  if (type === 'text') {
    return maintenanceTypeArray[isMaintain - 1]
  }
}

const handleSignIn = (todo: IMaintenanceItem) => {
  uni.navigateTo({ url: signInPage + `?id=${todo.id}` })
}

// 切换日历折叠状态
const toggleCalendar = () => {
  isCollapsed.value = !isCollapsed.value
}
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
$color-date-select-bg: rgb(121, 121, 121);
$color-date-select-border: rgb(169, 139, 152);
$color-card-item-border: rgb(137, 175, 255);
$color-card-item-maintenance: rgb(88, 90, 102);
$color-address: rgb(20, 21, 17);
$color-card-head: rgb(51, 51, 51); // 替换为实际颜色值
$color-card-item-box-shadow: 0px 0px 10px 0px rgba(0, 0, 0, 0.1); // 替换为实际颜色值

.time-header {
  flex-shrink: 0;
  .page-title {
    @extend %font-size-xl;
    height: $rpx-32;
    margin-left: $rpx-12;
    font-weight: 700;
    line-height: 1.2;
    color: $color-maintenance-title;
  }
  // 周日历
  .week {
    margin-top: $rpx-8;
    .weekdays {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: $rpx-8;
      margin-bottom: $rpx-8;
      text-align: center;
      color: $color-date;
    }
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
  // 折叠按钮样式
  .toggle-button {
    text-align: center;
    padding: $rpx-10 0;
    color: $color-primary;
    cursor: pointer;
    .toggle-icon {
      display: inline-block;
      transition: transform 0.3s ease-in-out;
      color: $color-primary;
    }
  }
  // 月日历
  .month {
    margin-top: $rpx-8;
    .weekdays {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: $rpx-8;
      margin-bottom: $rpx-8;
      text-align: center;
    }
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
  // card
  .card-head {
    @extend %flex-center;
    gap: $rpx-9;
    justify-content: flex-start;
    width: 100%;
    height: $rpx-64;
    padding: $rpx-11 $rpx-10 $rpx-27;
    margin-top: $rpx-10;
    background: $color-card-head;
    border-radius: $rpx-20 $rpx-20 0 0;
    .head-circle {
      width: $rpx-8;
      height: $rpx-8;
      margin-left: $rpx-9;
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
// content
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
      gap: $rpx-6;
      justify-content: flex-start;
      height: $rpx-130;
      padding: $rpx-12 $rpx-16 $rpx-12 $rpx-14;

      background: $color-white;
      border-color: $color-card-item-border;
      border-style: solid;
      border-width: $rpx-1 $rpx-1 $rpx-1 $rpx-3;
      border-radius: $rpx-14 $rpx-12 $rpx-12 $rpx-14;
      box-shadow: 0px $rpx-4 $rpx-8 0px $color-card-item-box-shadow;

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
    }
  }
}

.no-maintenance-tasks {
  @extend %flex-center;
  height: $rpx-64; // 可根据实际需求调整高度
  font-size: $rpx-24; // 可根据实际需求调整字体大小
  color: #999; // 可根据实际需求调整文字颜色
}
.day-empty {
  visibility: hidden; // 或者设置其他样式来隐藏空白占位
}

.day {
  position: relative;

  .task-dot {
    position: absolute;
    bottom: 2px;
    left: 50%;
    transform: translateX(-50%);
    width: 4px;
    height: 4px;
    border-radius: 50%;
    background-color: #cd853f;
  }

  &.has-task {
    border: 1px solid #cd853f !important;
  }
}
</style>
