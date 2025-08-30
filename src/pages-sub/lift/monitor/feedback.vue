<template>
  <wrapper paddingType="top" :backgroundColor="COLOR_SECONDARY">
    <!-- 导航栏 -->
    <view class="navigation">
      <wd-icon name="arrow-left" @click="handleClickBack" :size="px2rpx(17)" color="#333" />
      <view class="title">电梯反馈</view>
    </view>

    <!-- 页面内容 -->
    <view class="content">
      <view class="scroll-box">
        <!-- 美化后的通知栏 -->
        <wd-notice-bar
          type="info"
          prefix="check-outline"
          :text="noticeText"
          color="#34D19D"
          background-color="#e6f7ef"
          closable
          wrapable
        ></wd-notice-bar>

        <view>
          <span class="section-title">请选择反馈类型状态</span>
          <view>
            <wd-radio-group v-model="radioValue" cell>
              <wd-radio value="1">正常</wd-radio>
              <wd-radio value="2">修复后正常</wd-radio>
              <wd-radio value="3">异常</wd-radio>
            </wd-radio-group>
          </view>
        </view>

        <view>
          <h2 class="section-title">
            反馈信息
            <view style="color: #aaaaaa">（异常状态必须填写备注）</view>
          </h2>
          <wd-textarea
            v-model="textareaValue"
            placeholder="请填写反馈内容..."
            :maxlength="200"
            clearable
            show-word-limit
          />
        </view>
        <template>
          <!-- <wd-loading :show="isLoading" text="提交中"></wd-loading> -->
          <!-- 按钮容器：右对齐 -->
          <view class="btn-wrap">
            <wd-button type="warning" @click="handleSubmit" :loading="isLoading" size="large">
              提交
            </wd-button>
          </view>
        </template>
      </view>
    </view>
  </wrapper>
</template>

<script lang="ts" setup>
import wrapper from '@/layouts/wrapper.vue'
import { px2rpx } from '@/utils/tools'
import { COLOR_SECONDARY } from '@/common/constant'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { postLiftWarningFeedback } from '@/service/maintenance/maintenance'

const isLoading = ref(false)

const textareaValue = ref<string>('')
const radioValue = ref('1')

// 获取到路由的数据
const troubleId = ref(0)

onLoad((option) => {
  troubleId.value = Number(option.troubleId)
})

// 通知栏提示文字
const noticeText = '感谢您对「小马养梯」的支持！欢迎您提出宝贵反馈～'

function handleClickBack() {
  uni.navigateBack()
}

const handleSubmit = async () => {
  isLoading.value = true
  try {
    const res = await postLiftWarningFeedback({
      trouble_id: troubleId.value,
      remark: textareaValue.value,
      status: Number(radioValue.value),
    })
    if (res.msg === '异常状态必须填写备注') {
      uni.showToast({
        title: '异常状态必须填写备注',
        icon: 'none',
      })
      return
    } else {
      // 显示弹窗，并等待 duration 时间（2 秒）加上额外 1 秒后跳转
      uni.showToast({
        title: res.msg,
        icon: 'success',
        duration: 2000,
        complete: () => {
          // toast 显示结束后进入回调
          setTimeout(() => {
            // 跳转两级页面返回
            uni.navigateBack({ delta: 2 })
          }, 1000) // 延迟 1 秒
        },
      })
    }

    // 重置表单内容
    textareaValue.value = ''
    radioValue.value = '1'
  } catch (err) {
    console.error('提交异常', err)
    // 可选择提示失败，或保持逻辑结构
  } finally {
    isLoading.value = false
  }

  console.log('反馈内容：', troubleId.value, textareaValue.value, '类型：', radioValue.value)
}
</script>

<style lang="scss" scoped>
$rpx-16: px2rpx(16);
$rpx-24: px2rpx(24);
$rpx-12: px2rpx(12);
$rpx-30: px2rpx(30);
$rpx-17: px2rpx(17);
$rpx-10: px2rpx(10);
$rpx-28: px2rpx(28);

%font-size-12 {
  @extend %font-size-xs;
  color: $color-black;
}

/* 导航栏 */
.navigation {
  @extend %flex-center;
  justify-content: flex-start;
  gap: $rpx-16;
  padding: 0 $rpx-24;
  height: $rpx-28;
  background: $color-secondary;

  .title {
    @extend %font-size-xl;
    flex: 1;
    text-align: center;
    color: $color-white;
  }
}

/* 页面主内容 */
.content {
  flex-grow: 1;
  margin-top: $rpx-10;
  background: #f5f5f5;
  border-radius: $rpx-30;
  overflow: scroll;

  .scroll-box {
    display: flex;
    flex-direction: column;
    gap: $rpx-16;
    padding: $rpx-16;
  }
}

/* 标题样式 */
.section-title {
  font-size: $rpx-16;
  font-weight: bold;
  margin-bottom: $rpx-8;
  display: flex;
  justify-content: flex-start;
}

/* 单选组间隔 */
.radio-group {
  margin-top: $rpx-8;
}

/* 提交按钮右对齐容器 */
.btn-wrap {
  display: flex;
  justify-content: flex-end;
  margin-top: $rpx-16;
}

/* 状态标签 */
.status-label {
  font-size: $rpx-14;
  margin-right: $rpx-8;
}
</style>
