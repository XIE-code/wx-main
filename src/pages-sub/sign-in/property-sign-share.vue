<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '保养签名确认',
    navigationStyle: 'default',
  },
}
</route>

<template>
  <page-meta :disable-scroll="popupVisible" />
  <view class="property-share-page" :class="{ 'property-share-page--locked': popupVisible }">
    <view v-if="pageError" class="property-share-error">{{ pageError }}</view>
    <view v-else-if="pageLoading" class="property-share-loading">加载中…</view>
    <template v-else>
      <view class="property-share-tip">
        <template v-if="alreadySigned">您已完成保养签名确认，以下为签字记录。</template>
        <template v-else>
          贵单位电梯已完成保养，请在本页完成保养签名确认。您无需登录维保小程序账号；链接由维保人员通过微信分享给您。
        </template>
      </view>
      <view v-if="displayName" class="property-share-name">电梯名称：{{ displayName }}</view>
      <view v-if="alreadySigned" class="property-share-signed-badge">已签字</view>

      <view class="maintenance-detail-section">
        <view class="maintenance-detail-toggle" @click="toggleMaintenanceDetail">
          <text class="property-share-label maintenance-detail-toggle-label">点击查看维保明细</text>
          <text
            class="maintenance-detail-arrow"
            :class="{ 'maintenance-detail-arrow--expanded': maintenanceExpanded }"
          >
            ›
          </text>
        </view>
        <view v-if="maintenanceExpanded" class="maintenance-detail-body">
          <view v-if="maintenanceLoading" class="maintenance-detail-loading">维保明细加载中…</view>
          <view v-else-if="maintenanceError" class="maintenance-detail-error">
            {{ maintenanceError }}
          </view>
          <view v-else-if="maintenanceList.length" class="maintenance-detail-list">
            <view
              v-for="(item, index) in maintenanceList"
              :key="item.pillId"
              class="maintenance-detail-item"
            >
              <view class="maintenance-detail-item-head">
                <text class="maintenance-detail-index">{{ index + 1 }}</text>
                <text class="maintenance-detail-name">{{ item.projectContent }}</text>
                <text
                  class="maintenance-detail-status"
                  :class="`maintenance-detail-status--${item.pillType}`"
                >
                  {{ getPillTypeLabel(item.pillType) }}
                </text>
              </view>
              <view v-if="item.projectSyn" class="maintenance-detail-row">
                <text class="maintenance-detail-row-label">备注信息</text>
                <text class="maintenance-detail-row-value">{{ item.projectSyn }}</text>
              </view>
              <view v-if="item.pillRemark" class="maintenance-detail-row">
                <text class="maintenance-detail-row-label">项目备注</text>
                <text class="maintenance-detail-row-value">{{ item.pillRemark }}</text>
              </view>
            </view>
          </view>
          <view v-else class="maintenance-detail-empty">暂无维保明细</view>
        </view>
      </view>

      <text class="property-share-label">{{ alreadySigned ? '签字记录' : '签字区域' }}</text>
      <view
        class="signature-box"
        :class="{ 'signature-box--readonly': alreadySigned }"
        @click.stop="!alreadySigned && openPopup()"
        :style="{
          border: alreadySigned
            ? '2px solid #52c41a'
            : popupVisible
              ? '2px solid #cccccc'
              : '2px solid #4a90e2',
        }"
      >
        <template v-if="signaturePreview">
          <image :src="signaturePreview" class="signature-img" mode="aspectFit" />
        </template>
        <template v-else>
          <text class="signature-placeholder">点击此处签名</text>
        </template>
      </view>

      <button
        v-if="!alreadySigned"
        class="btn-submit-share"
        type="primary"
        :disabled="submitting || !signatureTempPath"
        @click="handleSubmit"
      >
        {{ submitting ? '提交中…' : '提交签字' }}
      </button>
    </template>
  </view>

  <!-- 全屏签字挂载在页面根节点，避免长页面滚动导致 fixed 层错位 -->
  <view
    v-if="popupVisible"
    class="signature-fullscreen"
    :style="signatureFullscreenStyle"
    @touchmove.stop.prevent
  >
    <view class="signature-fullscreen-bar">
      <text class="signature-fullscreen-title">保养签名确认</text>
      <text class="signature-fullscreen-sub">全屏书写，完成后点确认</text>
    </view>
    <view class="signature-fullscreen-body">
      <JpSignature
        :key="signatureMountKey"
        ref="signatureRef"
        canvasId="propertyShareSignCanvas"
        :width="fullCanvasW"
        :height="fullCanvasH"
        :lineColor="'#000'"
        :lineWidth="4"
      />
    </view>
    <view
      class="signature-fullscreen-footer"
      :style="{ paddingBottom: `max(24rpx, env(safe-area-inset-bottom))` }"
    >
      <button class="fullscreen-btn fullscreen-btn--ghost" @click="cancelSignature">取消</button>
      <button class="fullscreen-btn" type="warn" @click="undo">撤销</button>
      <button class="fullscreen-btn" type="primary" @click="confirmSignature">确认</button>
    </view>
  </view>
