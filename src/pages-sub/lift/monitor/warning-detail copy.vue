<route lang="json5">
{
  style: {
    navigationBarTitleText: '预警详情',
  },
}
</route>

<template>
  <wrapper paddingType="top">
    <view class="wrapper">
      <!-- 顶部导航 -->
      <view class="navigation">
        <wd-icon name="arrow-left" @click="handleBack" size="24px" color="#333" />
        <view class="title">{{ elevateName }} - 预警详情</view>
      </view>

      <!-- 故障标题 -->
      <view class="err-header">
        <view class="trouble-title">{{ troubleName }}</view>
        <view class="trouble-button">
          <wd-button plain @click="backMessage">故障反馈</wd-button>
        </view>
      </view>

      <!-- 故障记录列表 -->
      <view class="record-list">
        <view v-for="(item, index) in detailList" :key="index" class="record-card">
          <view class="record-header">
            <view class="record-time">{{ item.time }}</view>
            <view class="record-info">
              <view class="direction up">{{ item.direction }}</view>
              <view class="range">{{ item.range }}</view>
              <wd-button type="success" size="small" @click="handleExpandChart(item, index)">
                {{ item.isExpanded ? '▲' : '查看详情' }}
              </wd-button>
            </view>
          </view>

          <!-- 音频播放 -->
          <!-- 只在小程序端渲染 audio 组件 -->
          <!-- #ifdef MP-WEIXIN -->
          <audio
            :src="item.audioUrl"
            controls
            name="预警音频"
            author="小马养梯"
            class="audio-player"
            v-if="item.isChartVisible"
          ></audio>
          <!-- #endif -->

          <!-- #ifdef H5 -->
          <Audio :src="item.audioUrl" controls metadata class="audio-player"></Audio>
          <!-- #endif -->

          <!-- 折线图 -->
          <view v-show="item.isChartVisible" class="charts-box">
            <!-- 自定义 legend -->
            <view v-if="!isVavls" class="custom-legend">
              <view
                v-for="axis in ['X轴加速度', 'Y轴加速度', 'Z轴加速度']"
                :key="axis"
                class="legend-item"
                @click="toggleSeries(item, axis)"
              >
                <!-- 图例颜色指示器 -->
                <view
                  class="legend-color"
                  :style="{
                    backgroundColor: axisColorMap[axis],
                    opacity: item.visibleSeries.includes(axis) ? 1 : 0.3,
                  }"
                ></view>
                <!-- 图例文本 -->
                <text :style="{ color: item.visibleSeries.includes(axis) ? '#333' : '#aaa' }">
                  {{ axis }}
                </text>
              </view>
            </view>

            <qiun-data-charts
              :canvasId="`chart-${index}-${IndexPage}`"
              type="line"
              :opts="item.opts"
              :chartData="formatChartData(item)"
              :canvas2d="true"
              inScrollView
            />

            <!-- 新增：折线图下方的人工分析表单 -->
            <view class="chart-footer">
              <view class="analysis-form">
                <view class="form-title">未匹配到模板 - 请维保人员进行人工分析</view>

                <!-- 部件选择 -->
                <picker
                  mode="selector"
                  :range="partsList"
                  :value="item.selectedPart"
                  @change="(e) => handlePickerChange(item, 'selectedPart', e)"
                  class="form-picker"
                >
                  <view>{{ partsList[item.selectedPart] || '请选择部件' }}</view>
                </picker>

                <!-- 成因选择 -->
                <picker
                  mode="selector"
                  :range="reasonList"
                  :value="item.selectedReason"
                  @change="(e) => handlePickerChange(item, 'selectedReason', e)"
                  class="form-picker"
                >
                  <view>{{ reasonList[item.selectedReason] || '请选择成因' }}</view>
                </picker>

                <!-- 抖动方向选择 -->
                <picker
                  mode="selector"
                  :range="directionList"
                  :value="item.selectedDirection"
                  @change="(e) => handlePickerChange(item, 'selectedDirection', e)"
                  class="form-picker"
                >
                  <view>{{ directionList[item.selectedDirection] || '请选择抖动方向' }}</view>
                </picker>

                <!-- 说明输入 -->
                <textarea
                  v-model="item.analysisDesc"
                  placeholder="请输入故障分析说明（简要）"
                  class="form-textarea"
                ></textarea>

                <!-- 保存模板选项 -->
                <view class="form-checkbox-group">
                  <checkbox
                    :checked="item.saveAsTemplate"
                    @change="(e) => (item.saveAsTemplate = e.detail.value)"
                    class="form-checkbox"
                  />
                  <label class="checkbox-label">保存为新模板</label>

                  <checkbox
                    :checked="item.updateTemplate"
                    @change="(e) => (item.updateTemplate = e.detail.value)"
                    class="form-checkbox"
                  />
                  <label class="checkbox-label">同时更新已有模板（若选择了）</label>
                </view>

                <!-- 操作按钮 -->
                <view class="form-buttons">
                  <wd-button size="small" type="success" @click="saveAnalysis(item)">
                    保存分析
                  </wd-button>
                  <wd-button size="small" type="error" @click="resetAnalysis(item)">重置</wd-button>
                </view>
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </wrapper>
</template>

