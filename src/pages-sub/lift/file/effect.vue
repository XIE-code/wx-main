<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '维保效果',
  },
}
</route>

<template>
  <wrapper paddingType="top" :backgroundColor="COLOR_SECONDARY">
    <!-- 导航栏区域 -->
    <view class="navigation">
      <wd-icon
        name="arrow-left"
        @click="handleClickBack"
        :size="px2rpx(17)"
        active-color="#07c160"
        readonly
      ></wd-icon>

      <view class="title">维保效果</view>
    </view>

    <!-- 页面内容区域 -->
    <view class="content">
      <view class="scroll-box">
        <view v-if="onShowEffect">
          <view class="card-header">
            <view class="header-left">
              <span class="header-title">月度维保</span>
              <wd-rate v-model="rate" active-color="#07c160" :size="px2rpx(14)" readonly></wd-rate>
            </view>
            <span class="header-right">维保日：{{ maintenanceDateStr1 }}</span>
          </view>

          <!-- 堆叠柱状图1 -->
          <view class="card-center">
            <view class="card-center-header">
              <view style="width: 6px; height: 25px; background: #07c160"></view>
              <view style="width: 60%; font-weight: bold; margin-left: 6px">
                垂直运行次数及异常比例
              </view>
              <view
                style="display: flex; align-items: center; justify-content: flex-end; width: 40%"
              >
                <!-- 异常 -->
                <view class="status-item status-item-abnormal">
                  <view class="status-icon status-icon-abnormal"></view>
                  <text>异常</text>
                </view>

                <!-- 正常 -->
                <view class="status-item">
                  <view class="status-icon status-icon-normal"></view>
                  <text>正常</text>
                </view>
              </view>
            </view>
            <view class="card-center-box">
              <qiun-data-charts type="column" :opts="opts2" :chartData="chartData2" />
            </view>
          </view>
          <!-- 堆叠柱状图2 -->
          <view class="card-center">
            <view class="card-center-header">
              <view style="width: 6px; height: 25px; background: #07c160"></view>
              <view style="width: 60%; font-weight: bold; margin-left: 6px">
                开关门次数及异常比例
              </view>

              <view
                style="display: flex; align-items: center; justify-content: flex-end; width: 40%"
              >
                <!-- 异常 -->
                <view class="status-item status-item-abnormal">
                  <view class="status-icon status-icon-abnormal"></view>
                  <text>异常</text>
                </view>

                <!-- 正常 -->
                <view class="status-item">
                  <view class="status-icon status-icon-normal"></view>
                  <text>正常</text>
                </view>
              </view>
            </view>
            <view class="card-center-box">
              <qiun-data-charts type="column" :opts="opts1" :chartData="chartData1" />
            </view>
          </view>
        </view>
        <view v-else class="empty-box">
          <image src="/static/other/effect.png" class="empty-icon" />
          <view class="empty-title">效果评估中</view>
          <view class="empty-desc">维保完成后需要72小时进行效果评估</view>
        </view>
      </view>
    </view>
  </wrapper>
</template>

<script lang="ts" setup>
/* components */
import wrapper from '@/layouts/wrapper.vue'
/* constant */
import { COLOR_SECONDARY } from '@/common/constant'
/* utils */
import { px2rpx } from '@/utils/tools'
import { ref } from 'vue'
import { postGetEffectInfo } from '@/pages-sub/service/lift/lift'
import { onLoad } from '@dcloudio/uni-app'

const id = ref() // 电梯id
// 接收路由传递的参数,并转换为数字
onLoad((options) => {
  id.value = Number(options.id)
  fetchEffectData() // 调用异步函数
})

const rate = ref(3) //星星等级
const getEffectList = ref()
console.log('数据库数据', getEffectList)

const chartData1 = ref({})
const opts1 = ref({
  color: ['#ea7ccc'],
  padding: [15, 15, 0, 5],
  enableScroll: false,
  legend: {
    show: false,
  },
  xAxis: {
    disableGrid: true,
    type: 'category',
    data: [],
  },
  yAxis: {
    data: [
      {
        min: 0,
      },
    ],
  },
  extra: {
    column: {
      type: 'stack',
      width: 30,
      activeBgColor: '#000000',
      activeBgOpacity: 0.08,
      labelPosition: 'center',
      label: {
        // 维保日标记
        show: true,
        position: 'top',
        textFormatter: ({ value }: { value: number }) => {
          return value !== null ? '维保日' : ''
        },
        color: '#f44336', // 可自定义颜色
        fontSize: 12,
      },
    },
  },
})

