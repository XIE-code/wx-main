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
            </view>
          </view>

          <!-- 音频播放组件 -->
          <audio
            :src="item.audioUrl"
            controls
            name="预警音频"
            author="小马养梯"
            class="audio-player"
          ></audio>
        </view>
      </view>
    </view>
  </wrapper>
</template>
<script lang="ts" setup>
import wrapper from '@/layouts/wrapper.vue'
import { http } from '@/utils/http'
import { onLoad } from '@dcloudio/uni-app'

const detailList = ref<Array<{ time: string; range: string; audioUrl: string; direction: string }>>(
  [],
)
const elevateName = ref('')
const troubleName = ref('')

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
          console.log(res)
          detailList.value = res
        })
    } catch (e) {
      console.error('数据解析失败:', e)
    }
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
</style>
