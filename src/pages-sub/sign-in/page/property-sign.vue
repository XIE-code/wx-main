<template>
  <page-meta :disable-scroll="true" />
  <wrapper paddingType="top" :backgroundColor="COLOR_SECONDARY">
    <!-- 头部导航 -->
    <view class="header">
      <view class="header-nav">
        <wd-icon name="arrow-left" @click="handleBack" :size="px2rpx(14)" color="white" />
        <view class="title">维保确认签名</view>
        <view class="header-badge">{{ orderIds.length }}个</view>
      </view>
    </view>

    <view class="content">
      <scroll-view class="scroll-box" scroll-y show-scrollbar="false">
        <!-- 顶部统计卡片 -->
        <view class="stats-card">
          <view class="stats-item">
            <text class="stats-number">{{ orderIds.length }}</text>
            <text class="stats-label">待签工单</text>
          </view>
          <view class="stats-divider"></view>
          <view class="stats-item">
            <text class="stats-number">{{ hasSignature ? '✓' : '—' }}</text>
            <text class="stats-label">签名状态</text>
          </view>
          <view class="stats-divider"></view>
          <view class="stats-item">
            <text class="stats-number">{{ remark.length }}/200</text>
            <text class="stats-label">备注字数</text>
          </view>
        </view>

        <!-- 工单列表 -->
        <view class="form-section">
          <view class="section-header">
            <view class="section-title-wrap">
              <text class="section-icon">📋</text>
              <text class="section-title">维保单列表</text>
            </view>
            <text class="section-badge">共 {{ orderIds.length }} 个</text>
          </view>
          <view class="order-list">
            <view v-for="(id, index) in orderIds" :key="index" class="order-item">
              <view class="order-number">{{ index + 1 }}</view>
              <view class="order-info">
                <text class="order-name">{{ getOrderName(id) }}</text>
              </view>
              <view class="order-status">待签</view>
            </view>
          </view>
        </view>

        <!-- 签名图片 -->
        <view class="form-section signature-section">
          <view class="section-header">
            <view class="section-title-wrap">
              <text class="section-icon">✍️</text>
              <text class="section-title">签名图片</text>
            </view>
            <text class="section-hint">手写签名</text>
          </view>
          <view class="signature-box" @click.stop="openSignaturePopup">
            <template v-if="signatureImg">
              <image :src="signatureImg" class="signature-img" mode="aspectFit" />
              <view class="signature-overlay">
                <text>✓ 已签名</text>
              </view>
            </template>
            <template v-else>
              <wd-icon name="edit" size="20" color="#c0c4cc" />
              <text class="signature-placeholder">点击此处手写签名</text>
            </template>
          </view>
          <view class="signature-actions">
            <button class="btn-clear" @click="clearSignature">
              <wd-icon name="delete" size="10" color="#e55353" />
              <text>清空</text>
            </button>
          </view>
        </view>

        <!-- 物业备注 -->
        <view class="form-section">
          <view class="section-header">
            <view class="section-title-wrap">
              <text class="section-icon">📝</text>
              <text class="section-title">物业备注</text>
            </view>
            <text class="section-hint">选填</text>
          </view>
          <view class="remark-wrapper">
            <textarea
              v-model="remark"
              class="remark-input"
              placeholder="请输入备注信息..."
              :maxlength="200"
              auto-height
            />
            <view class="remark-footer">
              <text class="remark-count">{{ remark.length }}/200</text>
            </view>
          </view>
        </view>

        <!-- 提交按钮 -->
        <view class="submit-section">
          <view class="submit-tip" v-if="!hasSignature && !submitting">
            <wd-icon name="info" size="10" color="#f2994a" />
            <text>请先完成签名</text>
          </view>
          <button class="btn-submit" :disabled="submitting || !hasSignature" @click="handleSubmit">
            <wd-icon v-if="submitting" name="loading" size="14" color="#fff" />
            <text>{{ submitting ? '提交中...' : '确认签字' }}</text>
            <text class="btn-submit-count" v-if="!submitting">({{ orderIds.length }})</text>
          </button>
        </view>

        <!-- 底部安全区 -->
        <view class="safe-bottom"></view>
      </scroll-view>
    </view>

    <!-- 签名弹窗 -->
    <view v-if="popupVisible" class="popup-mask" @touchmove.stop.prevent @click="cancelSignature">
      <view class="popup-content" @click.stop>
        <view class="popup-header">
          <text class="popup-title">手写签名</text>
          <view class="popup-close" @click="cancelSignature">
            <wd-icon name="close" size="14" color="#999" />
          </view>
        </view>

        <view class="popup-canvas-wrap">
          <JpSignature
            ref="signatureRef"
            canvasId="signCanvas"
            :width="canvasWidth"
            :height="canvasHeight"
            :lineColor="'#1a1a2e'"
            :lineWidth="3"
          />
        </view>

        <view class="popup-actions">
          <button class="btn-undo" @click="undoSignature">
            <wd-icon name="refresh" size="12" color="#f2994a" />
            <text>撤销</text>
          </button>
          <button class="btn-cancel" @click="cancelSignature">取消</button>
          <button class="btn-confirm" @click="confirmSignature">确认</button>
        </view>
      </view>
    </view>

    <!-- 结果弹窗 -->
    <view v-if="resultVisible" class="popup-mask" @click="closeResult">
      <view class="result-popup" @click.stop>
        <view class="result-icon-wrap" :class="resultData.fail_count > 0 ? 'fail' : 'success'">
          <wd-icon
            :name="resultData.fail_count > 0 ? 'warning' : 'check-circle'"
            :size="28"
            :color="resultData.fail_count > 0 ? '#e55353' : '#36b37e'"
          />
        </view>
        <text class="result-title">
          {{ resultData.fail_count > 0 ? '部分失败' : '全部成功' }}
        </text>
        <text class="result-desc">
          {{ resultData.fail_count > 0 ? '以下工单签字未通过' : '所有工单已成功签字' }}
        </text>

        <view class="result-stats">
          <view class="stat-item">
            <text class="stat-number success">{{ resultData.success_count }}</text>
            <text class="stat-label">成功</text>
          </view>
          <view class="stat-divider"></view>
          <view class="stat-item">
            <text class="stat-number fail">{{ resultData.fail_count }}</text>
            <text class="stat-label">失败</text>
          </view>
        </view>

        <view v-if="resultData.failed && resultData.failed.length > 0" class="result-failed">
          <view v-for="(fail, index) in resultData.failed" :key="index" class="failed-item">
            <text class="failed-id">#{{ fail.id }}</text>
            <text class="failed-reason">{{ fail.reason }}</text>
          </view>
        </view>

        <button class="btn-close-result" @click="closeResult">
          {{ resultData.fail_count > 0 ? '返回重试' : '完成' }}
        </button>
      </view>
    </view>
  </wrapper>