<script lang="ts" setup>
// 导入依赖
import wrapper from '@/layouts/wrapper.vue' // 布局包装组件
import { http } from '@/utils/http' // HTTP请求工具
import { onLoad } from '@dcloudio/uni-app' // uni-app生命周期函数
import { ref } from 'vue' // Vue响应式引用
import { postLiftWarningAcceleration } from '@/pages-sub/service/lift/lift' // 电梯预警加速度数据API

// 生成唯一页面标识，用于避免canvas ID重复
const IndexPage = Date.now()
console.log('IndexPage', IndexPage)

// 基础图表配置对象（关闭内置图例）
const baseOpts = ref({
  color: ['#1890FF', '#91CB74', '#FF4D4F'], // 系列颜色
  padding: [15, 10, 0, 15], // 图表内边距
  update: true, // 允许更新
  enableScroll: false, // 禁用滚动
  dataLabel: false, // 关闭数据标签
  dataPointShape: false, // 关闭数据点形状
  pixelRatio: 1, // 像素比例
  legend: { show: false }, // 关闭内置图例
  xAxis: {
    disableGrid: true, // 关闭网格线
    name: '时间(s)', // X轴名称
    labelCount: 6, // 标签数量
    formatter: (value: any) => {
      const numValue = parseFloat(value)
      return isNaN(numValue) ? value : numValue.toFixed(2) // 格式化时间显示为两位小数
    },
  },
  yAxis: {
    gridType: 'dash', // 虚线网格
    splitNumber: 3, // 分割数量
    name: '加速度(m/s²)', // Y轴名称
    formatter: (value: number) => value.toFixed(2), // 格式化加速度值为两位小数
  },
  extra: {
    line: {
      type: 'straight', // 直线类型
      width: 2, // 线宽
      activeType: 'hollow', // 激活状态类型
      animation: false, // 关闭动画
    },
    area: {
      show: true, // 显示面积图
      opacity: 0.1, // 透明度
      color: ['#FFE4E1', '#C1E7FF', '#D4F4D9'], // 面积颜色
    },
  },
})

// 加速度轴颜色映射表（用于自定义图例）
const axisColorMap: Record<string, string> = {
  X轴加速度: '#1890FF', // X轴颜色：蓝色
  Y轴加速度: '#91CB74', // Y轴颜色：绿色
  Z轴加速度: '#FF4D4F', // Z轴颜色：红色
  Z轴速度: '#FF4D4F', // Z轴速度颜色：红色
}

// 表单选项列表
const partsList = ref([
  '请选择部件',
  '曳引系统',
  '门系统',
  '轿厢系统',
  '导向系统',
  '重量平衡系统',
  '安全保护系统',
])
const reasonList = ref([
  '请选择成因',
  '机械松动',
  '润滑不足',
  '部件磨损',
  '电气故障',
  '安装偏差',
  '共振',
  '异物干涉',
])
const directionList = ref(['请选择抖动方向', '向上', '向下', '向左', '向右', '全方位'])

// 响应式数据定义
const detailList = ref<any[]>([]) // 故障记录列表
const elevateName = ref('') // 电梯名称
const troubleName = ref('') // 故障名称
const isVavls = ref(false) // 是否为VAVLS/VAVES类型故障
const troubleCode = ref('') // 故障代码
const troubleId = ref('1') // 故障ID

// 处理picker选择事件
const handlePickerChange = (item: any, prop: string, e: any) => {
  item[prop] = e.detail.value
}