const chartData2 = ref({})
const opts2 = ref({
  color: ['#ea7ccc'],
  padding: [15, 15, 0, 5],
  enableScroll: false,
  legend: {
    show: false,
  },
  xAxis: {
    disableGrid: true,
    type: 'category',
    data: [],
  },
  yAxis: {
    data: [
      {
        min: 0,
      },
    ],
  },
  extra: {
    column: {
      type: 'stack',
      width: 30,
      activeBgColor: '#000000',
      activeBgOpacity: 0.08,
      labelPosition: 'center',
    },
  },
})

const maintenanceDateStr1 = ref('') // 维保日期字符串
function formatChartData1(data: any) {
  console.log('数据', data)
  const categories = data.ocDoorDataChart.map((item: any) => {
    const date = new Date(item.date)
    const month = (date.getMonth() + 1).toString().padStart(2, '0') // 月份从0开始，需要加1
    const day = date.getDate().toString().padStart(2, '0') // 确保两位数
    return `${month}/${day}` // 格式化为 MM-DD
  })

  // 新增：获取维保索引
  const mDate = new Date(data.maintenanceDate)

  maintenanceDateStr1.value = `${(mDate.getMonth() + 1).toString().padStart(2, '0')}/${mDate
    .getDate()
    .toString()
    .padStart(2, '0')}`

  const maintenanceIndex = categories.findIndex((date) => date === maintenanceDateStr1)

  const normalData = data.ocDoorDataChart.map((item: any) => item.normalCount) //正常的数据
  const errData = data.ocDoorDataChart.map((item: any) => item.errCount) //异常的数据
  const errRatioData = data.ocDoorDataChart.map((item: any) =>
    item.errRatio != null ? Math.round(item.errRatio * 100) : 0,
  )

  // 5. 构造维保日覆盖柱子数据
  const maxValue = Math.max(...normalData.map((n, i) => n + errData[i]))
  const maintenanceOverlay = categories.map(() => null)
  if (maintenanceIndex >= 0) {
    maintenanceOverlay[maintenanceIndex] = maxValue * 1.15 // 提示框显示位置
  }

  chartData1.value = {
    categories,
    series: [
      {
        name: '正常',
        data: normalData,
        color: '#07c160',
        dataLabel: false, // 隐藏正常柱子数值
        textColor: 'rgba(0,0,0,0)', // 透明文字
      },
      {
        name: '异常',
        data: errData,
        color: '#f4b351',
        formatter: (_val: number, index: number) => {
          const percent = errRatioData[index] // 对应柱子的百分比
          return percent > 0 ? `${percent}%` : ''
        },
      },
    ],
  }
  opts1.value.xAxis.data = categories
}
function formatChartData2(data: any) {
  const categories = data.map((item: any) => {
    const date = new Date(item.date)
    const month = (date.getMonth() + 1).toString().padStart(2, '0') // 月份从0开始，需要加1
    const day = date.getDate().toString().padStart(2, '0') // 确保两位数
    return `${month}/${day}` // 格式化为 MM-DD
  })
  const normalData = data.map((item: any) => item.normalCount) //正常的数据
  const errData = data.map((item: any) => item.errCount) //异常的数据
  const errRatioData = data.map((item: any) =>
    item.errRatio != null ? Math.round(item.errRatio * 100) : 0,
  )
  console.log('errRatioData', errRatioData)

  chartData2.value = {
    categories,
    series: [
      {
        name: '正常',
        data: normalData,
        color: '#07c160',
        label: false,
        textColor: 'rgba(0,0,0,0)', // 透明文字
      },
      {
        name: '异常',
        data: errData,
        color: '#f4b351',
        formatter: (_val: number, index: number) => {
          const percent = errRatioData[index]
          return percent > 0 ? `${percent}%` : ''
        },
        // formatter: (_val: number, index: number) => {
        //   const percent = errRatioData[index] // 对应柱子的百分比
        //   return percent > 0 ? `${percent}%` : ''
        // },
      },
    ],
  }
  opts2.value.xAxis.data = categories
}