</template>

<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import wrapper from '@/layouts/wrapper.vue'
import JpSignature from '@/pages-sub/sign-in/components/jp-signature/jp-signature.vue'
import { COLOR_SECONDARY } from '@/common/constant'
import { px2rpx, uniShowToast } from '@/utils/tools'
import { postMaintenanceBatchSignature } from '@/service/maintenance/maintenance'
import { maintenancePage } from '@/common/pages'

// ==================== 类型定义 ====================
interface IResultData {
  image: string
  success_count: number
  fail_count: number
  success_ids: number[]
  failed: { id: number; reason: string }[]
}

// ==================== 静态数据 ====================
const ORDER_NAMES: Record<number, string> = {
  101: '电梯A-1栋',
  102: '电梯B-2栋',
  103: '电梯C-3栋',
  104: '电梯D-4栋',
  105: '电梯E-5栋',
  106: '电梯F-6栋',
  107: '电梯G-7栋',
  108: '电梯H-8栋',
  109: '电梯I-9栋',
  110: '电梯J-10栋',
}

// ==================== 路由参数 ====================
const ids = ref<string>('')
const orderIds = ref<number[]>([])
const orderNamesMap = ref<Record<number, string>>({})
const shareToken = ref<string>('')

// ==================== 状态 ====================
const submitting = ref(false)
const remark = ref('')
const signatureImg = ref<string>('')
const hasSignature = ref(false)
const resultVisible = ref(false)
const popupVisible = ref(false)

const resultData = ref<IResultData>({
  image: '',
  success_count: 0,
  fail_count: 0,
  success_ids: [],
  failed: [],
})

