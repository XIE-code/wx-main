<route lang="json5" type="page">
{
  style: {
    navigationBarTitleText: '保养',
  },
}
</route>

<template>
  <wrapper paddingType="top" :paddingBottom="90">
    <view class="time-header">
      <!-- 顶部年月 + 箭头 + 右上角图标 -->
      <view class="header-top-bar">
        <view class="month-switch">
          <wd-icon name="arrow-left" @click="preMonth()" color="#0083ff"></wd-icon>
          <view class="page-title">{{ currentDay.year }}年{{ currentDay.month }}月</view>
          <wd-icon name="arrow-right" @click="nextMonth()" color="#0083ff"></wd-icon>
        </view>
        <!-- 右上角时钟图标 -->
        <wd-icon name="clock" class="header-right-icon" />
      </view>

      <!-- 图例：有维修计划 / 无维修计划 -->
      <view class="legend-row" v-if="currentTab === 'maintenance'">
        <view class="legend-item">
          <view class="square orange"></view>
          <text>有维修计划</text>
        </view>
        <view class="legend-item">
          <view class="square empty"></view>
          <text>无维修计划</text>
        </view>
      </view>
      <view class="legend-row" v-if="currentTab === 'annual'">
        <view class="legend-item">
          <view class="square annual"></view>
          <text>有年审工单</text>
        </view>
      </view>

      <!-- 周日历 -->
      <view class="week" v-if="isCollapsed">
        <!-- 星期表头：周一、周二...周日 -->
        <view class="weekdays">
          <view v-for="day in ['周一', '周二', '周三', '周四', '周五', '周六', '周日']" :key="day">
            {{ day }}
          </view>
        </view>
        <view class="week-days">
          <view
            :class="`day ${
              currentTab === 'maintenance' ? 'maintenance-highlight' : 'annual-highlight'
            } ${idx === curDayIdx ? 'day-selected' : ''} ${
              hasTaskDates[`${date.year}-${date.month}-${date.day}`] ? 'has-task' : ''
            }`"
            v-for="(date, idx) in weekDates"
            :key="`week-${date.year}-${date.month}-${date.day}`"
            @click="handleClickDate(idx)"
          >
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
        <wd-icon
          :name="isCollapsed ? 'arrow-down' : 'arrow-up'"
          class="toggle-icon"
          size="32rpx"
          color="#1e90ff"
        ></wd-icon>
        <text class="toggle-text">{{ isCollapsed ? '展开' : '收起' }}</text>
      </view>

      <!-- 月日历部分 -->
      <view
        v-if="!isCollapsed"
        class="month"
        @touchstart="handleTouchStart"
        @touchend="handleTouchEnd"
      >
        <view class="weekdays">
          <view v-for="day in ['周一', '周二', '周三', '周四', '周五', '周六', '周日']" :key="day">
            {{ day }}
          </view>
        </view>
        <view class="month-days">
          <view
            v-for="(date, idx) in monthDates"
            :key="`month-${date.year}-${date.month}-${date.day || idx}`"
            :class="[
              'day',
              currentTab === 'maintenance' ? 'maintenance-highlight' : 'annual-highlight',
              idx === curMonthDayIdx ? 'day-selected' : '',
              date.isEmpty ? 'day-empty' : '',
              !date.isEmpty && hasTaskDates[`${date.year}-${date.month}-${date.day}`]
                ? 'has-task'
                : '',
            ]"
            @click="handleClickMonthDate(idx)"
          >
            <span class="day-num">{{ date.day }}</span>
            <!-- 添加蓝色小点 -->
            <view
              v-if="!date.isEmpty && hasTaskDates[`${date.year}-${date.month}-${date.day}`]"
              class="task-dot"
            ></view>
          </view>
        </view>
      </view>

      <!-- 蓝色按钮：点击查看年审排班 -->
      <view
        class="tab-switch-btn"
        :class="currentTab === 'maintenance' ? 'btn-maintenance' : 'btn-annual'"
        @click="fetchData(currentDay.year + '-' + currentDay.month + '-' + currentDay.day)"
      >
        <wd-icon name="list"></wd-icon>
        <text>点击查看{{ tabTitle }}</text>
      </view>

      <!-- 选中日期标题 2026/07/28 周二 -->
      <view class="date-heading">
        <view class="date-heading-left">
          <view class="orange-dot"></view>
          <text class="date-text">{{ getCardHeadTime() }}</text>
        </view>
        <view class="date-heading-right">
          <!-- 批量模式切换按钮 -->
          <view class="batch-toggle-btn" @click="toggleBatchMode">
            <wd-icon :name="batchMode ? 'close' : 'checklist'" size="28rpx" color="#fff"></wd-icon>
            <text>{{ batchMode ? '退出批量' : '批量转发用户签名' }}</text>
          </view>
        </view>
      </view>

      <!-- 批量操作栏 -->
      <view class="batch-actions" v-if="batchMode">
        <view class="batch-info">
          <wd-icon name="check" size="28rpx" color="#fff"></wd-icon>
          <text>已选 {{ selectedIds.length }} 个工单</text>
        </view>
        <view class="batch-buttons">
          <view class="batch-btn-select-all" @click="toggleSelectAll">
            <text>{{ selectedIds.length === availableOrders.length ? '取消全选' : '全选' }}</text>
          </view>
          <!-- 分享按钮 - 先获取凭证再触发分享 -->
          <button
            class="batch-btn-submit"
            open-type="share"
            :disabled="selectedIds.length === 0 || fetchingBatchToken"
            @click="batchForwardToProperty"
          >
            <wd-icon v-if="fetchingBatchToken" name="loading" size="18px" color="#764ba2"></wd-icon>
            <wd-icon v-else name="share" size="18px"></wd-icon>
            <text>{{ fetchingBatchToken ? '获取凭证中...' : '转发物业签字' }}</text>
          </button>
        </view>
      </view>
    </view>

    <!-- 列表区域 -->
    <view class="content">
      <view class="scroll-box">
        <view v-if="maintenanceList.length === 0" class="no-maintenance-tasks">
          今日暂无维保任务
        </view>

        <!-- 日常维保卡片 -->
        <template v-if="currentTab === 'maintenance'">
          <view
            class="card-item"
            :class="[
              { 'card-item-running': item.isMaintain === 3 },
              { 'card-item-selected': batchMode && selectedIds.includes(item.id) },
              { 'card-item-disabled': batchMode && !isSelectable(item) },
            ]"
            v-for="(item, idx) in maintenanceList"
            :key="idx"
            @click="handleCardClick(item)"
          >
            <!-- 批量模式显示checkbox -->
            <view class="card-checkbox" v-if="batchMode" @click.stop="toggleSelect(item.id)">
              <wd-icon
                :name="selectedIds.includes(item.id) ? 'check-circle' : 'circle'"
                size="32rpx"
                :color="selectedIds.includes(item.id) ? '#4CAF50' : '#ccc'"
              />
            </view>
            <view
              class="card-content"
              :class="{ 'card-content-disabled': batchMode && !isSelectable(item) }"
            >
              <view class="card-title-row">
                <text class="ele-name">{{ item.eleName }}</text>
                <!-- 已维保(2)不显示增加维保计划按钮 -->
                <view
                  v-if="item.isMaintain !== 2"
                  class="card-add-plan-btn"
                  @click.stop="handleAddPlan(item)"
                >
                  <wd-icon name="add" size="24rpx" color="#fff"></wd-icon>
                  <text>调整维保计划</text>
                </view>
              </view>
              <view class="item-row">保养类型：{{ item.maintType }}</view>
              <view class="item-row">
                保养状态：
                <text :class="getItemInfoByMaintenanceType('color', item.isMaintain)">
                  {{ getItemInfoByMaintenanceType('text', item.isMaintain) }}
                </text>
              </view>
              <view class="item-row">
                是否已签名：{{ item.is_property_sign === 1 ? '已签' : '未签' }}
              </view>
              <view class="item-address">
                <image class="item-address-svg" :src="svgStatic.address" mode="scaleToFill"></image>
                <text class="item-address-text">{{ item.address || '无' }}</text>
              </view>
            </view>
          </view>
        </template>
        <!-- 年审卡片 -->
        <template v-if="currentTab === 'annual'">
          <view class="card-item" v-for="(item, idx) in maintenanceList" :key="idx">
            <view class="card-title-row">
              <text class="ele-name">{{ item.eleName }}</text>
              <text class="status-tag" :class="tagClass(item.isMaintain)">
                {{ getItemInfoAnnual('text', item.isMaintain) }}
              </text>
            </view>
            <view class="item-row">年审类型：{{ item.maintType }}</view>
            <view class="item-row">保养时间：{{ item.maintTime }}</view>
            <view class="item-row">
              保养状态：
              <text :class="getItemInfoAnnual('color', item.isMaintain)">
                {{ getItemInfoAnnual('text', item.isMaintain) }}
              </text>
            </view>
            <view class="item-address">
              <image class="item-address-svg" :src="svgStatic.address" mode="scaleToFill"></image>
              <text class="item-address-text">{{ item.address }}</text>
            </view>
          </view>
        </template>
      </view>
    </view>
    <view v-if="popupVisible" class="popup-mask" @touchmove.stop.prevent>
      <view class="popup-content">
        <text class="popup-title">使用单位签字</text>

        <JpSignature
          ref="signatureRef"
          canvasId="signCanvas"
          :width="canvasWidth"
          :height="canvasHeight"
          :lineColor="'#000'"
          :lineWidth="4"
        />

        <view class="popup-actions">
          <button @click="cancelSignature" style="width: 200rpx; height: 80rpx">取消</button>
          <button type="warn" @click="undo" style="width: 200rpx; height: 80rpx">撤消</button>
          <button type="primary" @click="confirmSignature" style="width: 200rpx; height: 80rpx">
            确认
          </button>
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
/* api */
import dayjs from 'dayjs'
// svg
import { svgStatic } from '@/common/static'
/* tools */
import { getWeekDates, getMonthDates } from '@/utils/tools'

import type { IWeekDate } from '@/utils/tools'
import { postMaintenanceList, postPropertyShareTicket } from '@/service/maintenance/maintenance'
import { postAnnualAudit } from '@/service/Annual/annual'
import { IMaintenanceItem, isMaintainType } from '@/service/maintenance/type'
import { signInPage, repairAdjustPlanTimePage, propertySignPage } from '@/common/pages'
import { ref, onMounted, computed, onBeforeUnmount } from 'vue'
import { onShareAppMessage } from '@dcloudio/uni-app'
const monthDates = ref<IWeekDate[]>([])
const weekDates = ref<IWeekDate[]>(getWeekDates())
const currentMonth = ref(new Date().getMonth() + 1)
const currentYear = ref(new Date().getFullYear())

const touchstartX = ref(0)
const touchendX = ref(0)

// 批量选择相关
const batchMode = ref(false)
const selectedIds = ref<number[]>([])

// 批量分享相关
const batchShareData = ref<{ ids: string; names: string; signToken: string } | null>(null)
const batchShareReady = ref(false)
const fetchingBatchToken = ref(false)

const isSelectable = (item: IMaintenanceItem) => {
  if (item.is_property_sign === 1) {
    return false
  }
  return item.isMaintain === 2 || item.isMaintain === 3
}

// 可选择的工单列表
const availableOrders = computed(() => {
  return maintenanceList.value.filter((item) => isSelectable(item))
})

// 切换批量模式
const toggleBatchMode = () => {
  batchMode.value = !batchMode.value
  if (!batchMode.value) {
    selectedIds.value = []
    batchShareData.value = null
    batchShareReady.value = false
  }
}

const toggleSelect = (id: number) => {
  if (!batchMode.value) {
    console.warn('非批量模式，忽略选择操作')
    return
  }

  const index = selectedIds.value.indexOf(id)
  if (index > -1) {
    selectedIds.value.splice(index, 1)
    // 取消选择后重置分享状态
    batchShareData.value = null
    batchShareReady.value = false
  } else {
    const item = maintenanceList.value.find((i) => i.id === id)
    if (item && isSelectable(item)) {
      selectedIds.value.push(id)
    } else {
      uni.showToast({ title: '该工单不可选择', icon: 'none' })
    }
  }
}

// 全选/取消全选
const toggleSelectAll = () => {
  if (selectedIds.value.length === availableOrders.value.length) {
    selectedIds.value = []
    batchShareData.value = null
    batchShareReady.value = false
  } else {
    selectedIds.value = availableOrders.value.map((item) => item.id)
  }
}

// 卡片点击处理
const handleCardClick = (item: IMaintenanceItem) => {
  if (batchMode.value) {
    // 批量模式下点击卡片切换选择
    toggleSelect(item.id)
  } else {
    // 非批量模式下跳转到签到页
    handleSignIn(item)
  }
}

// 批量转发到物业签字 - 获取分享凭证，然后通过微信分享
const batchForwardToProperty = async () => {
  if (selectedIds.value.length === 0) {
    uni.showToast({ title: '请至少选择一个工单', icon: 'none' })
    return
  }

  const selectedItems = maintenanceList.value.filter(
    (item) => selectedIds.value.includes(item.id) && isSelectable(item),
  )

  if (selectedItems.length === 0) {
    uni.showToast({ title: '所选工单不可签字', icon: 'none' })
    return
  }

  // 检查是否有已签名的工单
  const hasSigned = selectedItems.some((item) => item.is_property_sign === 1)
  if (hasSigned) {
    const confirmResult = await new Promise<boolean>((resolve) => {
      uni.showModal({
        title: '提示',
        content: '部分工单已签字，是否继续？',
        success: (res) => {
          resolve(res.confirm)
        },
      })
    })
    if (!confirmResult) return
  }

  // 如果已经有凭证且工单没变化，直接触发分享
  if (batchShareReady.value && batchShareData.value) {
    // 检查工单是否一致
    const currentIds = selectedIds.value.sort().join(',')
    const cachedIds = batchShareData.value.ids.split(',').sort().join(',')
    if (currentIds === cachedIds) {
      // 直接触发分享，由 onShareAppMessage 处理
      return
    }
  }

  // 获取选中工单的名称映射
  const orderNamesMap = selectedItems.reduce(
    (acc, item) => {
      acc[item.id] = item.eleName || `电梯-${item.id}`
      return acc
    },
    {} as Record<number, string>,
  )

  // 获取分享凭证
  try {
    fetchingBatchToken.value = true
    uni.showLoading({ title: '获取分享凭证...', mask: true })

    // 调用获取分享凭证接口（使用第一个工单ID）
    const firstId = selectedIds.value[0]
    const result = await postPropertyShareTicket({ id: firstId })
    const token = result.signToken?.trim() || ''

    if (token) {
      batchShareData.value = {
        ids: selectedIds.value.join(','),
        names: encodeURIComponent(JSON.stringify(orderNamesMap)),
        signToken: token,
      }
      batchShareReady.value = true
      uni.showToast({ title: '凭证已获取，请点击转发按钮', icon: 'success' })
    } else {
      uni.showToast({ title: '凭证为空，请重试', icon: 'none' })
      batchShareReady.value = false
    }
  } catch (error: any) {
    console.error('获取分享凭证失败:', error)
    uni.showToast({ title: error?.msg || '获取凭证失败，请重试', icon: 'none' })
    batchShareReady.value = false
  } finally {
    fetchingBatchToken.value = false
    uni.hideLoading()
  }
}

// ==================== 微信分享配置 ====================
onShareAppMessage(() => {
  // 优先使用批量分享数据
  if (batchShareData.value && batchShareReady.value) {
    const { ids, names, signToken } = batchShareData.value
    const count = selectedIds.value.length
    return {
      title: `贵单位有 ${count} 台电梯已完成保养，请签名确认`,
      path: `/pages-sub/sign-in/property-sign-share?ids=${ids}&names=${names}&token=${encodeURIComponent(signToken)}&batch=true`,
      // ✅ 分享成功后跳转到签字页面
      success() {
        console.log('分享成功')
        // 跳转到签字页面
        uni.navigateTo({
          url: `/pages-sub/sign-in/property-sign-share?ids=${ids}&names=${names}&token=${encodeURIComponent(signToken)}&batch=true`,
        })
        // 重置分享状态
        batchShareData.value = null
        batchShareReady.value = false
        batchMode.value = false
        selectedIds.value = []
      },
      // 分享失败
      fail() {
        console.log('分享失败或取消')
        uni.showToast({ title: '分享已取消', icon: 'none' })
      },
    }
  }

  return {
    title: '电梯维保签字确认',
    path: '/pages-sub/sign-in/property-sign-share',
  }
})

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
  handleSwipe()
}

const handleSwipe = () => {
  const diff = touchstartX.value - touchendX.value
  if (Math.abs(diff) > 50) {
    if (diff > 0) nextMonth()
    else preMonth()
  }
}

const isCollapsed = ref(true)
const currentTab = ref('maintenance')
const tabTitle = computed(() => (currentTab.value === 'maintenance' ? '年审排班' : '日常维保任务'))

const fetchData = (dateString: string) => {
  if (currentTab.value === 'maintenance') {
    handleAnnualAudit(dateString)
    currentTab.value = 'annual'
    uni.showToast({ title: '切换年审排班成功', icon: 'none' })
  } else {
    getMaintenanceList(dateString)
    currentTab.value = 'maintenance'
    uni.showToast({ title: '切换日常维保任务成功', icon: 'none' })
  }
  loadMonthData(currentYear.value, currentMonth.value)
}

onMounted(() => {
  const currentDate = new Date()
  const year = currentDate.getFullYear()
  const month = currentDate.getMonth() + 1
  loadMonthData(year, month)
  const today = dayjs().format('YYYY-MM-DD')
  getMaintenanceList(today)
  const todayIndex = monthDates.value.findIndex(
    (date) => `${date.year}-${date.month}-${date.day}` === today,
  )
  if (todayIndex !== -1) curMonthDayIdx.value = todayIndex

  // 监听刷新事件
  uni.$on('refreshMaintenanceData', refreshCurrentData)
})

// 页面销毁前移除监听
onBeforeUnmount(() => {
  uni.$off('refreshMaintenanceData', refreshCurrentData)
})

// 刷新当前数据的方法
const refreshCurrentData = () => {
  const dateString = `${currentDay.value.year}-${currentDay.value.month}-${currentDay.value.day}`
  // 刷新当月任务数据（更新日历标记）
  fetchMonthTasks(currentYear.value, currentMonth.value)
  // 刷新列表数据
  if (currentTab.value === 'maintenance') {
    getMaintenanceList(dateString)
  } else {
    handleAnnualAudit(dateString)
  }
  // 重置批量分享状态
  batchShareData.value = null
  batchShareReady.value = false
}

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

const handleClickDate = (index: number) => {
  curDayIdx.value = index
  curMonthDayIdx.value = -1
  const dateString = `${currentDay.value.year}-${currentDay.value.month}-${currentDay.value.day}`
  if (currentTab.value === 'maintenance') getMaintenanceList(dateString)
  else handleAnnualAudit(dateString)
}

const handleClickMonthDate = (index: number) => {
  curMonthDayIdx.value = index
  curDayIdx.value = -1
  const dateString = `${currentDay.value.year}-${currentDay.value.month}-${currentDay.value.day}`
  if (currentTab.value === 'maintenance') getMaintenanceList(dateString)
  else handleAnnualAudit(dateString)
}

const getCardHeadTime = () => {
  const { year, month, day, week } = currentDay.value
  return `${year}/${month}/${day} ${week}`
}

const hasTaskDates = ref<Record<string, boolean>>({})
const maintenanceList = ref<IMaintenanceItem[]>([])

const getMaintenanceList = (dateString: string) => {
  postMaintenanceList({
    time: dateString,
    limit: 99,
    page: 1,
  })
    .then((result) => {
      maintenanceList.value = result.list
      saveDataToStorage(result.list)
      hasTaskDates.value[dateString] = result.list.length > 0
      // 退出批量模式
      batchMode.value = false
      selectedIds.value = []
      batchShareData.value = null
      batchShareReady.value = false
    })
    .catch(() => loadDataFromStorage())
}

const fetchMonthTasks = async (year: number, month: number) => {
  try {
    // 先清空
    hasTaskDates.value = {}
    const monthStr = `${year}-${String(month).padStart(2, '0')}`

    if (currentTab.value === 'maintenance') {
      const maintResult = await postMaintenanceList({
        time: monthStr,
        limit: 9999,
        page: 1,
      })
      maintResult.list.forEach((item) => {
        const date = dayjs(item.maintTime).format('YYYY-MM-DD')
        hasTaskDates.value[date] = true
      })
    } else {
      const annualResult = await postAnnualAudit({
        time: monthStr,
        limit: 9999,
        page: 1,
      })
      annualResult.list.forEach((item) => {
        const date = dayjs(item.maintTime).format('YYYY-MM-DD')
        hasTaskDates.value[date] = true
      })
    }
  } catch (err) {
    console.error('获取当月任务失败:', err)
  }
}

const saveDataToStorage = (data) => {
  uni.setStorageSync('maintenanceList', JSON.stringify(data))
}
const loadDataFromStorage = () => {
  const storedData = uni.getStorageSync('maintenanceList')
  if (storedData) maintenanceList.value = JSON.parse(storedData)
}

onShow(() => {
  if (process.env.UNI_PLATFORM === 'h5') uni.hideTabBar()

  // #ifdef MP-WEIXIN
  // 显示分享菜单
  wx.showShareMenu({
    withShareTicket: true,
    menus: ['shareAppMessage'],
  })
  // #endif
})

type itemType = 'color' | 'text'
const maintenanceColorArray = ['wait', 'finish', 'current', 'timeout']
const maintenanceTypeArray = ['待维保', '已维保', '进行中', '逾期签到']
const getItemInfoByMaintenanceType = (type: itemType, isMaintain: isMaintainType) => {
  if (type === 'color') return `font-${maintenanceColorArray[isMaintain - 1]}`
  if (type === 'text') return maintenanceTypeArray[isMaintain - 1]
}

const getItemInfoAnnual = (type: itemType, isMaintain: number) => {
  const statusMap = {
    0: { color: 'wait', text: '未开始' },
    2: { color: 'finish', text: '已完成' },
    3: { color: 'current', text: '进行中' },
    4: { color: 'timeout', text: '逾期签到' },
  }
  if (type === 'color') return `font-${statusMap[isMaintain]?.color || 'wait'}`
  if (type === 'text') return statusMap[isMaintain]?.text || '未知状态'
}

// 标签样式class映射（用于年审卡片）
const tagClass = (status: number) => {
  const map = {
    0: 'tag-wait',
    2: 'tag-finish',
    3: 'tag-running',
    4: 'tag-timeout',
  }
  return map[status] || 'tag-wait'
}

const handleSignIn = (todo: IMaintenanceItem) => {
  uni.navigateTo({ url: signInPage + `?id=${todo.id}` })
}

const toggleCalendar = () => {
  isCollapsed.value = !isCollapsed.value
}

const handleAnnualAudit = (dateString: string) => {
  postAnnualAudit({
    limit: 10,
    page: 1,
    time: dateString,
  })
    .then((res) => {
      maintenanceList.value = res.list
      saveDataToStorage(res.list)
      res.list.forEach((item) => {
        const date = dayjs(item.maintTime).format('YYYY-MM-DD')
        hasTaskDates.value[date] = true
      })
      // 退出批量模式
      batchMode.value = false
      selectedIds.value = []
      batchShareData.value = null
      batchShareReady.value = false
    })
    .catch(() => {
      uni.showToast({ title: '年审排班失败', icon: 'none' })
    })
}

// 增加维保计划 - 传递工单数据到调整页
const handleAddPlan = (item?: IMaintenanceItem) => {
  if (item) {
    // 有工单数据时，将完整数据编码后传递
    const itemData = encodeURIComponent(JSON.stringify(item))
    uni.navigateTo({
      url: `${repairAdjustPlanTimePage}?data=${itemData}`,
    })
  } else {
    // 无工单数据时（顶部按钮），直接跳转
    uni.navigateTo({ url: repairAdjustPlanTimePage })
  }
}

// 签名弹窗相关
const popupVisible = ref(false)
const canvasWidth = ref(0)
const canvasHeight = ref(0)
const signatureRef = ref<any>(null)

const openSignaturePopup = () => {
  popupVisible.value = true
}

const cancelSignature = () => {
  popupVisible.value = false
  signatureRef.value?.clear()
}

const undo = () => {
  if (signatureRef.value) {
    signatureRef.value.undo()
  }
}

const confirmSignature = () => {
  if (!signatureRef.value) {
    uni.showToast({ title: '签名组件未加载', icon: 'none' })
    return
  }
  if (signatureRef.value.isEmpty()) {
    uni.showToast({ title: '请先签字', icon: 'none' })
    return
  }
  signatureRef.value.canvasToTempFilePath({
    success: (res) => {
      if (res.isEmpty) {
        uni.showToast({ title: '请先签字', icon: 'none' })
        return
      }
      if (res.tempFilePath) {
        // 处理签名提交逻辑
        uni.showToast({ title: '签名成功', icon: 'success' })
        popupVisible.value = false
      }
    },
    fail: () => {
      uni.showToast({ title: '保存签名失败', icon: 'none' })
    },
  })
}

// 暴露刷新方法给父页面（调整页返回时调用）
defineExpose({
  refreshData: () => {
    const dateString = `${currentDay.value.year}-${currentDay.value.month}-${currentDay.value.day}`
    if (currentTab.value === 'maintenance') {
      getMaintenanceList(dateString)
    } else {
      handleAnnualAudit(dateString)
    }
  },
})
</script>

<style lang="scss" scoped>
$color-orange: #ff982b;
$color-blue: #1e90ff;
$color-green: #67c23a;
$color-gray-text: #777;

.time-header {
  padding: 0 $rpx-16;

  .header-top-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    .month-switch {
      display: flex;
      align-items: center;
      justify-content: center;
      flex: 1;

      .page-title {
        font-size: 48rpx;
        font-weight: bold;
        margin: 0 $rpx-16;
        height: auto;
        line-height: 1.2;
      }
    }
    .header-right-icon {
      font-size: 44rpx;
    }
  }

  // 图例
  .legend-row {
    display: flex;
    align-items: center;
    margin-top: $rpx-12;
    gap: $rpx-24;
    .legend-item {
      display: flex;
      align-items: center;
      gap: $rpx-8;
      font-size: 24rpx;
    }
    .square {
      width: $rpx-18;
      height: $rpx-18;
      border-radius: 2rpx;
      &.orange {
        background: $color-orange;
      }
      &.empty {
        border: 1px solid #999;
        background: #fff;
      }
      &.annual {
        background: #ff4500;
      }
    }
  }

  // 周日历
  .week {
    margin-top: $rpx-20;
    .weekdays {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      text-align: center;
      font-size: 26rpx;
      color: #888;
      margin-bottom: $rpx-8;
    }
    .week-days {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: $rpx-4;
      .day {
        text-align: center;
        padding: $rpx-12 0;
        border-radius: $rpx-12;
        font-size: 32rpx;
        position: relative;
        border: 1px solid #f0f0f0;
        .day-num {
          font-weight: 500;
          color: #797979;
        }
      }
      .day-selected {
        background: #f8ede2;
        border-color: #a98b98;
      }
      .day-selected .day-num {
        color: #333;
      }
    }
  }

  // 月日历
  .month {
    margin-top: $rpx-20;
    .weekdays {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      text-align: center;
      font-size: 26rpx;
      color: #888;
      margin-bottom: $rpx-8;
    }
    .month-days {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: $rpx-4;
      .day {
        text-align: center;
        padding: $rpx-12 0;
        border-radius: $rpx-12;
        font-size: 32rpx;
        position: relative;
        border: 1px solid #f0f0f0;
        .day-num {
          font-weight: 500;
          color: #797979;
        }
      }
      .day-selected {
        background: #f8ede2;
        border-color: #a98b98;
      }
      .day-selected .day-num {
        color: #333;
      }
      .day-empty {
        visibility: hidden;
      }
    }
  }

  // 折叠箭头
  .toggle-button {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: $rpx-10 0;
    gap: $rpx-8;
    cursor: pointer;

    .toggle-icon {
      font-size: 32rpx;
      color: gray;
      transition: transform 0.3s ease;
    }

    .toggle-text {
      font-size: 24rpx;
      color: #999;
    }
  }

  // 切换按钮 - 动态渐变
  .tab-switch-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: $rpx-8;
    color: #fff;
    border-radius: 0;
    padding: $rpx-16 0;
    margin-top: $rpx-12;
    font-size: 30rpx;
    transition: all 0.3s ease;
    cursor: pointer;

    &.btn-maintenance {
      background: linear-gradient(135deg, #2563eb, #1890ff);
    }

    &.btn-annual {
      background: linear-gradient(135deg, #f59e0b, #fbbf24);
    }

    &:active {
      opacity: 0.8;
      transform: scale(0.98);
    }
  }

  // 日期标题
  .date-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: $rpx-16;
    padding-bottom: $rpx-12;

    .date-heading-left {
      display: flex;
      align-items: center;
      gap: $rpx-12;

      .orange-dot {
        width: $rpx-16;
        height: $rpx-16;
        border-radius: 50%;
        background: $color-orange;
      }
      .date-text {
        font-size: 32rpx;
        font-weight: 500;
        color: #333;
      }
    }

    .date-heading-right {
      .batch-toggle-btn {
        display: flex;
        align-items: center;
        gap: $rpx-8;
        padding: $rpx-8 $rpx-16;
        background: linear-gradient(135deg, #4caf50, #45a049);
        border-radius: $rpx-20;
        font-size: 24rpx;
        color: #fff;
        cursor: pointer;
        transition: all 0.3s ease;

        &:active {
          opacity: 0.8;
          transform: scale(0.95);
        }
      }
    }
  }

  // 批量操作栏
  .batch-actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: $rpx-12 $rpx-16;
    margin-top: $rpx-12;
    margin-bottom: $rpx-16;
    background: linear-gradient(135deg, #667eea, #764ba2);
    border-radius: $rpx-12;
    color: #fff;

    .batch-info {
      display: flex;
      align-items: center;
      gap: $rpx-8;
      font-size: 26rpx;
    }

    .batch-buttons {
      display: flex;
      align-items: center;
      gap: $rpx-12;

      .batch-btn-select-all {
        padding: $rpx-6 $rpx-16;
        font-size: 22rpx;
        color: #fff;
        background: rgba(255, 255, 255, 0.2);
        border-radius: $rpx-12;
        cursor: pointer;

        &:active {
          opacity: 0.7;
        }
      }

      .batch-btn-submit {
        display: flex;
        align-items: center;
        gap: $rpx-6;
        padding: $rpx-6 $rpx-16;
        font-size: 22rpx;
        color: #764ba2;
        background: #fff;
        border-radius: $rpx-12;
        cursor: pointer;
        border: none;
        min-height: 56rpx;

        &:active:not(:disabled) {
          opacity: 0.8;
          transform: scale(0.95);
        }

        &:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      }
    }
  }
}

// 列表卡片
.content {
  flex-grow: 1;
  padding: 0 $rpx-16 $rpx-16;
  .scroll-box {
    display: flex;
    flex-direction: column;
    gap: $rpx-16;

    .no-maintenance-tasks {
      text-align: center;
      padding: $rpx-60 0;
      color: #999;
    }

    .card-item {
      display: flex;
      align-items: flex-start;
      gap: $rpx-12;
      background: #fff;
      border-radius: $rpx-12;
      padding: $rpx-20;
      border-left: 3px solid #89afff;
      box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.06);
      transition: all 0.3s ease;
      cursor: pointer;

      .card-checkbox {
        flex-shrink: 0;
        padding-top: $rpx-4;
      }

      .card-content {
        flex: 1;
        min-width: 0;

        &.card-content-disabled {
          opacity: 0.5;
        }
      }

      &.card-item-selected {
        border-left-color: #4caf50;
        background: #f0f8f0;
        box-shadow: 0 2rpx 16rpx rgba(76, 175, 80, 0.2);
      }

      &.card-item-disabled {
        opacity: 0.5;
        border-left-color: #ccc;
        cursor: not-allowed;
      }

      &:active:not(.card-item-disabled) {
        opacity: 0.8;
        transform: scale(0.98);
      }

      .card-title-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: $rpx-12;
        padding-bottom: $rpx-12;
        position: relative;
        gap: $rpx-12;

        &::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 1px;
          background: #f0f0f0;
        }

        .ele-name {
          font-size: 34rpx;
          font-weight: bold;
          color: #333;
          flex: 1;
          min-width: 0;
        }

        .status-tag {
          padding: $rpx-4 $rpx-12;
          border-radius: $rpx-20;
          font-size: 24rpx;
          font-weight: 500;
          flex-shrink: 0;

          &.tag-finish {
            background: #e8f5e9;
            color: #4caf50;
          }
          &.tag-wait {
            background: #f5f5f5;
            color: #999;
          }
          &.tag-running {
            background: #e3f2fd;
            color: #2196f3;
          }
          &.tag-timeout {
            background: #ffebee;
            color: #f44336;
          }
        }

        .card-add-plan-btn {
          display: flex;
          align-items: center;
          gap: 8rpx;
          padding: 10rpx 28rpx;
          background: linear-gradient(135deg, #f59e0b, #f97316);
          border-radius: 28rpx;
          font-size: 26rpx;
          font-weight: 500;
          color: #fff;
          cursor: pointer;
          white-space: nowrap;
          transition: all 0.3s ease;
          box-shadow: 0 4rpx 16rpx rgba(245, 158, 11, 0.35);
          flex-shrink: 0;
          min-height: 56rpx;
          border: none;

          .wd-icon {
            font-size: 28rpx !important;
          }

          &:active {
            opacity: 0.8;
            transform: scale(0.95);
          }
        }
      }

      .item-row {
        font-size: 28rpx;
        color: #585a66;
        line-height: 2;
      }

      .signed-row {
        display: flex;
        align-items: center;
        gap: $rpx-8;
      }

      .signed-text {
        color: #4caf50;
      }

      .item-address {
        display: flex;
        align-items: center;
        gap: $rpx-8;
        margin-top: $rpx-8;
        color: $color-gray-text;
        font-size: 26rpx;
        .item-address-svg {
          width: $rpx-28;
          height: $rpx-28;
        }
        .item-address-text {
          color: #141511;
        }
      }
    }

    .card-item-running {
      border-left: 3px solid #f59e0b !important;
      background: linear-gradient(135deg, #ffffff, #fff8f0);
      box-shadow: 0 2rpx 16rpx rgba(245, 158, 11, 0.12);
    }
  }
}

// 任务小圆点
.day {
  position: relative;
  .task-dot {
    position: absolute;
    bottom: 2px;
    left: 50%;
    transform: translateX(-50%);
    width: 6rpx;
    height: 6rpx;
    border-radius: 50%;
  }

  &.maintenance-highlight {
    .task-dot {
      background-color: #cd853f;
    }
    &.has-task {
      border-color: #cd853f !important;
    }
  }

  &.annual-highlight {
    .task-dot {
      background-color: #ff4500;
    }
    &.has-task {
      border-color: #ff4500 !important;
    }
  }
}

// 文字状态颜色
.font-wait {
  color: #666;
}
.font-finish {
  color: $color-green;
}
.font-current {
  color: $color-blue;
}
.font-timeout {
  color: #f56c6c;
}

// 签名弹窗
.popup-mask {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 9999;
  width: 100%;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.5);
}

.popup-content {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 100%;
  max-height: 100vh;
  padding: 20rpx;
  background: #fff;
  border-top-left-radius: 20rpx;
  border-top-right-radius: 20rpx;
}
.popup-title {
  margin-bottom: 20rpx;
  font-size: 36rpx;
  font-weight: bold;
  text-align: center;
}

.popup-actions {
  display: flex;
  justify-content: space-around;
  margin-top: 20rpx;
}
.signature-container {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border: 1px solid #ccc;
  border-radius: 10rpx;
}
.signature-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}
</style>