// 页面加载生命周期函数
onLoad((query) => {
  if (query) {
    // 从页面参数初始化数据
    elevateName.value = query.name // 电梯名称
    troubleName.value = query.troubleName // 故障名称
    isVavls.value = ['vavls', 'vaves'].includes(query.troubleCode) // 判断是否为VAVLS类型
    troubleCode.value = query.troubleCode // 故障代码
    troubleId.value = query.troubleId // 故障ID

    // 请求故障信息列表
    http
      .post('/EarlyWarning/infoList', {
        register_code: query.register_code, // 注册代码
        trouble_code: query.troubleCode, // 故障代码
      })
      .then((res) => {
        troubleId.value = res[0].troubleId // 设置故障ID
        // 格式化故障记录数据
        detailList.value = res.map((item: any) => ({
          ...item, // 保留原始数据
          isChartVisible: false, // 图表初始不可见
          isExpanded: false, // 初始未展开
          // 根据故障类型初始化图表数据
          chartData: isVavls.value
            ? { categories: [], series: [{ name: 'Z轴速度', data: [] }] } // VAVLS类型：只显示Z轴速度
            : { categories: [], series: [] }, // 其他类型：空数据
          // 根据故障类型设置图表选项
          opts: isVavls.value ? { ...baseOpts.value, color: ['#FF4D4F'] } : { ...baseOpts.value },
          // 初始可见的系列
          visibleSeries: isVavls.value ? ['Z轴速度'] : ['X轴加速度', 'Y轴加速度', 'Z轴加速度'],
          // 表单相关数据
          selectedPart: 0,
          selectedReason: 0,
          selectedDirection: 0,
          analysisDesc: '',
          saveAsTemplate: true,
          updateTemplate: false,
        }))
      })
  }
})

/**
 * 转换负零值为普通零值
 * @param num - 需要转换的数字
 * @returns 转换后的数字
 */
const convertNegativeZero = (num: number) => (num === 0 ? 0 : num)

/**
 * 处理图表展开/收起操作
 * @param item - 当前故障记录项
 * @param index - 记录索引
 */
const handleExpandChart = (item: any, index: number) => {
  const currentItem = detailList.value[index]
  // 切换图表可见状态
  currentItem.isChartVisible = !currentItem.isChartVisible
  currentItem.isExpanded = !currentItem.isExpanded
  // 如果是收起操作，直接返回
  if (!currentItem.isExpanded) return

  // 请求加速度数据
  postLiftWarningAcceleration({ fileUrl: item.fileUrl }).then((res) => {
    if (!Array.isArray(res)) return // 数据格式验证

    // 数据存储数组
    const categories: string[] = [] // 时间轴数据
    const xData: number[] = [] // X轴加速度数据
    const yData: number[] = [] // Y轴加速度数据
    const zData: number[] = [] // Z轴加速度数据
    const zSpeedData: number[] = [] // Z轴速度数据
    const zSpeedAbs: number[] = [] // Z轴速度绝对值数据

    // 遍历加速度数据
    res.forEach((dataItem, idx) => {
      const { accelerations, timestamps } = dataItem
      categories.push(timestamps.toString()) // 添加时间戳
      const zAccel = convertNegativeZero(accelerations[2]) // 获取Z轴加速度并转换负零

      if (isVavls.value) {
        // VAVLS类型故障处理：计算速度
        const currentTimestamp = Number(timestamps)
        let timeDiff = 0
        // 计算时间差（从第二个数据点开始）
        if (idx > 0) {
          const prevTimestamp = Number(res[idx - 1].timestamps)
          timeDiff = currentTimestamp - prevTimestamp
        }
        const last = zSpeedData[zSpeedData.length - 1] || 0 // 上一个速度值
        // 计算新速度：速度 = 原速度 + 加速度 × 时间差
        const newSpeed = Number((last + zAccel * timeDiff).toFixed(3))
        zSpeedData.push(newSpeed) // 存储速度值
        zSpeedAbs.push(Math.abs(newSpeed)) // 存储速度绝对值
      } else {
        // 非VAVLS类型：直接存储加速度数据
        xData.push(convertNegativeZero(accelerations[0])) // X轴加速度
        yData.push(convertNegativeZero(accelerations[1])) // Y轴加速度
        zData.push(zAccel) // Z轴加速度
      }
    })

    if (isVavls.value) {
      // VAVLS类型图表配置
      const maxSpeed = Math.max(...zSpeedAbs) // 最大速度
      const normalSpeed = 1.75 // 正常速度阈值
      const deviation = ((1 - maxSpeed / normalSpeed) * 100).toFixed(0) // 计算偏差百分比
      // 生成偏差描述文本
      const deviationText =
        troubleCode.value === 'vaves'
          ? `最大速度 ${maxSpeed.toFixed(2)}m/s，高于正常速度 ${Math.abs(Number(deviation))}%`
          : `最大速度 ${maxSpeed.toFixed(2)}m/s，低于正常速度 ${Number(deviation)}%`

      // 更新图表选项，添加标记线
      currentItem.opts = {
        ...currentItem.opts,
        extra: {
          ...currentItem.opts.extra,
          markLine: {
            data: [
              {
                value: maxSpeed, // 最大速度标记线
                lineColor: '#00dd00', // 绿色线条
                labelFontColor: '#00dd00',
                showLabel: true,
                labelText: deviationText, // 偏差描述
                labelAlign: 'left',
                labelOffsetX: 800, // X轴偏移
                labelOffsetY: -30, // Y轴偏移
                labelBackgroundColor: 'transparent',
                backgroundColor: 'transparent',
                labelFontSize: 13,
                borderWidth: 0,
                labelPadding: 0,
              },
              {
                value: normalSpeed, // 正常速度标记线
                lineColor: '#0000FF', // 蓝色线条
                showLabel: true,
                labelText: `正常速度${normalSpeed}m/s`, // 正常速度标签
                labelFontColor: '#0000FF',
                labelFontSize: 12,
                labelAlign: 'left',
                labelBackgroundColor: 'transparent',
                backgroundColor: 'transparent',
                labelOffsetX: 180,
              },
            ],
          },
        },
      }

      // 设置VAVLS类型图表数据
      currentItem.chartData = {
        categories, // 时间轴
        series: [{ name: 'Z轴速度', data: zSpeedAbs, color: '#FF4D4F' }], // Z轴速度系列
      }
    } else {
      // 非VAVLS类型图表数据
      currentItem.chartData = {
        categories, // 时间轴
        series: [
          { name: 'X轴加速度', data: xData, color: axisColorMap['X轴加速度'] },
          { name: 'Y轴加速度', data: yData, color: axisColorMap['Y轴加速度'] },
          { name: 'Z轴加速度', data: zData, color: axisColorMap['Z轴加速度'] },
        ],
      }
    }
  })
}