// ==================== 签名组件 ====================
const signatureRef = ref<InstanceType<typeof JpSignature> | null>(null)
const canvasWidth = ref(0)
const canvasHeight = ref(0)

// ==================== 生命周期 ====================
onLoad((options: any) => {
  console.log('📥 property-sign 页面加载参数:', options)

  // 支持两种参数格式：
  // 1. 批量分享：ids, names, t
  // 2. 单个分享：id, t, n

  const token = options.t || ''
  if (token) {
    shareToken.value = token
  }

  // 获取工单ID列表
  let idList: number[] = []

  if (options.ids) {
    // 批量分享
    idList = options.ids
      .split(',')
      .filter((id: string) => id)
      .map(Number)

    if (options.names) {
      try {
        orderNamesMap.value = JSON.parse(decodeURIComponent(options.names))
      } catch (e) {
        console.error('解析工单名称失败:', e)
        orderNamesMap.value = {}
      }
    }
  } else if (options.id) {
    // 单个分享
    idList = [Number(options.id)]

    if (options.n) {
      try {
        const name = decodeURIComponent(options.n)
        orderNamesMap.value = { [options.id]: name }
      } catch (e) {
        console.error('解析工单名称失败:', e)
      }
    }
  }

  if (idList.length === 0) {
    uniShowToast('缺少工单参数')
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
    return
  }

  orderIds.value = idList.filter((id) => !isNaN(id) && id > 0)

  if (orderIds.value.length === 0) {
    uniShowToast('工单参数无效')
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  }
})

onMounted(() => {
  uni.getSystemInfo({
    success(res) {
      canvasWidth.value = res.windowWidth - 72
      canvasHeight.value = Math.min(res.windowHeight * 0.45, 280)
    },
  })
})

// ==================== 方法 ====================
const getOrderName = (id: number): string => {
  if (orderNamesMap.value[id]) {
    return orderNamesMap.value[id]
  }
  return ORDER_NAMES[id] || `电梯-${id}`
}

const openSignaturePopup = () => {
  popupVisible.value = true
}

const cancelSignature = () => {
  popupVisible.value = false
  signatureRef.value?.clear()
}

const confirmSignature = async () => {
  if (!signatureRef.value) {
    uniShowToast('签名组件未加载')
    return
  }
  if (signatureRef.value.isEmpty()) {
    uniShowToast('请先签字')
    return
  }

  signatureRef.value.canvasToTempFilePath({
    success: (res) => {
      if (res.isEmpty) {
        uniShowToast('请先签字')
        return
      }
      if (res.tempFilePath) {
        signatureImg.value = res.tempFilePath
        hasSignature.value = true
        popupVisible.value = false
        uniShowToast('签名已保存')
      } else {
        uniShowToast('生成失败')
      }
    },
    fail: () => {
      uniShowToast('保存失败')
    },
  })
}

const undoSignature = () => {
  if (signatureRef.value) {
    signatureRef.value.undo()
  }
}

const clearSignature = () => {
  signatureImg.value = ''
  hasSignature.value = false
  signatureRef.value?.clear()
}

const handleBack = () => {
  uni.navigateBack()
}

const uploadSignatureImage = (filePath: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    // 这里替换为实际的上传逻辑
    // 示例：使用 uni.uploadFile 上传
    setTimeout(() => {
      const mockImgUrl = `/uploads/signature_${Date.now()}.png`
      resolve(mockImgUrl)
    }, 500)
  })
}

