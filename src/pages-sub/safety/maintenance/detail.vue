<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '维保详情',
  },
}
</route>

<template>
  <wrapper paddingType="top" :backgroundColor="COLOR_SECONDARY">
    <view class="header">
      <view class="header-nav">
        <wd-icon name="arrow-left" @click="handleBack" :size="px2rpx(24)" color="white" />
        <view class="title">维保详情</view>
      </view>
    </view>

    <view class="scroll-box">
      <wd-loading v-if="loading" />

      <template v-else>
        <!-- 电梯信息 -->
        <view class="elevator-header">
          <view class="elevator-header-top">
            <view class="elevator-name">{{ detailInfo.eleName || '--' }}</view>
            <view class="elevator-status" :class="statusClass">
              {{ statusText }}
            </view>
          </view>
          <view class="elevator-header-info">
            <text class="info-item">编号：{{ detailInfo.eleNumber || '--' }}</text>
            <text class="info-item">类型：{{ detailInfo.varietyType || '--' }}</text>
          </view>
        </view>

        <!-- 信息网格 -->
        <view class="info-grid">
          <view class="grid-item">
            <text class="grid-label">📍 地址</text>
            <text class="grid-value">{{ detailInfo.address || '--' }}</text>
          </view>
          <view class="grid-item">
            <text class="grid-label">🏘️ 小区</text>
            <text class="grid-value">{{ detailInfo.villageName || '--' }}</text>
          </view>
          <view class="grid-item">
            <text class="grid-label">📋 注册代码</text>
            <text class="grid-value">{{ detailInfo.registerCode || '--' }}</text>
          </view>
          <view class="grid-item">
            <text class="grid-label">🔢 出厂编号</text>
            <text class="grid-value">{{ detailInfo.factoryCode || '--' }}</text>
          </view>
          <view class="grid-item">
            <text class="grid-label">🛠️ 保养类型</text>
            <text class="grid-value">{{ detailInfo.maintType || '--' }}</text>
          </view>
          <view class="grid-item">
            <text class="grid-label">📅 保养日期</text>
            <text class="grid-value">{{ detailInfo.maintTime || '--' }}</text>
          </view>
          <view class="grid-item" v-if="detailInfo.userName">
            <text class="grid-label">👤 维保人员</text>
            <text class="grid-value">{{ detailInfo.userName }}</text>
          </view>
          <view class="grid-item" v-if="detailInfo.maintSn">
            <text class="grid-label">📄 维保单号</text>
            <text class="grid-value">{{ detailInfo.maintSn }}</text>
          </view>
        </view>

        <!-- 维保项目 -->
        <view class="project-section">
          <view class="section-header">
            <view class="section-header-left">
              <text class="section-icon">📋</text>
              <text class="section-title">维保项目</text>
            </view>
            <text class="section-count">共 {{ projectList.length }} 项</text>
          </view>

          <view class="project-list-wrapper" :class="{ expanded: isExpanded }">
            <view
              class="project-item"
              v-for="(item, index) in projectList"
              :key="item.pillId || index"
            >
              <view class="project-index">{{ index + 1 }}</view>
              <view class="project-content">
                <view class="project-name">{{ item.projectContent }}</view>
                <view class="project-standard">标准：{{ item.projectSyn }}</view>
              </view>
              <view class="project-status" :class="getProjectStatusClass(item.pillType)">
                {{ getProjectStatusText(item.pillType) }}
                <text v-if="item.pillType === 3" class="status-detail">（已更换）</text>
                <text v-if="item.pillType === 4" class="status-detail">（无此项）</text>
              </view>
            </view>
          </view>

          <view class="toggle-btn" @click="toggleExpand">
            <text class="toggle-text">{{ isExpanded ? '收起' : '展开全部' }}</text>
            <text class="toggle-icon">{{ isExpanded ? '▲' : '▼' }}</text>
          </view>
        </view>

        <!-- 签名区域 -->
        <view class="sign-section">
          <view class="section-header">
            <view class="section-header-left">
              <text class="section-icon">✍️</text>
              <text class="section-title">维保确认签名</text>
            </view>
            <text v-if="!detailInfo.signatureImgThree" class="sign-required">* 必签</text>
            <text v-else class="sign-done">✅ 已签名</text>
          </view>

          <view
            class="signature-box"
            @click="!detailInfo.signatureImgThree && openSignaturePopup()"
            :style="{
              border: detailInfo.signatureImgThree
                ? '2px solid #34c759'
                : isSignatureFocused
                  ? '2px solid #4a90e2'
                  : '2px solid #e8ecf1',
              background: detailInfo.signatureImgThree ? '#f0faf0' : '#f8f9fa',
            }"
          >
            <template v-if="detailInfo.signatureImgThree">
              <image
                :src="displaySignatureUrl"
                class="signature-img"
                mode="aspectFit"
                @error="onImageError"
              />
            </template>
            <template v-else-if="signatureImg">
              <image :src="signatureImg" class="signature-img" mode="aspectFit" />
            </template>
            <template v-else>
              <view class="signature-placeholder">
                <text class="signature-icon">✍️</text>
                <text class="signature-text">点击此处签名</text>
              </view>
            </template>
          </view>

          <button
            v-if="!detailInfo.signatureImgThree"
            class="btn-submit"
            :disabled="submitting"
            @click="handleSubmit"
          >
            {{ submitting ? '提交中...' : '确认提交' }}
          </button>
        </view>
      </template>
    </view>

    <!-- 签名弹窗 -->
    <view v-if="popupVisible" class="popup-mask" @touchmove.stop.prevent>
      <view class="popup-content">
        <text class="popup-title">维保确认签名</text>
        <JpSignature
          ref="signatureRef"
          canvasId="signCanvas"
          :width="canvasWidth"
          :height="canvasHeight"
          :lineColor="'#000'"
          :lineWidth="4"
        />
        <view class="popup-actions">
          <button class="popup-btn popup-btn-cancel" @click="cancelSignature">取消</button>
          <button class="popup-btn popup-btn-undo" @click="undoSignature">撤消</button>
          <button class="popup-btn popup-btn-confirm" @click="confirmSignature">确认</button>
        </view>
      </view>
    </view>
  </wrapper>