/**
 * 切换图表系列显示状态
 * @param item - 当前故障记录项
 * @param axis - 要切换的加速度轴
 */
const toggleSeries = (item: any, axis: string) => {
  if (item.visibleSeries.includes(axis)) {
    // 如果系列已显示，则移除
    item.visibleSeries = item.visibleSeries.filter((a: string) => a !== axis)
  } else {
    // 如果系列未显示，则添加
    item.visibleSeries.push(axis)
  }
}

/**
 * 根据可见系列过滤图表数据
 * @param item - 当前故障记录项
 * @returns 过滤后的图表数据
 */
const formatChartData = (item: any) => {
  if (isVavls.value) return item.chartData // VAVLS类型直接返回
  // 非VAVLS类型：过滤出可见的系列
  return {
    categories: item.chartData.categories,
    series: item.chartData.series.filter((s: any) => item.visibleSeries.includes(s.name)),
  }
}

/**
 * 保存人工分析结果
 * @param item - 当前故障记录项
 */
const saveAnalysis = (item: any) => {
  // 表单验证
  if (item.selectedPart === 0) {
    uni.showToast({ title: '请选择部件', icon: 'none' })
    return
  }

  if (item.selectedDirection === 0) {
    uni.showToast({ title: '请选择抖动方向', icon: 'none' })
    return
  }

  // 组装提交数据
  const analysisData = {
    troubleId: troubleId.value,
    recordId: item.id || troubleId.value,
    part: partsList.value[item.selectedPart],
    reason: reasonList.value[item.selectedReason],
    direction: directionList.value[item.selectedDirection],
    description: item.analysisDesc,
    saveAsTemplate: item.saveAsTemplate,
    updateTemplate: item.updateTemplate,
    registerCode: item.register_code || '',
  }

  // 调用保存接口
  http
    .post('/EarlyWarning/saveManualAnalysis', analysisData)
    .then((res) => {
      if (res.success) {
        uni.showToast({ title: '分析保存成功', icon: 'success' })
      } else {
        uni.showToast({ title: res.message || '保存失败', icon: 'none' })
      }
    })
    .catch(() => {
      uni.showToast({ title: '网络错误，保存失败', icon: 'none' })
    })
}