const handleSubmit = async () => {
  if (!hasSignature || !signatureImg.value) {
    uniShowToast('请先完成签名')
    return
  }

  if (orderIds.value.length === 0) {
    uniShowToast('没有可签字的工单')
    return
  }

  if (!shareToken.value) {
    uniShowToast('分享凭证无效，请重新获取')
    return
  }

  submitting.value = true

  try {
    const imgUrl = await uploadSignatureImage(signatureImg.value)
    if (!imgUrl) {
      uniShowToast('图片上传失败，请重试')
      submitting.value = false
      return
    }

    const params = {
      ids: orderIds.value,
      sign_token: shareToken.value,
      image: imgUrl,
      remark: remark.value || '',
    }

    const result = (await postMaintenanceBatchSignature(params)) as any

    const batchResult: IResultData = {
      image: imgUrl,
      success_count: result.successCount || 0,
      fail_count: result.failCount || 0,
      success_ids: result.successIds || [],
      failed: result.failedIds || [],
    }

    resultData.value = batchResult
    resultVisible.value = true
    clearSignature()

    if (batchResult.fail_count === 0) {
      uniShowToast('全部签字成功')
      uni.$emit('refreshMaintenanceData')
    } else {
      uniShowToast(`成功 ${batchResult.success_count} 个，失败 ${batchResult.fail_count} 个`)
      uni.$emit('refreshMaintenanceData')
    }
  } catch (error: any) {
    console.error('提交签字失败:', error)
    uniShowToast(error?.msg || error?.message || '提交失败，请重试')
  } finally {
    submitting.value = false
  }
}

const closeResult = () => {
  resultVisible.value = false
  if (resultData.value.fail_count === 0) {
    setTimeout(() => {
      // 跳转到保养页面
      uni.switchTab({
        url: maintenancePage,
      })
    }, 300)
  }
}
</script>

<style lang="scss" scoped>
$color-primary: #5b6fd9;
$color-primary-light: #eef1fc;
$color-success: #36b37e;
$color-success-light: #e8f8f2;
$color-danger: #e55353;
$color-danger-light: #fef0f0;
$color-warning: #f2994a;
$color-warning-light: #fef7ed;
$color-text-primary: #1a1a2e;
$color-text-normal: #4a4a5a;
$color-text-weak: #7a7a8a;
$color-text-light: #a0a0b0;
$color-border: #eaeaef;
$color-bg-page: #f5f6fa;
$color-bg-card: #ffffff;
$color-shadow: rgba(26, 26, 46, 0.06);

.header {
  padding: 0 $rpx-12 $rpx-6;

  .header-nav {
    display: flex;
    align-items: center;
    gap: $rpx-8;

    .title {
      flex: 1;
      font-size: $rpx-18;
      font-weight: 600;
      color: #fff;
      letter-spacing: 0.5px;
    }

    .header-badge {
      background: rgba(255, 255, 255, 0.2);
      color: #fff;
      font-size: $rpx-12;
      padding: $rpx-2 $rpx-10;
      border-radius: $rpx-16;
      backdrop-filter: blur(8px);
    }
  }
}

.content {
  flex: 1;
  overflow: hidden;
  padding: $rpx-8;
  background: $color-bg-page;
}

.scroll-box {
  height: 100%;
  padding-bottom: $rpx-12;
}

// ===== 统计卡片 =====
.stats-card {
  display: flex;
  align-items: center;
  background: $color-bg-card;
  border-radius: $rpx-10;
  padding: $rpx-10 $rpx-8;
  margin-bottom: $rpx-8;
  box-shadow: 0 2rpx 8rpx $color-shadow;

  .stats-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: $rpx-2;

    .stats-number {
      font-size: $rpx-20;
      font-weight: 700;
      color: $color-text-primary;
      line-height: 1.2;
    }

    .stats-label {
      font-size: $rpx-14;
      color: $color-text-light;
    }
  }

  .stats-divider {
    width: 1rpx;
    height: $rpx-24;
    background: $color-border;
  }
}

// ===== 通用区块 =====
.form-section {
  background: $color-bg-card;
  border-radius: $rpx-10;
  padding: $rpx-10 $rpx-12;
  margin-bottom: $rpx-8;
  box-shadow: 0 2rpx 8rpx $color-shadow;

  .section-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: $rpx-6;

    .section-title-wrap {
      display: flex;
      align-items: center;
      gap: $rpx-4;

      .section-icon {
        font-size: $rpx-16;
        line-height: 1;
      }

      .section-title {
        font-size: $rpx-18;
        font-weight: 600;
        color: $color-text-primary;
      }
    }

    .section-badge {
      font-size: $rpx-14;
      color: $color-text-light;
      background: $color-bg-page;
      padding: $rpx-2 $rpx-8;
      border-radius: $rpx-16;
    }

    .section-status {
      font-size: $rpx-12;
      color: $color-success;
      background: $color-success-light;
      padding: $rpx-2 $rpx-8;
      border-radius: $rpx-16;
      font-weight: 500;
    }

    .section-hint {
      font-size: $rpx-14;
      color: $color-text-light;
    }
  }
}