</template>

<script lang="ts" setup>
import wrapper from '@/layouts/wrapper.vue'
import JpSignature from '@/pages-sub/sign-in/components/jp-signature/jp-signature.vue'
import { COLOR_SECONDARY } from '@/common/constant'
import { px2rpx } from '@/utils/tools'
import { ref, computed, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import {
  postMainDetail,
  postMaintenanceProject,
  postMaintenanceSignature,
} from '@/service/maintenance/maintenance'
import { maintenanceImgUploadApi } from '@/common/api'
import { useUserStore } from '@/store'
import { getServerOriginUrl, getEnvBaseUrl } from '@/utils/index'

defineOptions({ name: 'MaintenanceDetail' })

// ====================== 状态 ======================
const loading = ref(false)
const isExpanded = ref(false)
const popupVisible = ref(false)
const isSignatureFocused = ref(false)
const signatureRef = ref<InstanceType<typeof JpSignature> | null>(null)
const signatureImg = ref('')
const signatureValue = ref('')
const remark = ref('')
const submitting = ref(false)
const canvasWidth = ref(0)
const canvasHeight = ref(0)
const projectList = ref<any[]>([])
const signatureServerUrl = ref('')

const detailInfo = ref({
  id: 0,
  eleName: '',
  eleNumber: '',
  address: '',
  villageName: '',
  varietyType: '',
  registerCode: '',
  factoryCode: '',
  maintType: '',
  maintTime: '',
  isMaintain: 1,
  isMaintainTan: 0,
  userName: '',
  maintSn: '',
  signatureImgThree: '',
  signature_img_three: '',
})

// ====================== 计算属性 ======================
const statusMap: Record<number, { class: string; text: string }> = {
  1: { class: 'status-wait', text: '待维保' },
  2: { class: 'status-done', text: '已维保' },
  3: { class: 'status-current', text: '进行中' },
  4: { class: 'status-timeout', text: '逾期签到' },
}

const statusClass = computed(() => statusMap[detailInfo.value.isMaintain]?.class || '')
const statusText = computed(() => statusMap[detailInfo.value.isMaintain]?.text || '未知')

// ✅ 获取用于显示的完整签名URL
const displaySignatureUrl = computed(() => {
  if (!detailInfo.value.signatureImgThree) return ''
  return resolveSignatureImageUrl(detailInfo.value.signatureImgThree)
})

// ====================== 工具函数 ======================
const resolveSignatureImageUrl = (raw?: string) => {
  if (!raw) return ''
  // 如果已经是完整URL，直接返回
  if (/^https?:\/\//i.test(raw)) return raw
  // 相对路径，拼接服务器地址
  const base = getServerOriginUrl()
  return raw.startsWith('/') ? `${base}${raw}` : `${base}/${raw}`
}

const getProjectStatusClass = (type: number) => {
  const classMap: Record<number, string> = {
    1: 'status-done', // 已完成 - 绿色
    2: 'status-pending', // 未处理 - 橙色
    3: 'status-replaced', // 已更换零件 - 蓝色
    4: 'status-none', // 没有该项 - 灰色
  }
  return classMap[type] || 'status-pending'
}
const getProjectStatusText = (type: number) => {
  const statusMap: Record<number, string> = {
    1: '已完成',
    2: '未处理',
    3: '已更换零件',
    4: '没有该项',
  }
  return statusMap[type] || '待检查'
}

// ====================== 签名方法 ======================
const openSignaturePopup = () => {
  popupVisible.value = true
  isSignatureFocused.value = true
}

const cancelSignature = () => {
  popupVisible.value = false
  isSignatureFocused.value = false
  signatureRef.value?.clear()
}

const undoSignature = () => signatureRef.value?.undo()

const confirmSignature = () => {
  if (!signatureRef.value) {
    uni.showToast({ title: '签名组件未加载', icon: 'none' })
    return
  }
  if (signatureRef.value.isEmpty()) {
    uni.showToast({ title: '请先签字', icon: 'none' })
    return
  }
  signatureRef.value.canvasToTempFilePath({
    success: (res) => {
      if (res.isEmpty || !res.tempFilePath) {
        uni.showToast({ title: res.isEmpty ? '请先签字' : '签名图片生成失败', icon: 'none' })
        return
      }
      signatureImg.value = res.tempFilePath
      signatureValue.value = res.tempFilePath
      popupVisible.value = false
      isSignatureFocused.value = false
      uni.showToast({ title: '签名保存成功', icon: 'success' })
    },
    fail: () => uni.showToast({ title: '保存签名失败', icon: 'none' }),
  })
}

// ====================== 上传方法 ======================
const uploadSignature = async (): Promise<string> => {
  if (signatureServerUrl.value) return signatureServerUrl.value

  const tempPath = signatureValue.value || signatureImg.value
  if (!tempPath) throw new Error('请先完成签名')

  const uploadedUrl = await uploadImage(tempPath)

  signatureServerUrl.value = uploadedUrl
  return uploadedUrl
}

// ✅ 直接返回服务端原始数据（相对路径），不做拼接
function uploadImage(filePath: string): Promise<string> {
  const userStore = useUserStore()
  const { token } = userStore.userInfo
  const baseUrl = getEnvBaseUrl()

  return new Promise((resolve, reject) => {
    uni.uploadFile({
      url: baseUrl + maintenanceImgUploadApi,
      filePath,
      name: 'image',
      header: { token },
      success(res) {
        const ok = res.statusCode === 200 || res.statusCode === 256
        if (!ok || !res.data) {
          reject(new Error(`上传失败，状态码：${res.statusCode}`))
          return
        }
        try {
          const data = JSON.parse(res.data)
          const imgUrl = data.data?.imgUrl || data.data?.url || data.data
          console.log('📤 上传返回原始数据:', imgUrl)
          if (imgUrl) {
            // ✅ 直接返回服务端原始数据（相对路径），不做拼接
            resolve(imgUrl)
          } else {
            reject(new Error('上传图片解析失败'))
          }
        } catch {
          reject(new Error('上传图片解析失败'))
        }
      },
      fail: reject,
    })
  })
}

// ✅ 根据用户角色获取签名类型
const getSignatureType = (): 1 | 2 | 3 => {
  const userStore = useUserStore()
  const roleType = userStore.userInfo.roleType || []

  console.log('👤 用户角色类型:', roleType)

  // 1：安全员，2：维保员，3：物业
  if (roleType.includes(1)) {
    return 1 // 安全员
  } else if (roleType.includes(2)) {
    return 2 // 维保员
  } else {
    return 3 // 物业（默认）
  }
}

// ====================== 提交方法 ======================
const handleSubmit = async () => {
  if (!signatureValue.value && !signatureImg.value) {
    uni.showToast({ title: '请先完成签名', icon: 'none' })
    return
  }

  submitting.value = true
  try {
    const imageUrl = await uploadSignature()
    const type = getSignatureType()
    const res = await postMaintenanceSignature({
      id: detailInfo.value.id,
      type: type,
      image: imageUrl,
      remark: remark.value,
    })

    if (res) {
      uni.showToast({ title: '提交成功', icon: 'success' })
      refreshPreviousPage()
      setTimeout(() => uni.navigateBack(), 1500)
    } else {
      uni.showToast({ title: res?.msg || '提交失败，请重试', icon: 'none' })
    }
  } catch (error: any) {
    console.error('提交失败:', error)
    uni.showToast({ title: error?.message || '提交失败，请重试', icon: 'none' })
  } finally {
    submitting.value = false
  }
}

const refreshPreviousPage = () => {
  try {
    const pages = getCurrentPages()
    if (pages.length >= 2) {
      const prevPage = pages[pages.length - 2]
      const prevVm = prevPage.$vm as any

      if (prevVm) {
        if (typeof prevVm.refreshList === 'function') {
          console.log('🔄 调用维保计划页 refreshList 方法')
          prevVm.refreshList()
          return
        }
        if (prevVm.needRefresh !== undefined) {
          console.log('🔄 设置维保计划页 needRefresh = true')
          prevVm.needRefresh = true
        }
      }
    }
  } catch (error) {
    console.error('刷新上一页失败:', error)
  }
}

// ====================== 数据加载 ======================
const getDetail = async (id: number) => {
  loading.value = true
  try {
    const res = await postMainDetail({ id })
    if (res) {
      const { ele, basis } = res

      // ✅ 获取原始数据（相对路径）
      const rawUrl = basis.signature_img_three || basis.signatureImgThree || ''
      console.log('📦 原始数据:', rawUrl)
      console.log('🖼️ 显示URL:', resolveSignatureImageUrl(rawUrl))

      detailInfo.value = {
        ...detailInfo.value,
        id: basis.id || 0,
        eleName: ele.name || '',
        eleNumber: String(ele.elevatorNumber || ''),
        address: ele.address || '',
        villageName: ele.villageName || '',
        varietyType: ele.varietyType || '',
        registerCode: ele.registerCode || '',
        factoryCode: ele.factoryCode || '',
        maintType: basis.maintType || '',
        maintTime: basis.maintTime || '',
        isMaintain: basis.isMaintain || 1,
        isMaintainTan: basis.isMaintainTan || 0,
        userName: basis.userName || '',
        maintSn: basis.maintSn || '',
        // ✅ 存储原始数据（相对路径）
        signatureImgThree: rawUrl,
        signature_img_three: rawUrl,
      }
    }
  } catch (error) {
    uni.showToast({ title: '加载失败', icon: 'none' })
  } finally {
    loading.value = false
  }
}

const getProjectList = async (maintId: number) => {
  try {
    const res = await postMaintenanceProject({ maint_id: maintId })
    if (res) projectList.value = res?.list || []
  } catch (error) {
    console.error('获取维保明细失败:', error)
  }
}

// ====================== 其他方法 ======================
const toggleExpand = () => {
  isExpanded.value = !isExpanded.value
}
const handleBack = () => uni.navigateBack()
const onImageError = (e: any) => {
  console.error('签名图片加载失败:', e)
  uni.showToast({ title: '图片加载失败', icon: 'none' })
}

// ====================== 生命周期 ======================
onMounted(() => {
  uni.getSystemInfo({
    success: (res) => {
      canvasWidth.value = res.windowWidth
      canvasHeight.value = res.windowHeight * 0.8
    },
  })
})

onLoad(async (options) => {
  const id = Number(options?.id)
  if (!id) {
    uni.showToast({ title: '参数错误', icon: 'none' })
    setTimeout(() => uni.navigateBack(), 1500)
    return
  }
  await getDetail(id)
  await getProjectList(id)
})
</script>

<style lang="scss" scoped>
$rpx-8: px2rpx(8);
$rpx-10: px2rpx(10);
$rpx-12: px2rpx(12);
$rpx-14: px2rpx(14);
$rpx-16: px2rpx(16);
$rpx-20: px2rpx(20);
$rpx-24: px2rpx(24);
$rpx-28: px2rpx(28);
$rpx-32: px2rpx(32);
$rpx-40: px2rpx(40);
$rpx-60: px2rpx(60);
$rpx-80: px2rpx(80);

.header {
  padding: $rpx-16 $rpx-24 $rpx-12;
  color: $color-white;

  .header-nav {
    @extend %flex-center;
    gap: $rpx-12;
    justify-content: flex-start;

    .title {
      @extend %font-size-lg;
      font-weight: 700;
      letter-spacing: 1px;
    }
  }
}

.scroll-box {
  flex: 1;
  padding: $rpx-16;
  overflow: scroll;
  background: #f5f6fa;
  border-radius: $rpx-20 $rpx-20 0 0;
}

.elevator-header {
  padding: $rpx-24 $rpx-20;
  margin-bottom: $rpx-16;
  background: linear-gradient(135deg, #4a90e2, #357abd);
  border-radius: $rpx-16;

  .elevator-header-top {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: $rpx-12;

    .elevator-name {
      font-size: 36rpx;
      font-weight: 700;
      color: #fff;
      flex: 1;
    }

    .elevator-status {
      padding: 4rpx 20rpx;
      font-size: 22rpx;
      color: #fff;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 20rpx;
      flex-shrink: 0;

      &.status-wait {
        background: rgba(255, 149, 0, 0.8);
      }
      &.status-done {
        background: rgba(52, 199, 89, 0.8);
      }
      &.status-current {
        background: rgba(0, 122, 255, 0.8);
      }
      &.status-timeout {
        background: rgba(255, 59, 48, 0.8);
      }
    }
  }

  .elevator-header-info {
    display: flex;
    gap: $rpx-24;
    .info-item {
      font-size: 24rpx;
      color: rgba(255, 255, 255, 0.85);
    }
  }
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: $rpx-12;
  margin-bottom: $rpx-16;

  .grid-item {
    padding: $rpx-16 $rpx-20;
    background: $color-white;
    border-radius: $rpx-12;
    box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);

    .grid-label {
      display: block;
      font-size: 22rpx;
      color: #999;
      margin-bottom: 4rpx;
    }

    .grid-value {
      display: block;
      font-size: 26rpx;
      font-weight: 500;
      color: #333;
      word-break: break-all;
    }
  }
}

.project-section {
  padding: $rpx-20;
  background: $color-white;
  border-radius: $rpx-16;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);
  margin-bottom: $rpx-16;
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: $rpx-16;
  padding-bottom: $rpx-12;
  border-bottom: 1rpx solid #f0f0f0;

  .section-header-left {
    display: flex;
    align-items: center;
    gap: $rpx-10;

    .section-icon {
      font-size: 28rpx;
    }
    .section-title {
      font-size: 28rpx;
      font-weight: 600;
      color: #1a1a1a;
    }
  }

  .section-count {
    font-size: 24rpx;
    color: #999;
  }
}

.project-list-wrapper {
  max-height: 500rpx;
  overflow: auto;
  transition: max-height 0.4s ease;
  scrollbar-width: none;
  -ms-overflow-style: none;

  &::-webkit-scrollbar {
    display: none;
  }

  &.expanded {
    max-height: 3000rpx;
    overflow: auto;
  }
}

.project-item {
  display: flex;
  align-items: flex-start;
  padding: $rpx-16 0;
  border-bottom: 1rpx solid #f5f6fa;

  &:last-child {
    border-bottom: none;
  }

  .project-index {
    flex-shrink: 0;
    width: 44rpx;
    height: 44rpx;
    font-size: 22rpx;
    font-weight: 600;
    line-height: 44rpx;
    color: #fff;
    text-align: center;
    background: #4a90e2;
    border-radius: 50%;
  }

  .project-content {
    flex: 1;
    padding: 0 $rpx-16;

    .project-name {
      font-size: 26rpx;
      font-weight: 500;
      color: #1a1a1a;
      line-height: 1.4;
    }

    .project-standard {
      margin-top: 4rpx;
      font-size: 22rpx;
      color: #999;
      line-height: 1.4;
    }
  }

  .project-status {
    flex-shrink: 0;
    padding: 2rpx 14rpx;
    font-size: 20rpx;
    border-radius: 20rpx;

    &.status-pending {
      color: #ff9500;
      background: #fff3e0;
    }

    &.status-done {
      color: #34c759;
      background: #e8f5e9;
    }

    &.status-replaced {
      color: #007aff;
      background: #e3f2fd;
    }

    &.status-none {
      color: #8e8e93;
      background: #f2f2f7;
    }
  }
}

.toggle-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10rpx;
  padding: $rpx-16 0 $rpx-4;
  margin-top: $rpx-8;
  border-top: 1rpx solid #f0f0f0;
  cursor: pointer;
  transition: all 0.3s;

  &:active {
    opacity: 0.6;
  }

  .toggle-text {
    font-size: 26rpx;
    color: #4a90e2;
    font-weight: 500;
  }

  .toggle-icon {
    font-size: 22rpx;
    color: #4a90e2;
    transition: transform 0.3s ease;
  }
}