/**
 * 重置人工分析表单
 * @param item - 当前故障记录项
 */
const resetAnalysis = (item: any) => {
  item.selectedPart = 0
  item.selectedReason = 0
  item.selectedDirection = 0
  item.analysisDesc = ''
  item.saveAsTemplate = true
  item.updateTemplate = false
}

/**
 * 跳转到故障反馈页面
 */
const backMessage = () => {
  uni.navigateTo({ url: '/pages-sub/lift/monitor/feedback?troubleId=' + troubleId.value })
}

/**
 * 返回上一页
 */
function handleBack() {
  uni.navigateBack()
}
</script>

<style lang="scss">
.title {
  margin-top: 10rpx;
  font-size: 32rpx;
  color: #888;
  text-align: center;
}
.record-list {
  padding: 20rpx;
}
.trouble-title {
  display: inline-block;
  max-width: 80%;
  padding: 10rpx 20rpx;
  margin-top: 20rpx;
  margin-left: 30rpx;
  overflow: hidden;
  font-size: 26rpx;
  color: #fff;
  text-overflow: ellipsis;
  white-space: nowrap;
  background: #4caf50;
  border-radius: 30rpx;
  font-weight: bold;
}
.trouble-button {
}
.record-card {
  padding: 24rpx;
  margin-bottom: 20rpx;
  width: 100%;
  background: #fff;
  border-radius: 16rpx;
  box-shadow: 0 4rpx 8rpx rgba(0, 0, 0, 0.05);
}
.record-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 16rpx;
}
.record-time {
  font-size: 28rpx;
  color: #333;
}
.record-info {
  display: flex;
  gap: 16rpx;
  align-items: center;
}
.direction {
  padding: 8rpx 20rpx;
  font-size: 26rpx;
  color: #fff;
  border-radius: 30rpx;
}
.direction.up {
  background-color: rgb(255, 176, 23);
}
.direction.down {
  background-color: #f44336;
}
.range {
  font-size: 26rpx;
  color: #666;
}
.audio-player {
  width: 100%;
  margin-top: 16rpx;
}
.charts-box {
  width: 100%;
  height: auto;
  min-height: 500rpx;
  margin-top: 20rpx;
  background-color: #f9f9f9;
  box-sizing: border-box;
  padding-bottom: 20rpx;
}
.err-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10rpx 20rpx;
}
.custom-legend {
  display: flex;
  gap: 16rpx;
  justify-content: flex-end; // 新增右对齐
  margin-right: 20rpx; // 添加右边距
  flex-wrap: nowrap; // 防止换行
}
.legend-item {
  display: flex;
  align-items: center;
  cursor: pointer;
}
.legend-color {
  width: 24rpx;
  height: 24rpx;
  margin-right: 8rpx;
  border-radius: 50%;
}

/* 新增样式：图表下方表单 */
.chart-footer {
  margin-top: 20rpx;
  padding: 0 20rpx;
  margin-left: 60rpx;

  .analysis-form {
    background: #fff;
    padding: 20rpx;
    border-radius: 12rpx;
    box-shadow: 0 2rpx 6rpx rgba(0, 0, 0, 0.05);

    .form-title {
      font-size: 28rpx;
      font-weight: bold;
      margin-bottom: 20rpx;
      color: #333;
      padding-bottom: 10rpx;
      border-bottom: 1px solid #eee;
    }

    .form-picker {
      border: 1px solid #ddd;
      border-radius: 8rpx;
      padding: 16rpx;
      margin-bottom: 16rpx;
      background: #fff;
      font-size: 26rpx;
    }

    .form-textarea {
      width: 100%;
      height: 120rpx;
      border: 1px solid #ddd;
      border-radius: 8rpx;
      padding: 16rpx;
      margin-bottom: 16rpx;
      background: #fff;
      box-sizing: border-box;
      font-size: 26rpx;
      resize: none;
    }

    .form-checkbox-group {
      display: flex;
      flex-wrap: wrap;
      gap: 20rpx;
      margin-bottom: 20rpx;
      align-items: center;

      .form-checkbox {
        transform: scale(0.8);
        margin-right: 8rpx;
      }

      .checkbox-label {
        font-size: 24rpx;
        color: #666;
      }
    }

    .form-buttons {
      display: flex;
      gap: 16rpx;
      justify-content: flex-end;
      margin-top: 10rpx;
    }
  }
}
</style>