// ===== 工单列表 =====
.order-list {
  .order-item {
    display: flex;
    align-items: center;
    gap: $rpx-6;
    padding: $rpx-4 0;
    border-bottom: 1rpx solid $color-border;

    &:last-child {
      border-bottom: none;
      padding-bottom: 0;
    }

    .order-number {
      width: $rpx-24;
      height: $rpx-24;
      background: $color-primary-light;
      color: $color-primary;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: $rpx-14;
      font-weight: 600;
      flex-shrink: 0;
    }

    .order-info {
      flex: 1;
      display: flex;
      align-items: center;
      gap: $rpx-4;

      .order-name {
        font-size: $rpx-16;
        color: $color-text-normal;
      }
    }

    .order-status {
      font-size: $rpx-12;
      color: $color-warning;
      background: $color-warning-light;
      padding: $rpx-2 $rpx-8;
      border-radius: $rpx-16;
      flex-shrink: 0;
    }
  }
}

// ===== 签名 =====
.signature-section {
  .signature-box {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 240rpx;
    border: 2rpx dashed $color-border;
    border-radius: $rpx-6;
    background-color: #fafafc;
    transition: all 0.3s;
    gap: $rpx-4;

    &:active {
      background-color: #f5f5f8;
    }

    .signature-img {
      width: 100%;
      height: 100%;
      object-fit: contain;
      border-radius: $rpx-4;
    }

    .signature-overlay {
      position: absolute;
      top: $rpx-4;
      right: $rpx-4;
      background: $color-success;
      color: #fff;
      font-size: $rpx-12;
      padding: $rpx-2 $rpx-8;
      border-radius: $rpx-16;
    }

    .signature-placeholder {
      font-size: $rpx-16;
      color: $color-text-light;
    }
  }

  .signature-actions {
    display: flex;
    justify-content: flex-end;
    margin-top: $rpx-4;

    .btn-clear {
      display: flex;
      align-items: center;
      gap: $rpx-4;
      padding: $rpx-4 $rpx-12;
      border-radius: $rpx-16;
      font-size: $rpx-14;
      border: none;
      background: $color-danger-light;
      color: $color-danger;
      height: $rpx-32;

      &:active {
        opacity: 0.7;
      }
    }
  }
}

// ===== 备注 =====
.remark-wrapper {
  background: $color-bg-page;
  border-radius: $rpx-4;
  padding: $rpx-6 $rpx-8;

  .remark-input {
    width: 100%;
    min-height: $rpx-80;
    font-size: $rpx-16;
    color: $color-text-normal;
    background: transparent;
    border: none;
    outline: none;
    line-height: 1.5;
    resize: none;
  }

  .remark-footer {
    display: flex;
    justify-content: flex-end;
    margin-top: $rpx-2;

    .remark-count {
      font-size: $rpx-12;
      color: $color-text-light;
    }
  }
}

// ===== 提交 =====
.submit-section {
  margin-top: $rpx-2;

  .submit-tip {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: $rpx-4;
    margin-bottom: $rpx-6;
    font-size: $rpx-14;
    color: $color-warning;
  }

  .btn-submit {
    width: 100%;
    height: $rpx-52;
    background: linear-gradient(135deg, #5b6fd9, #7b8fe9);
    color: #fff;
    border-radius: $rpx-10;
    font-size: $rpx-20;
    font-weight: 600;
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: $rpx-4;
    box-shadow: 0 4rpx 12rpx rgba(91, 111, 217, 0.3);
    transition: all 0.3s;

    &[disabled] {
      opacity: 0.5;
      box-shadow: none;
    }

    &:active:not([disabled]) {
      transform: scale(0.98);
    }

    .btn-submit-count {
      font-size: $rpx-14;
      font-weight: 400;
      opacity: 0.8;
    }
  }
}

.safe-bottom {
  height: $rpx-10;
}

// ===== 签名弹窗 =====
.popup-mask {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 9999;
  width: 100%;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(4px);
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
  }
  to {
    transform: translateY(0);
  }
}

