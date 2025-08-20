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
        <view class="title">{{ elevatorName }} - 故障信息</view>
      </view>

      <view class="trouble-title">{{ faultSyn }}</view>

      <view class="record-list">
        <view v-for="(item, index) in detailList" :key="index" class="record-card">
          <view class="record-header">
            <view class="record-time">{{ item.faultStartTime }}</view>
            <view class="record-info">
              <view class="direction up">
                {{ item.faultSyn }}
              </view>
            </view>
          </view>
        </view>
      </view>
    </view>
  </wrapper>
</template>
<script lang="ts" setup>
import wrapper from '@/layouts/wrapper.vue'
import { onLoad } from '@dcloudio/uni-app'
import { ref } from 'vue'
import { postMaintenanceFault } from '@/service/maintenance/maintenance' //电梯故障记录统计

const id = ref('')
const elevatorName = ref('')
const faultSyn = ref('')
const detailList = ref<
  {
    faultCode: string
    faultSyn: string
    faultStartTime: string
    repairType: number
  }[]
>([]) //故障信息
console.log('数据', detailList.value)

onLoad(async (options) => {
  id.value = options.id || ''
  elevatorName.value = decodeURIComponent(options.elevatorName || '')
  faultSyn.value = decodeURIComponent(options.faultSyn || '')
  console.log('id:', id.value)
  console.log('elevatorName123:', elevatorName.value)
  console.log('faultSyn:', faultSyn.value)

  try {
    // 调用接口并传入参数
    const response = await postMaintenanceFault({
      elevator_id: id.value,
      limit: 10, // 可根据实际需求调整
      fault_syn: faultSyn.value,
    })
    console.log('接口返回数据:', response.list)
    // 假设接口返回的数据结构中有一个 data 字段存储故障列表
    detailList.value = response.list
  } catch (error) {
    console.error('获取故障列表失败:', error)
  }
})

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