</template>

<script lang="ts" setup>
import JpSignature from '@/pages-sub/sign-in/components/jp-signature/jp-signature.vue'
import { maintenanceImgUploadShareApi } from '@/common/api'
import {
  postMaintenanceMainProjectShare,
  postPropertySignatureCheckShare,
  postPropertySignatureShare,
} from '@/service/maintenance/maintenance'
import type { IMaintenanceProjectShareItem } from '@/service/maintenance/type'
import { getEnvBaseUrl, getServerOriginUrl } from '@/utils'
import { uniShowToast } from '@/utils/tools'
import { computed, ref } from 'vue'

const pageError = ref('')
const pageLoading = ref(true)
const alreadySigned = ref(false)
const shareId = ref(0)
const shareToken = ref('')
const displayName = ref('')
const maintenanceList = ref<IMaintenanceProjectShareItem[]>([])
const maintenanceLoading = ref(false)
const maintenanceError = ref('')
const maintenanceExpanded = ref(false)
const maintenanceFetched = ref(false)

const PILL_TYPE_LABEL: Record<IMaintenanceProjectShareItem['pillType'], string> = {
  1: '完成',
  2: '未处理',
  3: '已处理并更换零件',
  4: '没有该项',
}

function getPillTypeLabel(pillType: IMaintenanceProjectShareItem['pillType']) {
  return PILL_TYPE_LABEL[pillType] ?? '未知'
}

/** 全屏签名画布尺寸（px，与 JpSignature 一致） */
const windowHeight = ref(667)
const fullCanvasW = ref(300)
const fullCanvasH = ref(400)
/** 打开全屏时递增，强制重挂载画布以应用新尺寸 */
const signatureMountKey = ref(0)
const popupVisible = ref(false)
const signatureRef = ref<InstanceType<typeof JpSignature> | null>(null)
const signaturePreview = ref('')
const signatureTempPath = ref('')
const submitting = ref(false)

const signatureFullscreenStyle = computed(() => ({
  height: `${windowHeight.value}px`,
}))

function updateSignatureLayout(res: UniApp.GetSystemInfoResult) {
  const w = res.windowWidth
  const safeBottom = res.safeAreaInsets?.bottom ?? 0
  windowHeight.value = res.windowHeight
  const barTopPx = uni.upx2px(120)
  const barBottomPx = uni.upx2px(140) + safeBottom
  fullCanvasW.value = w
  fullCanvasH.value = Math.max(280, res.windowHeight - barTopPx - barBottomPx)
}

