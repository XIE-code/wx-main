<template>
  <wrapper paddingType="top" :backgroundColor="COLOR_SECONDARY">
    <view class="header">
      <view class="header-nav">
        <wd-icon name="arrow-left" @click="handleBack" :size="px2rpx(24)" color="white" />
        <view class="title">{{ title }}</view>
      </view>
    </view>

    <view class="scroll-box">
      <wd-loading v-if="loading" />

      <template v-else-if="detail">
        <view class="info-card">
          <view>电梯：{{ detail.elevatorName }}</view>
          <view>状态：{{ detail.statusText || (detail.status === 1 ? '已完成' : '待处理') }}</view>
          <view v-if="detail.deadline">截止：{{ detail.deadline }}</view>
        </view>

        <view v-if="checkItems.length" class="section">
          <text class="section-title">检查项</text>
          <view class="check-item" v-for="(item, idx) in checkItems" :key="idx">
            <view class="check-name">{{ item.name }}</view>
            <view v-if="item.desc" class="check-desc">{{ item.desc }}</view>
            <wd-input
              v-if="detail.status !== 1"
              v-model="item.result"
              placeholder="检查结果"
              custom-class="check-input"
            />
            <view v-else class="check-result">结果：{{ item.result || '-' }}</view>
          </view>
        </view>

        <view class="section">
          <text class="section-title">备注</text>
          <wd-textarea v-if="detail.status !== 1" v-model="remark" placeholder="请填写备注..." />
          <view v-else>{{ remark || '无' }}</view>
        </view>

        <view class="section">
          <text class="section-title">签字确认</text>
          <image
            v-if="signatureImg"
            :src="signatureImg"
            mode="aspectFit"
            class="signature-preview"
          />
          <template v-if="detail.status !== 1">
            <button class="btn-sign" @click="popupVisible = true">点击签字</button>
            <wd-popup v-model="popupVisible" position="bottom" custom-style="height: 60vh;">
              <view class="sign-popup">
                <JpSignature ref="signatureRef" />
                <view class="sign-actions">
                  <button @click="clearSign">清空</button>
                  <button class="primary" @click="confirmSign">确认</button>
                </view>
              </view>
            </wd-popup>
          </template>
        </view>

        <button
          v-if="detail.status !== 1"
          class="submit-btn"
          :disabled="submitting"
          @click="onSubmit"
        >
          {{ submitting ? '提交中...' : '提交' }}
        </button>
      </template>
    </view>
  </wrapper>
</template>

<script lang="ts" setup>
import wrapper from '@/layouts/wrapper.vue'
import JpSignature from '@/pages-sub/sign-in/components/jp-signature/jp-signature.vue'
import { px2rpx } from '@/utils/tools'
import { COLOR_SECONDARY } from '@/common/constant'
import { useSafetyDetail } from '../composables/useSafetyDetail'
import type { ISafetyDetailResponse, ISafetySubmitParams } from '@/service/safety/type'
import { onLoad } from '@dcloudio/uni-app'

const props = defineProps<{
  title: string
  fetchDetail: (params: { id: number }) => Promise<ISafetyDetailResponse>
  submitDetail: (params: ISafetySubmitParams) => Promise<unknown>
}>()

const popupVisible = ref(false)
const signatureRef = ref<InstanceType<typeof JpSignature> | null>(null)
const localSignaturePath = ref('')

const {
  id,
  detail,
  remark,
  checkItems,
  signatureImg,
  submitting,
  loading,
  loadDetail,
  handleSubmit,
} = useSafetyDetail(props.fetchDetail, props.submitDetail)

const handleBack = () => uni.navigateBack()

const clearSign = () => signatureRef.value?.clear()

const confirmSign = () => {
  if (!signatureRef.value) return
  signatureRef.value.canvasToTempFilePath({
    success: (res) => {
      if (res.tempFilePath) {
        localSignaturePath.value = res.tempFilePath
        signatureImg.value = res.tempFilePath
        popupVisible.value = false
        uni.showToast({ title: '签名已保存', icon: 'success' })
      }
    },
    fail: () => uni.showToast({ title: '签名保存失败', icon: 'none' }),
  })
}

const getSignaturePath = (): Promise<string> => {
  if (localSignaturePath.value) return Promise.resolve(localSignaturePath.value)
  if (!signatureRef.value) return Promise.reject(new Error('请先签字'))
  return new Promise((resolve, reject) => {
    signatureRef.value!.canvasToTempFilePath({
      success: (res) =>
        res.tempFilePath ? resolve(res.tempFilePath) : reject(new Error('未生成签名图片')),
      fail: (err) =>
        reject(
          err instanceof Error ? err : new Error(String(err?.errMsg ?? err ?? '导出签名失败')),
        ),
    })
  })
}

const onSubmit = () => handleSubmit(getSignaturePath)

onLoad((options) => {
  id.value = Number(options?.id)
  loadDetail()
})
</script>

<style lang="scss" scoped>
$rpx-120: px2rpx(120);

.header {
  padding: $rpx-16 $rpx-24;
  color: $color-white;

  .header-nav {
    @extend %flex-center;
    gap: $rpx-12;
    justify-content: flex-start;

    .title {
      @extend %font-size-lg;
      font-weight: 600;
    }
  }
}

.scroll-box {
  flex: 1;
  padding: $rpx-16;
  overflow: scroll;
  background: #f5f5f5;
  border-radius: $rpx-16 $rpx-16 0 0;
}

.info-card,
.section {
  padding: $rpx-16;
  margin-bottom: $rpx-12;
  background: $color-white;
  border-radius: $rpx-8;
}

.section-title {
  @extend %font-size-base;
  display: block;
  margin-bottom: $rpx-12;
  font-weight: 600;
}

.check-item {
  padding: $rpx-12 0;
  border-bottom: $rpx-1 solid $color-border;

  .check-name {
    font-weight: 600;
  }

  .check-desc {
    @extend %font-size-sm;
    margin: $rpx-4 0;
    color: $color-gray-70;
  }
}

.signature-preview {
  width: 100%;
  height: $rpx-120;
  margin-bottom: $rpx-12;
}

.btn-sign {
  @extend %btn-reset;
  width: 100%;
  padding: $rpx-12;
  color: $color-primary;
  background: rgba(83, 157, 243, 0.1);
  border-radius: $rpx-8;
}

.sign-popup {
  padding: $rpx-16;

  .sign-actions {
    @extend %flex-between;
    margin-top: $rpx-12;

    button {
      flex: 1;
      margin: 0 $rpx-8;

      &.primary {
        color: $color-white;
        background: $color-primary;
      }
    }
  }
}

.submit-btn {
  width: 100%;
  margin-top: $rpx-24;
  color: $color-white;
  background: $color-secondary;
  border-radius: $rpx-8;
}
</style>
