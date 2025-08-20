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
        :size="px2rpx(24)"
        color="white"
      ></wd-icon>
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

// 返回上一页
function handleClickBack() {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
$rpx-17: px2rpx(17);
$rpx-60: px2rpx(60);
$rpx-24: px2rpx(24);

%font-size-12 {
  @extend %font-size-xs;
  color: $color-black;
}
</style>
