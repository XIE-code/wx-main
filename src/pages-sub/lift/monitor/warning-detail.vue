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
      <view class="navigation">
        <wd-icon name="arrow-left" @click="handleBack" size="24px" color="#333" />
        <view class="title">{{ elevateName }} - 预警详情</view>
      </view>

      <view class="trouble-title">{{ troubleName }}</view>

      <view class="record-list">
        <view v-for="(item, index) in detailList" :key="index" class="record-card">
          <view class="record-header">
            <view class="record-time">{{ item.time }}</view>
            <view class="record-info">
              <view class="direction up">
                {{ item.direction }}
              </view>
              <view class="range">{{ item.range }}</view>
              <wd-button type="success" size="small" @click="handleExpandChart(item, index)">
                {{ item.isExpanded ? '▲' : '查看详情' }}
              </wd-button>
            </view>
          </view>

          <!-- 音频播放组件 -->
          <audio
            :src="item.audioUrl"
            controls
            name="预警音频"
            author="小马养梯"
            class="audio-player"
            v-if="item.isChartVisible"
          ></audio>
          <!-- 电梯预警折线图 -->
          <view v-if="item.isChartVisible" class="charts-box">
            <qiun-data-charts
              type="line"
              :opts="item.opts"
              :chartData="item.chartData"
              :canvas2d="true"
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
import { ref, onMounted } from 'vue'
import { postLiftWarningDetail, postLiftWarningAcceleration } from '@/pages-sub/service/lift/lift'

const detailList = ref<
  Array<{
    time: string
    range: string
    audioUrl: string
    direction: string
    fileUrl: string
    isChartVisible: boolean
    isExpanded: boolean // 新增字段记录展开状态
    chartData: any
    opts: any
  }>
>([])
const elevateName = ref('')
const troubleName = ref('')

// 图表数据
const chartData = ref({})
const opts = ref({
  color: ['#1890FF', '#91CB74', '#FF4D4F'], // 三条线分别用蓝、绿、红三色
  padding: [15, 10, 0, 15],
  enableScroll: false,
  dataLabel: false,
  dataPointShape: false,
  pixelRatio: 1,
  legend: {
    show: true, // 显示图例区分三个轴
    position: 'top',
    textStyle: { color: '#666' },
  },
  xAxis: {
    disableGrid: true,
    name: '时间戳', // 横轴名称
    labelCount: 6,
    formatter: (value: any) => {
      const numValue = parseFloat(value)
      return isNaN(numValue) ? value : numValue.toFixed(2)
    },
  },
  yAxis: {
    gridType: 'dash',
    splitNumber: 3,
    name: '加速度', // 纵轴名称
    formatter: (value: number) => {
      return value.toFixed(2)
    },
  },
  extra: {
    line: {
      type: 'straight', // 单时间点用直线更合适
      width: 2,
      activeType: 'hollow',
      animation: false, // 关闭动画提升性能
    },
    area: {
      show: true,
      opacity: 0.1,
      color: ['#FFE4E1', '#C1E7FF', '#D4F4D9'], // 各轴填充色
    },
  },
  // 配置数据标签
  series: {
    label: {
      show: false, // 默认不显示数字
      position: 'top', // 数字显示位置
      color: '#333', // 数字颜色
      fontSize: 12, // 数字字体大小
    },
    // 配置点击时显示数字
    itemStyle: {
      emphasis: {
        label: {
          show: true, // 点击时显示数字
        },
      },
    },
  },
})

// 获取图表数据
const getChartData = () => {
  chartData.value = {
    categories: [],
    series: [
      { name: 'X轴加速度', data: [] },
      { name: 'Y轴加速度', data: [] },
      { name: 'Z轴加速度', data: [] },
    ],
  }
}

// 页面挂载后调用
onMounted(() => {
  getChartData()
})

onLoad((query) => {
  console.log(query)
  if (query) {
    elevateName.value = query.name
    troubleName.value = query.troubleName
    try {
      http
        .post('/EarlyWarning/infoList', {
          register_code: query.register_code,
          trouble_code: query.troubleCode,
        })
        .then((res) => {
          detailList.value = res.map((item) => ({
            ...item,
            isChartVisible: false,
            isExpanded: false,
            // 初始化当前记录的图表数据（空数据）
            chartData: {
              categories: [],
              series: [
                { name: 'X轴', data: [] },
                { name: 'Y轴', data: [] },
                { name: 'Z轴', data: [] },
              ],
            },
            opts: { ...opts.value }, // 复制全局配置作为当前记录的配置
          }))
        })
    } catch (e) {
      console.error('数据解析失败:', e)
    }
  }
})

// 将 -0 转换为 0 的函数
const convertNegativeZero = (num: number) => (num === 0 ? 0 : num)

// 处理点击展开图表事件
const handleExpandChart = (item: any, index: number) => {
  // 切换展开状态
  detailList.value[index].isChartVisible = !detailList.value[index].isChartVisible
  detailList.value[index].isExpanded = !detailList.value[index].isExpanded

  // 只有展开时才加载数据
  if (detailList.value[index].isExpanded) {
    try {
      postLiftWarningAcceleration({
        fileUrl: item.fileUrl,
      }).then((res) => {
        console.log('接口返回数据:', res)
        if (Array.isArray(res)) {
          const slicedRes = res.slice(0, 1000000)
          const categories: string[] = []
          const xData: number[] = []
          const yData: number[] = []
          const zData: number[] = []

          slicedRes.forEach((dataItem) => {
            const { accelerations, timestamps } = dataItem
            categories.push(timestamps.toString())
            xData.push(convertNegativeZero(accelerations[0]))
            yData.push(convertNegativeZero(accelerations[1]))
            zData.push(convertNegativeZero(accelerations[2]))
          })

          // 格式化图表数据（x轴为时间戳，y轴为三个方向的加速度）
          detailList.value[index].chartData = {
            categories,
            series: [
              { name: 'X轴加速度', data: xData },
              { name: 'Y轴加速度', data: yData },
              { name: 'Z轴加速度', data: zData },
            ],
          }
        } else {
          console.error('接口返回数据不是数组类型:', res)
        }
      })
    } catch (e) {
      console.error('数据解析失败:', e)
    }
  }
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
  max-width: 80%; /* 限制最大宽度，避免超出屏幕 */
  padding: 10rpx 20rpx;
  margin-top: 20rpx;
  margin-left: 30rpx;
  overflow: hidden;
  font-size: 26rpx;
  color: #fff;
  text-overflow: ellipsis; /* 超出时显示省略号 */
  white-space: nowrap; /* 防止换行 */
  background: #4caf50;
  border-radius: 30rpx;
}

.record-card {
  padding: 24rpx;
  margin-bottom: 20rpx;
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
  margin: 0 auto;
  margin-top: 16rpx;
  text-align: center;
}
.charts-box {
  width: 100%;
  height: 300px;
  margin-top: 16rpx;
  padding: 10rpx;
  background-color: #f9f9f9;
  border-radius: 8rpx;
}
</style>
