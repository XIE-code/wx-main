<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '调整维保计划时间',
  },
}
</route>

<template>
  <page-meta :disable-scroll="false" />

  <wrapper paddingType="top" :backgroundColor="COLOR_SECONDARY">
    <!-- 自定义导航栏 -->
    <view class="header">
      <view class="header-nav">
        <wd-icon
          name="arrow-left"
          @click="handleClickBack"
          :size="px2rpx(24)"
          color="white"
        ></wd-icon>
        <view class="title">调整维保计划时间</view>
      </view>
    </view>

    <!-- 内容区域 -->
    <view class="scroll-box">
      <view class="container">
        <!-- 工单信息卡片 -->
        <view class="form-card">
          <view class="card-header">
            <view class="card-title">
              <wd-icon name="list" size="28rpx" color="#4080ff"></wd-icon>
              <text>维保工单信息</text>
            </view>
          </view>

          <view class="info-row">
            <text class="info-label">工单编号</text>
            <text class="info-value">{{ workOrderInfo.id || '-' }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">电梯名称</text>
            <text class="info-value">{{ workOrderInfo.eleName || '-' }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">保养类型</text>
            <text class="info-value">{{ workOrderInfo.maintType || '-' }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">当前计划时间</text>
            <text class="info-value">{{ workOrderInfo.maintTime || '-' }}</text>
          </view>
          <view class="info-row">
            <text class="info-label">保养状态</text>
            <text class="info-value" :class="getStatusClass(workOrderInfo.isMaintain)">
              {{ getStatusText(workOrderInfo.isMaintain) }}
            </text>
          </view>
        </view>

        <!-- 时间调整卡片 -->
        <view class="form-card">
          <view class="card-header">
            <view class="card-title">
              <wd-icon name="clock" size="28rpx" color="#4080ff"></wd-icon>
              <text>计划时间设置</text>
            </view>
            <view class="card-badge primary">调整</view>
          </view>

          <view class="form-item">
            <text class="form-label">
              <wd-icon name="calendar" size="20rpx" color="#4e5969"></wd-icon>
              新的计划时间
            </text>
            <view class="datetime-picker-wrapper">
              <view class="datetime-row">
                <view class="datetime-icon">
                  <wd-icon name="calendar" size="28rpx" color="#4080ff"></wd-icon>
                </view>

                <wd-datetime-picker
                  v-model="dateTimestamp"
                  type="date"
                  :min-date="minDateComputed"
                  :max-date="maxDateComputed"
                  :before-confirm="beforeDateConfirm"
                  @confirm="handleDateConfirm"
                  placeholder="选择日期"
                  class="datetime-picker"
                >
                  <view class="picker-display">
                    <text :class="dateDisplay ? 'picker-text' : 'picker-placeholder'">
                      {{ dateDisplay || '选择日期' }}
                    </text>
                    <wd-icon name="arrow-down" size="16px" color="#86909c"></wd-icon>
                  </view>
                </wd-datetime-picker>
                <view class="datetime-divider"></view>
                <view class="datetime-icon">
                  <wd-icon name="time" size="28rpx" color="#4080ff"></wd-icon>
                </view>
                <wd-datetime-picker
                  v-model="timeDisplay"
                  type="time"
                  :before-confirm="beforeTimeConfirm"
                  @confirm="handleTimeConfirm"
                  placeholder="选择时间"
                  class="datetime-picker"
                >
                  <view class="picker-display">
                    <text :class="timeDisplay ? 'picker-text' : 'picker-placeholder'">
                      {{ timeDisplay || '选择时间' }}
                    </text>
                    <wd-icon name="arrow-down" size="16px" color="#86909c"></wd-icon>
                  </view>
                </wd-datetime-picker>
              </view>

              <!-- 完整时间预览 -->
              <view v-if="newPlanTimeDisplay" class="datetime-result">
                <wd-icon name="check-circle" color="#00b42a" size="28rpx"></wd-icon>
                <text class="result-text">已选：{{ newPlanTimeDisplay }}</text>
              </view>
            </view>
          </view>

          <view class="form-item">
            <text class="form-label">
              <wd-icon name="refresh" size="20rpx" color="#4e5969"></wd-icon>
              维保间隔天数
            </text>
            <view class="interval-wrapper">
              <wd-input-number v-model="intervals" :min="1" :max="365" />
            </view>
          </view>
        </view>

        <!-- 温馨提示 -->
        <view class="tip-section">
          <wd-icon name="info" color="#4080ff" size="28rpx"></wd-icon>
          <text class="tip-text">修改计划时间后，将自动重新计算后续维保排班</text>
        </view>

        <!-- 提交按钮 -->
        <view class="btn-section">
          <button class="btn-submit" @click="handleSubmit" :disabled="submitting">
            <wd-icon v-if="!submitting" name="check" size="28rpx" color="#fff"></wd-icon>
            {{ submitting ? '提交中...' : '确认调整' }}
          </button>
        </view>
      </view>
    </view>
  </wrapper>

  <wd-toast></wd-toast>
</template>

<script lang="ts" setup>
/* components */
import wrapper from '@/layouts/wrapper.vue'

/* utils */
import { px2rpx, uniShowToast } from '@/utils/tools'
import { COLOR_SECONDARY } from '@/common/constant'

import { ref, computed } from 'vue'
import { postUpdatePlanTime, getPlanTimeRange } from '@/service/maintenance/maintenance'
import { useToast } from 'wot-design-uni'

// 工单信息类型
interface IWorkOrderInfo {
  id: number
  eleName: string
  maintType: string
  maintTime: string
  address: string
  isMaintain: number
  [key: string]: any
}

const toast = useToast()

// 导航栏返回
function handleClickBack() {
  uni.navigateBack()
}

// 工单信息
const workOrderInfo = ref<IWorkOrderInfo>({
  id: 0,
  eleName: '',
  maintType: '',
  maintTime: '',
  address: '',
  isMaintain: 0,
})

// 日期和时间
const dateTimestamp = ref<number>(0)
const timeDisplay = ref('')
const dateDisplay = ref('')
const newPlanTimeDisplay = ref('')
const newPlanTime = ref<string>('')

// ========== 新增：日期范围限制 ==========
const minDate = ref<number>(0) // 可选开始日期时间戳
const maxDate = ref<number>(0) // 可选结束日期时间戳
const canAdjust = ref(false) // 是否允许调整
const rangeMessage = ref('') // 范围提示信息

// ========== 修改：maxDate 计算属性改为使用接口返回的范围 ==========
const maxDateComputed = computed(() => {
  // 优先使用接口返回的最大日期
  if (maxDate.value > 0) {
    return maxDate.value
  }
  // 降级方案：使用工单当前日期
  if (workOrderInfo.value.maintTime) {
    const dateTime = workOrderInfo.value.maintTime.split(' ')
    if (dateTime.length >= 1) {
      const date = new Date(dateTime[0])
      return date.getTime()
    }
  }
  return new Date().getTime()
})

// 最小日期计算属性
const minDateComputed = computed(() => {
  if (minDate.value > 0) {
    return minDate.value
  }
  return 0
})

// 日期选择前的校验
const beforeDateConfirm = (value: number, resolve: (pass: boolean) => void, picker: any) => {
  picker.setLoading(true)
  setTimeout(() => {
    picker.setLoading(false)

    const selectedDate = new Date(value)
    selectedDate.setHours(0, 0, 0, 0)

    // 检查是否在允许范围内
    if (minDate.value > 0) {
      const min = new Date(minDate.value)
      min.setHours(0, 0, 0, 0)
      if (selectedDate < min) {
        resolve(false)
        toast.error(`不能早于 ${new Date(minDate.value).toLocaleDateString('zh-CN')}`)
        return
      }
    }

    if (maxDate.value > 0) {
      const max = new Date(maxDate.value)
      max.setHours(0, 0, 0, 0)
      if (selectedDate > max) {
        resolve(false)
        toast.error(`不能晚于 ${new Date(maxDate.value).toLocaleDateString('zh-CN')}`)
        return
      }
    }

    // 额外校验：不能晚于工单当前计划日期（只允许提前）
    if (workOrderInfo.value.maintTime) {
      const [workDate] = workOrderInfo.value.maintTime.split(' ')
      const workDateObj = new Date(workDate)
      workDateObj.setHours(0, 0, 0, 0)

      if (selectedDate > workDateObj) {
        resolve(false)
        toast.error(`不能晚于工单计划日期 ${workDate}`)
        return
      }
    }

    resolve(true)
  }, 500)
}

// 日期选择确认
const handleDateConfirm = (e: any) => {
  const { value } = e
  const date = new Date(value)
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  dateDisplay.value = `${year}-${month}-${day}`
  updateFullDateTime()
}

// 时间选择前的校验（type="time" 返回的是字符串）
const beforeTimeConfirm = (value: string, resolve: (pass: boolean) => void, picker: any) => {
  picker.setLoading(true)
  setTimeout(() => {
    picker.setLoading(false)

    if (dateDisplay.value && workOrderInfo.value.maintTime) {
      const [workDate, workTime] = workOrderInfo.value.maintTime.split(' ')

      if (dateDisplay.value === workDate) {
        const [selectedHours, selectedMinutes] = value.split(':').map(Number)
        const [workHours, workMinutes] = workTime.split(':').map(Number)

        if (
          selectedHours > workHours ||
          (selectedHours === workHours && selectedMinutes > workMinutes)
        ) {
          resolve(false)
          toast.error(`不能晚于工单计划时间 ${workTime.substring(0, 5)}`)
          return
        }
      }
    }

    resolve(true)
  }, 500)
}

// 时间选择确认
const handleTimeConfirm = (e: any) => {
  const { value } = e
  timeDisplay.value = value
  updateFullDateTime()
}

// 更新完整的日期时间
const updateFullDateTime = () => {
  if (dateDisplay.value && timeDisplay.value) {
    newPlanTimeDisplay.value = `${dateDisplay.value} ${timeDisplay.value}:00`
    newPlanTime.value = `${dateDisplay.value} ${timeDisplay.value}:00`
  }
}

// 维保间隔
const intervals = ref(15)

// 提交状态
const submitting = ref(false)

// 获取状态文本
const getStatusText = (isMaintain: number) => {
  const statusMap = {
    0: '待维保',
    1: '待维保',
    2: '已维保',
    3: '进行中',
    4: '逾期签到',
  }
  return statusMap[isMaintain] || '未知'
}

// 获取状态样式类
const getStatusClass = (isMaintain: number) => {
  const classMap = {
    0: 'status-wait',
    1: 'status-wait',
    2: 'status-finish',
    3: 'status-running',
    4: 'status-timeout',
  }
  return classMap[isMaintain] || ''
}

// 计算日期差
const getDateDiff = (date1: string, date2: string): number => {
  const d1 = new Date(date1)
  const d2 = new Date(date2)
  const diffTime = d2.getTime() - d1.getTime()
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
}

// ========== 新增：获取可调整日期范围 ==========
const fetchPlanTimeRange = async (id: number) => {
  try {
    const result = await getPlanTimeRange({ id })
    console.log('📋 可调整日期范围接口返回:', result)
    const data = result

    // 保存范围信息
    if (data.minDate) {
      minDate.value = new Date(data.minDate).getTime()
    }
    if (data.maxDate) {
      maxDate.value = new Date(data.maxDate).getTime()
    }
    canAdjust.value = data.can_adjust
    rangeMessage.value = data.message || ''

    // 如果不可调整，给出提示
    if (!data.can_adjust) {
      toast.warning(data.message || '当前计划不允许调整时间')
    }

    // 如果 max_interval_days 存在，更新间隔天数默认值
    if (data.max_interval_days) {
      intervals.value = data.max_interval_days
    }

    // 显示范围提示
    if (data.minDate && data.maxDate) {
      toast.info(`可选日期：${data.minDate} 至 ${data.maxDate}`)
    }

    return data
  } catch (err: any) {
    console.error('获取日期范围失败:', err)
    toast.error('获取可调整日期范围失败')
    return null
  }
}

// 提交调整
const handleSubmit = async () => {
  // 1. 基础校验
  if (!workOrderInfo.value.id || workOrderInfo.value.id <= 0) {
    uniShowToast('工单信息无效')
    return
  }

  if (!newPlanTime.value) {
    uniShowToast('请选择新的计划时间')
    return
  }

  if (intervals.value < 1) {
    uniShowToast('维保间隔天数不能小于1')
    return
  }

  // 2. 日期校验：只能提前不能延期
  const currentTime = workOrderInfo.value.maintTime
  const newTime = newPlanTime.value

  if (currentTime) {
    const diffDays = getDateDiff(currentTime, newTime)
    if (diffDays > 0) {
      uni.showModal({
        title: '提示',
        content: `维保时间只能提前，不能延期！\n当前计划时间：${currentTime}\n新计划时间：${newTime}`,
        showCancel: false,
        confirmText: '我知道了',
      })
      return
    }
  }

  // 3. 显示确认弹窗
  const confirmResult = await new Promise<boolean>((resolve) => {
    uni.showModal({
      title: '确认调整',
      content: `确认调整后时间不可更改，\n\n维保计划只能提前，不能延后！\n当前时间：${currentTime}\n新时间：${newTime}`,
      confirmText: '确认提交',
      cancelText: '取消',
      success: (res) => {
        resolve(res.confirm)
      },
    })
  })

  if (!confirmResult) {
    return
  }

  // 4. 提交
  submitting.value = true

  try {
    const params = {
      id: workOrderInfo.value.id,
      maint_time: newPlanTime.value,
      intervals: intervals.value,
    }

    await postUpdatePlanTime(params)

    uniShowToast('调整成功')

    setTimeout(() => {
      uni.$emit('refreshMaintenanceData')
      uni.navigateBack()
    }, 1500)
  } catch (err: any) {
    uniShowToast(err.msg || '调整失败，请重试')
    submitting.value = false
  }
}

// ========== 修改：onLoad ==========
onLoad(async (options) => {
  // 先获取工单ID
  let workOrderId = 0

  if (options.data) {
    try {
      const itemData = JSON.parse(decodeURIComponent(options.data))
      workOrderInfo.value = itemData
      workOrderId = itemData.id

      console.log('📋 解析后的工单数据:', itemData)

      if (itemData.maintTime) {
        const dateTime = itemData.maintTime.split(' ')

        if (dateTime.length === 2) {
          dateDisplay.value = dateTime[0]
          timeDisplay.value = dateTime[1].substring(0, 5)
          newPlanTime.value = itemData.maintTime
          newPlanTimeDisplay.value = itemData.maintTime
        } else if (dateTime.length === 1) {
          dateDisplay.value = dateTime[0]
          timeDisplay.value = '00:00'
          newPlanTime.value = `${dateTime[0]} 00:00:00`
          newPlanTimeDisplay.value = `${dateTime[0]} 00:00:00`
        }

        const date = new Date(dateDisplay.value)
        dateTimestamp.value = date.getTime()
      }

      if (itemData.intervals) {
        intervals.value = itemData.intervals
      }

      updateFullDateTime()
    } catch (e) {
      console.error('❌ 解析工单数据失败:', e)
      uniShowToast('获取工单数据失败')
      return
    }
  } else if (options.id) {
    workOrderId = +options.id
    workOrderInfo.value.id = workOrderId
    uniShowToast('请传入完整工单数据')
  } else {
    uniShowToast('缺少工单数据')
    return
  }

  // ========== 关键：调用接口获取可调整日期范围 ==========
  if (workOrderId > 0) {
    await fetchPlanTimeRange(workOrderId)
  }
})
</script>

<style lang="scss" scoped>
// ========== 基础变量 ==========
$color-primary: #4080ff;
$color-primary-light: #e8f0fe;
$color-success: #00b42a;
$color-success-light: #e8f9ed;
$color-warning: #ff7d00;
$color-text-main: #1d2129;
$color-text-aux: #4e5969;
$color-text-light: #86909c;
$color-border: #e5e6eb;
$color-card-bg: #ffffff;
$color-page-bg: #f5f7fa;

$rpx-8: 8rpx;
$rpx-12: 12rpx;
$rpx-16: 16rpx;
$rpx-20: 20rpx;
$rpx-24: 24rpx;
$rpx-28: 28rpx;
$rpx-32: 32rpx;
$rpx-36: 36rpx;
$radius-md: 12rpx;
$radius-lg: 16rpx;

%flex-center {
  display: flex;
  align-items: center;
}

// ========== 导航栏 ==========
.header {
  display: flex;
  flex-direction: column;
  gap: $rpx-10;
  padding: 0 $rpx-24 $rpx-10;

  .header-nav {
    @extend %flex-center;
    gap: $rpx-16;
    justify-content: flex-start;
    height: $rpx-32;
    background: #ffb017;

    .title {
      font-size: 28rpx;
      @extend %flex-center;
      height: $rpx-28;
      color: #ffffff;
    }
  }
}

// ========== 滚动容器 ==========
.scroll-box {
  flex-grow: 1;
  overflow: hidden;

  .container {
    display: flex;
    flex-direction: column;
    gap: $rpx-16;
    height: 100%;
    overflow-y: auto;
    padding: $rpx-20;
    background: $color-page-bg;
  }
}

// ========== 信息卡片 ==========
.form-card {
  background: $color-card-bg;
  border-radius: $radius-lg;
  padding: $rpx-20;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.06);

  .card-header {
    @extend %flex-center;
    justify-content: space-between;
    margin-bottom: $rpx-16;

    .card-title {
      @extend %flex-center;
      gap: $rpx-8;
      font-size: 26rpx;
      font-weight: 600;
      color: $color-text-main;
    }

    .card-badge {
      padding: 2rpx 12rpx;
      border-radius: 30rpx;
      font-size: 20rpx;
      color: #fff;
      background: #ff7d00;

      &.primary {
        background: $color-primary;
      }
    }
  }

  .info-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: $rpx-12 0;
    border-bottom: 1rpx solid #f5f5f5;

    &:last-child {
      border-bottom: none;
    }

    .info-label {
      font-size: 26rpx;
      color: $color-text-light;
    }

    .info-value {
      font-size: 26rpx;
      color: $color-text-main;
      font-weight: 500;

      &.status-wait {
        color: #999;
      }
      &.status-finish {
        color: $color-success;
      }
      &.status-running {
        color: $color-primary;
      }
      &.status-timeout {
        color: #f56c6c;
      }
    }
  }

  .form-item {
    margin-bottom: $rpx-20;

    &:last-child {
      margin-bottom: 0;
    }

    .form-label {
      @extend %flex-center;
      gap: $rpx-6;
      display: block;
      font-size: 24rpx;
      color: $color-text-main;
      font-weight: 500;
      margin-bottom: $rpx-10;
    }
  }
}

// ========== 时间选择区域 ==========
.datetime-picker-wrapper {
  background: #fafbfc;
  border-radius: $radius-md;
  padding: $rpx-16;
  border: 1rpx solid $color-border;

  .datetime-row {
    @extend %flex-center;
    gap: $rpx-8;
    padding: $rpx-8 0;

    .datetime-icon {
      width: 36rpx;
      @extend %flex-center;
      justify-content: center;
      flex-shrink: 0;
    }

    .datetime-picker {
      flex: 1;
      min-width: 0;
    }

    .datetime-divider {
      width: 1rpx;
      height: 40rpx;
      background: $color-border;
      flex-shrink: 0;
      margin: 0 $rpx-4;
    }

    .picker-display {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 12rpx;
      height: 64rpx;
      background: #ffffff;
      border-radius: 8rpx;
      border: 1rpx solid $color-border;
      font-size: 26rpx;
      transition: border-color 0.2s;

      &:active {
        border-color: $color-primary;
        background: #f8faff;
      }

      .picker-text {
        color: $color-text-main;
        flex: 1;
        font-size: 26rpx;
        font-weight: 450;
      }
      .picker-placeholder {
        color: $color-text-light;
        flex: 1;
        font-size: 26rpx;
      }
    }
  }

  .datetime-result {
    @extend %flex-center;
    gap: $rpx-8;
    margin-top: $rpx-12;
    padding: $rpx-12 $rpx-16;
    background: rgba(0, 180, 42, 0.06);
    border-radius: $radius-md;
    border: 1rpx solid rgba(0, 180, 42, 0.12);

    .result-text {
      font-size: 24rpx;
      color: $color-success;
      font-weight: 500;
    }
  }
}

// ========== 间隔天数 ==========
.interval-wrapper {
  :deep(.wd-input-number) {
    width: 100%;

    .wd-input-number__input {
      background: #ffffff;
      border-color: $color-border;
      font-size: 26rpx;
      height: 76rpx;
    }
  }
}

// ========== 提示信息 ==========
.tip-section {
  display: flex;
  align-items: flex-start;
  gap: $rpx-12;
  padding: $rpx-16;
  background: rgba(64, 128, 255, 0.06);
  border-radius: $radius-md;
  border-left: 4rpx solid $color-primary;

  .tip-text {
    flex: 1;
    font-size: 24rpx;
    color: $color-text-aux;
    line-height: 1.6;
  }
}

// ========== 提交按钮 ==========
.btn-section {
  margin-top: $rpx-8;

  .btn-submit {
    width: 100%;
    @extend %flex-center;
    justify-content: center;
    gap: $rpx-8;
    padding: $rpx-28 0;
    font-size: 28rpx;
    font-weight: 500;
    color: #fff;
    background: linear-gradient(135deg, #3374e8, $color-primary);
    border-radius: $radius-md;
    border: none;
    box-shadow: 0 4rpx 16rpx rgba(64, 128, 255, 0.3);
    transition: all 0.3s ease;

    &:active {
      opacity: 0.85;
      transform: scale(0.98);
    }

    &:disabled {
      opacity: 0.55;
      box-shadow: none;
    }
  }
}
</style>