.popup-content {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: 100%;
  max-height: 88vh;
  padding: $rpx-14 $rpx-14 $rpx-20;
  background: #fff;
  border-top-left-radius: $rpx-16;
  border-top-right-radius: $rpx-16;
  animation: slideUp 0.35s ease;

  .popup-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: $rpx-8;
    padding-bottom: $rpx-6;
    border-bottom: 1rpx solid $color-border;

    .popup-title {
      font-size: $rpx-20;
      font-weight: 600;
      color: $color-text-primary;
    }

    .popup-close {
      width: $rpx-28;
      height: $rpx-28;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      background: $color-bg-page;

      &:active {
        background: $color-border;
      }
    }
  }

  .popup-canvas-wrap {
    flex: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #fafafc;
    border-radius: $rpx-6;
    border: 1rpx solid $color-border;
    overflow: hidden;
    min-height: 220rpx;
  }

  .popup-actions {
    display: flex;
    justify-content: space-between;
    margin-top: $rpx-10;
    gap: $rpx-6;

    button {
      flex: 1;
      height: $rpx-44;
      border-radius: $rpx-6;
      font-size: $rpx-18;
      font-weight: 500;
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: $rpx-4;
      transition: all 0.2s;

      &:active {
        transform: scale(0.96);
      }

      &.btn-undo {
        flex: 0.6;
        background: $color-warning-light;
        color: $color-warning;
      }

      &.btn-cancel {
        flex: 0.8;
        background: $color-bg-page;
        color: $color-text-normal;
      }

      &.btn-confirm {
        flex: 1.2;
        background: linear-gradient(135deg, #5b6fd9, #7b8fe9);
        color: #fff;
        box-shadow: 0 4rpx 10rpx rgba(91, 111, 217, 0.3);
      }
    }
  }
}

// ===== 结果弹窗 =====
.result-popup {
  position: fixed;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 78%;
  max-height: 75vh;
  background: #fff;
  border-radius: $rpx-16;
  padding: $rpx-20 $rpx-18;
  display: flex;
  flex-direction: column;
  align-items: center;
  animation: fadeIn 0.3s ease;

  .result-icon-wrap {
    width: $rpx-48;
    height: $rpx-48;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: $rpx-8;

    &.success {
      background: $color-success-light;
    }

    &.fail {
      background: $color-danger-light;
    }
  }

  .result-title {
    font-size: $rpx-20;
    font-weight: 600;
    color: $color-text-primary;
    margin-bottom: $rpx-4;
  }

  .result-desc {
    font-size: $rpx-16;
    color: $color-text-weak;
    text-align: center;
    margin-bottom: $rpx-12;
  }

  .result-stats {
    display: flex;
    align-items: center;
    width: 100%;
    padding: $rpx-8 0;
    border-top: 1rpx solid $color-border;
    border-bottom: 1rpx solid $color-border;
    margin-bottom: $rpx-10;

    .stat-item {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: $rpx-2;

      .stat-number {
        font-size: $rpx-24;
        font-weight: 700;

        &.success {
          color: $color-success;
        }
        &.fail {
          color: $color-danger;
        }
      }

      .stat-label {
        font-size: $rpx-14;
        color: $color-text-light;
      }
    }

    .stat-divider {
      width: 1rpx;
      height: $rpx-28;
      background: $color-border;
    }
  }

  .result-failed {
    width: 100%;
    max-height: 120rpx;
    overflow-y: auto;
    margin-bottom: $rpx-12;

    .failed-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: $rpx-4 $rpx-8;
      background: $color-danger-light;
      border-radius: $rpx-4;
      margin-bottom: $rpx-4;

      .failed-id {
        font-size: $rpx-14;
        font-weight: 500;
        color: $color-text-normal;
      }

      .failed-reason {
        font-size: $rpx-14;
        color: $color-danger;
      }
    }
  }

  .btn-close-result {
    width: 100%;
    height: $rpx-48;
    background: linear-gradient(135deg, #5b6fd9, #7b8fe9);
    color: #fff;
    border-radius: $rpx-6;
    font-size: $rpx-20;
    font-weight: 500;
    border: none;
    box-shadow: 0 4rpx 10rpx rgba(91, 111, 217, 0.3);

    &:active {
      transform: scale(0.97);
    }
  }
}
</style>