/** 将接口返回的相对路径拼接为可访问的完整图片地址（域名不含 /api） */
function resolveSignatureImageUrl(raw?: string) {
  const s = raw?.trim().replace(/\\/g, '/')
  if (!s || s === 'null' || s === 'undefined') return ''
  if (/^https?:\/\//i.test(s)) return s
  const base = getServerOriginUrl().replace(/\/$/, '')
  return s.startsWith('/') ? `${base}${s}` : `${base}/${s}`
}

async function fetchMaintenanceProjectList() {
  maintenanceLoading.value = true
  maintenanceError.value = ''
  try {
    const params: { id: number; sign_token?: string } = { id: shareId.value }
    if (!alreadySigned.value && shareToken.value) {
      params.sign_token = shareToken.value
    }
    const res = await postMaintenanceMainProjectShare(params)
    maintenanceList.value = res.list ?? []
  } catch (err: any) {
    maintenanceList.value = []
    maintenanceError.value = typeof err?.msg === 'string' ? err.msg : '维保明细加载失败，请稍后重试'
  } finally {
    maintenanceLoading.value = false
    maintenanceFetched.value = true
  }
}

async function toggleMaintenanceDetail() {
  maintenanceExpanded.value = !maintenanceExpanded.value
  if (maintenanceExpanded.value && !maintenanceFetched.value && !maintenanceLoading.value) {
    await fetchMaintenanceProjectList()
  }
}

async function checkShareSignatureStatus() {
  pageLoading.value = true
  try {
    const res = await postPropertySignatureCheckShare({
      id: shareId.value,
      sign_token: shareToken.value,
    })
    const imageUrl = resolveSignatureImageUrl(res.image)
    if (res.signed || imageUrl) {
      alreadySigned.value = true
      if (imageUrl) {
        signaturePreview.value = imageUrl
      }
    }
  } catch (err: any) {
    const msg = typeof err?.msg === 'string' ? err.msg : '加载签字状态失败，请稍后重试'
    pageError.value = msg
  } finally {
    pageLoading.value = false
  }
}

onLoad((options: Record<string, string | undefined>) => {
  const id = Number(options.id)
  const t = options.t ? String(options.t) : ''
  const n = options.n ? decodeURIComponent(String(options.n)) : ''
  if (!Number.isFinite(id) || id <= 0 || !t) {
    pageError.value = '链接无效或已过期，请让维保人员重新分享。'
    pageLoading.value = false
    return
  }
  shareId.value = id
  shareToken.value = t
  displayName.value = n
  checkShareSignatureStatus()
})

function openPopup() {
  if (alreadySigned.value) return
  uni.pageScrollTo({ scrollTop: 0, duration: 0 })
  uni.getSystemInfo({
    success(res) {
      updateSignatureLayout(res)
      signatureMountKey.value += 1
      popupVisible.value = true
    },
  })
}

function cancelSignature() {
  popupVisible.value = false
  signatureRef.value?.clear()
}

function undo() {
  signatureRef.value?.undo()
}

function confirmSignature() {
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
        signaturePreview.value = res.tempFilePath
        signatureTempPath.value = res.tempFilePath
        popupVisible.value = false
      } else {
        uniShowToast('生成签名失败')
      }
    },
    fail: () => uniShowToast('保存签名失败'),
  })
}

function parseUploadImgUrl(raw: string) {
  const regex = /"imgUrl":"(.*?)"/
  const match = raw.match(regex)
  return match ? match[1] : null
}

function uploadShareImage(filePath: string) {
  return new Promise<string>((resolve, reject) => {
    wx.uploadFile({
      url: getEnvBaseUrl() + maintenanceImgUploadShareApi,
      filePath,
      name: 'image',
      header: {
        'share-token': shareToken.value,
      },
      success(res) {
        const ok = res.statusCode === 200 || res.statusCode === 256
        if (ok && res.data) {
          resolve(typeof res.data === 'string' ? res.data : JSON.stringify(res.data))
        } else {
          reject(new Error(`上传失败：${res.statusCode}`))
        }
      },
      fail: reject,
    })
  })
}

async function handleSubmit() {
  if (!signatureTempPath.value) {
    uniShowToast('请先完成签字')
    return
  }
  submitting.value = true
  try {
    const uploadRaw = await uploadShareImage(signatureTempPath.value)
    const imageUrl = parseUploadImgUrl(uploadRaw)
    if (!imageUrl) {
      uniShowToast('上传图片解析失败')
      return
    }
    await postPropertySignatureShare({
      id: shareId.value,
      sign_token: shareToken.value,
      image: imageUrl,
    })
    uni.showToast({ title: '签字已提交', icon: 'success' })
    alreadySigned.value = true
    signaturePreview.value = resolveSignatureImageUrl(imageUrl)
    signatureTempPath.value = ''
  } catch (err: any) {
    const msg = typeof err?.msg === 'string' ? err.msg : '提交失败，请稍后重试'
    uni.showToast({ title: msg, icon: 'none' })
  } finally {
    submitting.value = false
  }
}
</script>

<style lang="scss" scoped>
.property-share-page {
  box-sizing: border-box;
  min-height: 100vh;
  padding: 32rpx;
  padding-bottom: calc(32rpx + env(safe-area-inset-bottom));
  background: #fff;
}

.property-share-page--locked {
  height: 100vh;
  overflow: hidden;
}

.property-share-error {
  padding: 48rpx 24rpx;
  font-size: 30rpx;
  line-height: 1.6;
  color: #c00;
}

.property-share-loading {
  padding: 48rpx 24rpx;
  font-size: 30rpx;
  color: #666;
  text-align: center;
}

.property-share-signed-badge {
  display: inline-block;
  padding: 8rpx 20rpx;
  margin-bottom: 24rpx;
  font-size: 26rpx;
  color: #389e0d;
  background: #f6ffed;
  border: 1rpx solid #b7eb8f;
  border-radius: 8rpx;
}

.property-share-tip {
  margin-bottom: 24rpx;
  font-size: 28rpx;
  line-height: 1.55;
  color: #666;
}

.property-share-name {
  margin-bottom: 24rpx;
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
}

