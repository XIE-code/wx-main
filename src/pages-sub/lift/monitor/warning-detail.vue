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
		  <Audio
		    :src="item.audioUrl"
		    controls
			metadata
		    class="audio-player"
		  ></Audio>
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
                <view
                  class="legend-color"
                  :style="{
                    backgroundColor: axisColorMap[axis],
                    opacity: item.visibleSeries.includes(axis) ? 1 : 0.3,
                  }"
                ></view>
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
          </view>
        </view>
      </view>
    </view>
  </wrapper>
</template>

<script lang="ts" setup>
import wrapper from '@/layouts/wrapper.vue'
import { http } from '@/utils/http'
import { onLoad } from '@dcloudio/uni-app'
import { ref } from 'vue'
import { postLiftWarningAcceleration } from '@/pages-sub/service/lift/lift'




const IndexPage = Date.now()
console.log('IndexPage', IndexPage)

// 基础图表配置（关闭内置 legend）
const baseOpts = ref({
  color: ['#1890FF', '#91CB74', '#FF4D4F'],
  padding: [15, 10, 0, 15],
  update: true,
  enableScroll: false,
  dataLabel: false,
  dataPointShape: false,
  pixelRatio: 1,
  legend: { show: false },
  xAxis: {
    disableGrid: true,
    name: '时间(s)',
    labelCount: 6,
    formatter: (value: any) => {
      const numValue = parseFloat(value)
      return isNaN(numValue) ? value : numValue.toFixed(2)
    },
  },
  yAxis: {
    gridType: 'dash',
    splitNumber: 3,
    name: '加速度(m/s²)',
    formatter: (value: number) => value.toFixed(2),
  },
  extra: {
    line: { type: 'straight', width: 2, activeType: 'hollow', animation: false },
    area: {
      show: true,
      opacity: 0.1,
      color: ['#FFE4E1', '#C1E7FF', '#D4F4D9'],
    },
  },
})

// 颜色映射（自定义 legend 用）
const axisColorMap: Record<string, string> = {
  X轴加速度: '#1890FF',
  Y轴加速度: '#91CB74',
  Z轴加速度: '#FF4D4F',
  Z轴速度: '#FF4D4F',
}

const detailList = ref<any[]>([])
const elevateName = ref('')
const troubleName = ref('')
const isVavls = ref(false)
const troubleCode = ref('')
const troubleId = ref('1')

onLoad((query) => {
  if (query) {
    elevateName.value = query.name
    troubleName.value = query.troubleName
    isVavls.value = ['vavls', 'vaves'].includes(query.troubleCode)
    troubleCode.value = query.troubleCode
    troubleId.value = query.troubleId

    http
      .post('/EarlyWarning/infoList', {
        register_code: query.register_code,
        trouble_code: query.troubleCode,
      })
      .then((res) => {
        troubleId.value = res[0].troubleId
        detailList.value = res.map((item: any) => ({
          ...item,
          isChartVisible: false,
          isExpanded: false,
          chartData: isVavls.value
            ? { categories: [], series: [{ name: 'Z轴速度', data: [] }] }
            : { categories: [], series: [] },
          opts: isVavls.value ? { ...baseOpts.value, color: ['#FF4D4F'] } : { ...baseOpts.value },
          visibleSeries: isVavls.value ? ['Z轴速度'] : ['X轴加速度', 'Y轴加速度', 'Z轴加速度'],
        }))
      })
  }
})

const convertNegativeZero = (num: number) => (num === 0 ? 0 : num)

const handleExpandChart = (item: any, index: number) => {
  const currentItem = detailList.value[index]
  currentItem.isChartVisible = !currentItem.isChartVisible
  currentItem.isExpanded = !currentItem.isExpanded
  if (!currentItem.isExpanded) return

  postLiftWarningAcceleration({ fileUrl: item.fileUrl }).then((res) => {
    if (!Array.isArray(res)) return
    const categories: string[] = []
    const xData: number[] = []
    const yData: number[] = []
    const zData: number[] = []
    const zSpeedData: number[] = []
    const zSpeedAbs: number[] = []

    res.forEach((dataItem, idx) => {
      const { accelerations, timestamps } = dataItem
      categories.push(timestamps.toString())
      const zAccel = convertNegativeZero(accelerations[2])

      if (isVavls.value) {
        const currentTimestamp = Number(timestamps)
        let timeDiff = 0
        if (idx > 0) {
          const prevTimestamp = Number(res[idx - 1].timestamps)
          timeDiff = currentTimestamp - prevTimestamp
        }
        const last = zSpeedData[zSpeedData.length - 1] || 0
        const newSpeed = Number((last + zAccel * timeDiff).toFixed(3))
        zSpeedData.push(newSpeed)
        zSpeedAbs.push(Math.abs(newSpeed))
      } else {
        xData.push(convertNegativeZero(accelerations[0]))
        yData.push(convertNegativeZero(accelerations[1]))
        zData.push(zAccel)
      }
    })

    if (isVavls.value) {
      const maxSpeed = Math.max(...zSpeedAbs)
      const normalSpeed = 1.75
      const deviation = ((1 - maxSpeed / normalSpeed) * 100).toFixed(0)
      const deviationText =
        troubleCode.value === 'vaves'
          ? `最大速度 ${maxSpeed.toFixed(2)}m/s，高于正常速度 ${Math.abs(Number(deviation))}%`
          : `最大速度 ${maxSpeed.toFixed(2)}m/s，低于正常速度 ${Number(deviation)}%`

      currentItem.opts = {
        ...currentItem.opts,
        extra: {
          ...currentItem.opts.extra,
          markLine: {
            data: [
              {
                value: maxSpeed,
                lineColor: '#00dd00',
                labelFontColor: '#00dd00',
                showLabel: true,
                labelText: deviationText,
                labelAlign: 'left',
                labelOffsetX: 800,
                labelOffsetY: -30,
                labelBackgroundColor: 'transparent',
                backgroundColor: 'transparent',
                labelFontSize: 13,
                borderWidth: 0,
                labelPadding: 0,
              },
              {
                value: normalSpeed,
                lineColor: '#0000FF',
                showLabel: true,
                labelText: `正常速度${normalSpeed}m/s`,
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

      currentItem.chartData = {
        categories,
        series: [{ name: 'Z轴速度', data: zSpeedAbs, color: '#FF4D4F' }],
      }
    } else {
      currentItem.chartData = {
        categories,
        series: [
          { name: 'X轴加速度', data: xData, color: axisColorMap['X轴加速度'] },
          { name: 'Y轴加速度', data: yData, color: axisColorMap['Y轴加速度'] },
          { name: 'Z轴加速度', data: zData, color: axisColorMap['Z轴加速度'] },
        ],
      }
    }
  })
}

// 自定义 legend 切换
const toggleSeries = (item: any, axis: string) => {
  if (item.visibleSeries.includes(axis)) {
    item.visibleSeries = item.visibleSeries.filter((a: string) => a !== axis)
  } else {
    item.visibleSeries.push(axis)
  }
}

// legend 过滤数据
const formatChartData = (item: any) => {
  if (isVavls.value) return item.chartData
  return {
    categories: item.chartData.categories,
    series: item.chartData.series.filter((s: any) => item.visibleSeries.includes(s.name)),
  }
}

// 点击按钮跳转电梯反馈
const backMessage = () => {
  uni.navigateTo({ url: '/pages-sub/lift/monitor/feedback?troubleId=' + troubleId.value })
}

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
  height: 500rpx;
  margin-top: 20rpx;
  background-color: #f9f9f9;
  box-sizing: border-box;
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
</style>