.sign-section {
  padding: $rpx-20;
  margin-bottom: $rpx-16;
  background: $color-white;
  border-radius: $rpx-16;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.04);
}

.sign-required {
  font-size: 24rpx;
  color: #ff3b30;
}

.signature-box {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 360rpx;
  overflow: hidden;
  background: #f8f9fa;
  border-radius: $rpx-12;
  border: 2px solid #e8ecf1;
  transition: border-color 0.3s ease;

  .signature-img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }

  .signature-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #999;

    .signature-icon {
      font-size: 80rpx;
      margin-bottom: $rpx-16;
    }

    .signature-text {
      font-size: 28rpx;
    }
  }
}

.btn-submit {
  width: 100%;
  padding: $rpx-16 $rpx-40;
  margin: $rpx-24 auto 0;
  font-size: 26rpx;
  font-weight: 600;
  color: #fff;
  background: linear-gradient(135deg, #4a90e2, #357abd);
  border: none;
  border-radius: $rpx-12;
  box-shadow: 0 4rpx 16rpx rgba(74, 144, 226, 0.3);
  transition: all 0.2s;
  display: block;

  &:active {
    opacity: 0.8;
    transform: scale(0.98);
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

.popup-mask {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 9999;
  width: 100%;
  height: 100vh;
  background-color: rgba(0, 0, 0, 0.5);
}

.popup-content {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 100%;
  max-height: 100vh;
  padding: 20rpx;
  background: #fff;
  border-top-left-radius: 20rpx;
  border-top-right-radius: 20rpx;
}

.popup-title {
  margin-bottom: 20rpx;
  font-size: 36rpx;
  font-weight: bold;
  text-align: center;
}

.popup-actions {
  display: flex;
  gap: $rpx-16;
  justify-content: center;
  margin-top: 20rpx;
}

.popup-btn {
  flex: 1;
  max-width: 200rpx;
  padding: $rpx-20;
  font-size: 28rpx;
  font-weight: 500;
  border: none;
  border-radius: $rpx-10;
  transition: all 0.2s;

  &:active {
    transform: scale(0.95);
  }

  &-cancel {
    color: #666;
    background: #f0f0f0;
  }

  &-undo {
    color: #fff;
    background: #ff9f43;
  }

  &-confirm {
    color: #fff;
    background: linear-gradient(135deg, #4a90e2, #357abd);
  }
}
</style>