.property-share-label {
  display: block;
  margin-bottom: 12rpx;
  font-size: 28rpx;
  color: #333;

  &:not(:first-of-type) {
    margin-top: 8rpx;
  }
}

.maintenance-detail-section {
  margin-bottom: 32rpx;
}

.maintenance-detail-toggle {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx 24rpx;
  background: #fafafa;
  border: 1rpx solid #eee;
  border-radius: 12rpx;
}

.maintenance-detail-toggle-label {
  margin-bottom: 0;
}

.maintenance-detail-arrow {
  flex-shrink: 0;
  font-size: 36rpx;
  line-height: 1;
  color: #999;
  transition: transform 0.2s ease;
  transform: rotate(90deg);
}

.maintenance-detail-arrow--expanded {
  transform: rotate(-90deg);
}

.maintenance-detail-body {
  margin-top: 16rpx;
}

.maintenance-detail-loading,
.maintenance-detail-empty {
  margin-bottom: 0;
  font-size: 26rpx;
  color: #999;
}

.maintenance-detail-error {
  margin-bottom: 0;
  font-size: 26rpx;
  line-height: 1.5;
  color: #c00;
}

.maintenance-detail-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-bottom: 0;
}

.maintenance-detail-item {
  padding: 20rpx 24rpx;
  background: #fafafa;
  border: 1rpx solid #eee;
  border-radius: 12rpx;
}

.maintenance-detail-item-head {
  display: flex;
  gap: 12rpx;
  align-items: flex-start;
}

.maintenance-detail-index {
  flex-shrink: 0;
  width: 40rpx;
  font-size: 26rpx;
  font-weight: 600;
  line-height: 1.5;
  color: #666;
  text-align: center;
}

.maintenance-detail-name {
  flex: 1;
  min-width: 0;
  font-size: 28rpx;
  line-height: 1.5;
  color: #333;
  word-break: break-all;
}

.maintenance-detail-status {
  flex-shrink: 0;
  padding: 4rpx 12rpx;
  font-size: 22rpx;
  line-height: 1.4;
  border-radius: 6rpx;
}

.maintenance-detail-status--1 {
  color: #389e0d;
  background: #f6ffed;
}

.maintenance-detail-status--2 {
  color: #d48806;
  background: #fffbe6;
}

.maintenance-detail-status--3 {
  color: #096dd9;
  background: #e6f7ff;
}

.maintenance-detail-status--4 {
  color: #666;
  background: #f0f0f0;
}

.maintenance-detail-row {
  display: flex;
  gap: 16rpx;
  padding-left: 52rpx;
  margin-top: 12rpx;
}

.maintenance-detail-row-label {
  flex-shrink: 0;
  font-size: 24rpx;
  color: #999;
}

.maintenance-detail-row-value {
  flex: 1;
  min-width: 0;
  font-size: 24rpx;
  line-height: 1.5;
  color: #666;
  word-break: break-all;
}

.signature-box {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 420rpx;
  margin-bottom: 40rpx;
  overflow: hidden;
  background: #f5f5f5;
  border-radius: 10rpx;
}

.signature-box--readonly {
  background: #fafafa;
}

.signature-placeholder {
  font-size: 28rpx;
  color: #999;
}

.signature-img {
  width: 100%;
  height: 100%;
}

.signature-fullscreen {
  position: fixed;
  top: 0;
  right: 0;
  left: 0;
  z-index: 9999;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: 100%;
  background: #fff;
}

.signature-fullscreen-bar {
  flex-shrink: 0;
  padding: 24rpx 24rpx 16rpx;
  text-align: center;
  border-bottom: 1rpx solid #eee;
}

.signature-fullscreen-title {
  display: block;
  font-size: 34rpx;
  font-weight: 600;
  color: #333;
}

.signature-fullscreen-sub {
  display: block;
  margin-top: 8rpx;
  font-size: 24rpx;
  color: #999;
}

.signature-fullscreen-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: stretch;
  justify-content: center;
  min-height: 0;
  background: #f7f7f7;
}

.signature-fullscreen-footer {
  display: flex;
  flex-shrink: 0;
  gap: 16rpx;
  align-items: center;
  justify-content: center;
  padding: 20rpx 24rpx 24rpx;
  border-top: 1rpx solid #eee;
}

.fullscreen-btn {
  flex: 1;
  min-width: 0;
  max-width: 240rpx;
  font-size: 28rpx;
}

.fullscreen-btn--ghost {
  color: #666;
  background: #f0f0f0;
}

.btn-submit-share {
  width: 100%;
  margin-top: 16rpx;
}
</style>