const onShowEffect = ref(true) //根据是否有数据显示维保效果
// 获取维保效果的数据
async function fetchEffectData() {
  try {
    const res = await postGetEffectInfo({ id: id.value })
    console.log('接口调用成功，返回数据：', res)
    if (Array.isArray(res) && res.length === 0) {
      onShowEffect.value = false
    } else {
      onShowEffect.value = true
    }
    getEffectList.value = res
    rate.value = res.star // 假设返回的数据中有 star 字段
    console.log('获取维保效果数据成功：', getEffectList.value)
    formatChartData1(res)
    formatChartData2(res.verticalDataChart)
  } catch (error) {}
}

// 返回上一页
function handleClickBack() {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
$rpx-17: px2rpx(17);
$rpx-60: px2rpx(60);
$rpx-24: px2rpx(24);
$rpx-16: px2rpx(16);
$rpx-12: px2rpx(12);
$rpx-14: px2rpx(14);
$rpx-26: px2rpx(26);
$rpx-32: px2rpx(32);

%font-size-12 {
  @extend %font-size-xs;
  color: $color-black;
}

// 导航栏
.navigation {
  @extend %flex-center;
  flex-shrink: 0;
  gap: $rpx-16;
  justify-content: flex-start;
  height: $rpx-24;
  padding: 0 $rpx-24;
  background: $color-secondary;

  .title {
    @extend %font-size-xl;
    @extend %flex-center;
    justify-content: center; /* 子元素靠左排列 */
    line-height: $rpx-28;
    color: $color-white;
  }
}

// 内容
.content {
  flex-grow: 1;
  margin-top: $rpx-10;
  overflow: scroll;
  background: #f5f5f5;
  border-radius: $rpx-30;
  .scroll-box {
    @extend %flex-column;
    position: relative;
    gap: $rpx-16;
    padding: $rpx-16 $rpx-16;

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: px2rpx(10) px2rpx(16);
      background: #ffffff;
      border-radius: px2rpx(12);
      box-shadow: rgba(0, 0, 0, 0.05) 0px 2px 8px 0px;

      .header-left {
        display: flex;
        align-items: center;
        gap: px2rpx(8); // 月度维保与星星评分间距
      }

      .header-title {
        font-weight: bold;
        font-size: px2rpx(16);
        color: #333333;
      }

      .header-right {
        font-weight: bold;
        font-size: px2rpx(14);
        color: #cd5c5c;
      }
    }

    .card-center-header {
      @extend %flex-between;
      align-items: center; /* 顶部对齐 */
      justify-content: flex-start; /* 子元素靠左排列 */
      padding: $rpx-16 $rpx-16;
      height: 88rpx;
      width: 100%;
      background: #fffafa;
      border-bottom: 1px solid #dcdcdc;
      box-shadow: rgba(99, 99, 99, 0.2) 0px 2px 8px 0px;
    }
    .card-center-box {
      width: 100%;
      height: 100%;
      padding: $rpx-16 $rpx-16;
      background: #fffafa;
      box-shadow: rgba(99, 99, 99, 0.2) 0px 2px 8px 0px;
    }
  }
}

// 状态项公共样式
.status-item {
  display: flex;
  align-items: center;
}

// 异常状态项（带右侧边距）
.status-item-abnormal {
  margin-right: 20rpx;
}

// 状态图标公共样式
.status-icon {
  width: 30rpx;
  height: 20rpx;
  margin-right: 8rpx;
}

// 异常图标样式
.status-icon-abnormal {
  background: #f4b351;
  border-radius: 6rpx;
}

// 正常图标样式
.status-icon-normal {
  background: #07c160;
  border-radius: 8rpx;
}

.empty-box {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40rpx 0;
  text-align: center;

  .empty-icon {
    width: 120rpx;
    height: 120rpx;
    margin-bottom: 20rpx;
  }

  .empty-title {
    font-size: 43rpx;
    color: #333;
    font-weight: bold;
    margin-bottom: 10rpx;
  }

  .empty-desc {
    font-size: 30rpx;
    color: #999;
    line-height: 55rpx;
  }
}
</style>
