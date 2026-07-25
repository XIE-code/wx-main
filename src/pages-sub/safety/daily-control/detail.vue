<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '日管控填报',
  },
}
</route>

<template>
  <wrapper paddingType="top" :backgroundColor="COLOR_SECONDARY">
    <view class="header">
      <view class="header-nav">
        <wd-icon name="arrow-left" @click="handleBack" :size="px2rpx(24)" color="white" />
        <view class="title">
          {{ canDirectorSign ? '负责人签名确认' : isFormReadonly ? '日管控详情' : '日管控填报' }}
        </view>
      </view>
      <view class="header-sub">{{ elevatorName }}</view>
      <view class="header-sub">检查日期：{{ checkDate }}</view>
    </view>

    <view class="scroll-box">
      <wd-loading v-if="loading" />

      <template v-else>
        <view v-if="checklistInfo" class="info-card">
          <view class="info-row">
            清单版本：{{ checklistInfo.versionName }}（{{ checklistInfo.versionNo }}）
          </view>
          <view class="info-row">生效日期：{{ checklistInfo.effectiveDate }}</view>
          <view v-if="canDirectorSign" class="readonly-tag pending">待负责人签名确认</view>
          <view v-else-if="isFormReadonly" class="readonly-tag">已提交，仅可查看</view>
        </view>

        <wd-status-tip v-if="formItems.length === 0" type="content" tip="暂无检查项" />

        <view v-for="group in groupedItems" :key="group.area" class="section">
          <text class="section-title">{{ group.area || '其他' }}</text>
          <view class="check-item" v-for="item in group.items" :key="item.itemId">
            <view class="check-seq">{{ item.seq }}.</view>
            <view class="check-body">
              <view class="check-name">{{ item.itemName }}</view>
              <view class="check-standard">标准：{{ item.standard }}</view>
              <view v-if="item.resultType === 1 && isFormReadonly" class="check-result">
                结果：{{ item.result || '-' }}
              </view>
              <view v-else-if="item.resultType === 1" class="result-options">
                <view
                  v-for="opt in RESULT_OPTIONS"
                  :key="opt"
                  :class="[
                    'result-btn',
                    opt === '√' ? 'pass' : 'fail',
                    item.result === opt ? 'active' : '',
                  ]"
                  @click="setResult(item, opt)"
                >
                  {{ opt }}
                </view>
              </view>
              <view v-if="item.result === '×'" class="item-remark">
                <text class="item-remark-label">不合格备注</text>
                <wd-textarea
                  v-if="!isFormReadonly"
                  v-model="item.itemRemark"
                  placeholder="请填写不合格原因..."
                />
                <view v-else class="item-remark-text">{{ item.itemRemark || '无' }}</view>
              </view>
              <view v-else-if="isFormReadonly && item.resultType !== 1" class="check-result">
                结果：{{ item.result || '-' }}
              </view>
            </view>
          </view>
        </view>

        <view class="section">
          <text class="section-title">当日综合评价</text>
          <template v-if="isFormReadonly">
            <view class="overall-readonly">
              {{ selectedOverallLabel || '无' }}
            </view>
          </template>
          <template v-else>
            <view
              v-for="opt in DAILY_OVERALL_OPTIONS"
              :key="opt.value"
              :class="['overall-option', overallResult === opt.value ? 'active' : '']"
              @click="setOverallResult(opt.value)"
            >
              <view :class="['overall-radio', overallResult === opt.value ? 'checked' : '']" />
              <text class="overall-label">{{ opt.label }}</text>
            </view>
          </template>
        </view>

        <!-- 拍照确认区域 -->
        <view class="section" v-if="canInspectorEdit || canDirectorSign || hasPhoto">
          <text class="section-title">现场拍照确认</text>

          <!-- 隐藏的 Canvas 用于水印 -->
          <canvas
            id="watermarkCanvas"
            type="2d"
            :style="{
              width: '400px',
              height: '300px',
              position: 'fixed',
              left: '-9999px',
              top: '-9999px',
            }"
          ></canvas>

          <!-- 拍照按钮和预览 -->
          <view class="photo-section">
            <!-- 未拍照时显示拍照按钮（仅安全员可编辑时显示） -->
            <view v-if="!hasPhoto && canInspectorEdit" class="photo-upload-wrapper">
              <wd-upload
                custom-class="photo-upload"
                :limit="1"
                accept="media"
                :auto-upload="false"
                :source-type="['camera']"
                :size-type="['compressed']"
                :before-upload="beforePhotoUpload"
              >
                <view class="photo-placeholder">
                  <text class="photo-icon">📷</text>
                  <text class="photo-text">点击拍照</text>
                  <text class="photo-tip">拍摄现场照片</text>
                </view>
              </wd-upload>
            </view>

            <!-- 已拍照显示预览 -->
            <view v-else-if="hasPhoto" class="photo-preview-wrapper">
              <view class="photo-preview">
                <image :src="photoImg" class="photo-image" mode="aspectFit" />
                <view class="photo-watermark-info">
                  <text class="watermark-time">{{ photoTime }}</text>
                  <text class="watermark-address">{{ photoAddress }}</text>
                </view>
                <!-- 仅安全员可编辑时显示删除按钮 -->
                <button v-if="canInspectorEdit" class="photo-delete-btn" @click="handleDeletePhoto">
                  ✕
                </button>
                <!-- 已提交或负责人查看时显示只读标签 -->
                <view v-else class="photo-readonly-tag">已提交</view>
              </view>
              <!-- 仅安全员可编辑时显示重新拍照按钮 -->
              <view v-if="canInspectorEdit" class="photo-actions">
                <button class="photo-retake-btn" @click="handleRetakePhoto">重新拍照</button>
              </view>
            </view>
          </view>
        </view>

        <view class="section">
          <text class="section-title">签字确认</text>

          <!-- 安全员签名：填报时可签；已提交后只读回显 -->
          <view class="sign-block">
            <text class="sign-label">安全员签名</text>
            <view
              v-if="canInspectorEdit"
              class="signature-box"
              @click.stop="openSignaturePopup('inspector')"
              :style="{
                border:
                  isSignatureFocused && signMode === 'inspector'
                    ? '2px solid #4a90e2'
                    : '2px solid #cccccc',
              }"
            >
              <template v-if="signatureImg">
                <image :src="signatureImg" class="signature-img" mode="aspectFit" />
              </template>
              <template v-else>点击此处签名</template>
            </view>
            <view v-else-if="signatureImg" class="signature-box readonly">
              <image :src="signatureImg" class="signature-img" mode="aspectFit" />
            </view>
            <view v-else class="signature-empty">无签名</view>
          </view>

          <!-- 负责人签名：role_type=1/2 且 status=1 时可签；已有则回显 -->
          <view v-if="showDirectorSignSection" class="sign-block">
            <text class="sign-label">负责人签名</text>
            <view
              v-if="canDirectorSign"
              class="signature-box"
              @click.stop="openSignaturePopup('director')"
              :style="{
                border:
                  isSignatureFocused && signMode === 'director'
                    ? '2px solid #4a90e2'
                    : '2px solid #cccccc',
              }"
            >
              <template v-if="directorSignImg">
                <image :src="directorSignImg" class="signature-img" mode="aspectFit" />
              </template>
              <template v-else>点击此处签名</template>
            </view>
            <view v-else-if="directorSignImg" class="signature-box readonly">
              <image :src="directorSignImg" class="signature-img" mode="aspectFit" />
            </view>
            <view v-else class="signature-empty">待负责人签名</view>
          </view>

          <view v-if="popupVisible" class="popup-mask" @click.stop="cancelSignature">
            <view class="popup-content" @click.stop>
              <text class="popup-title">
                {{ signMode === 'director' ? '负责人签名' : '安全员签名' }}
              </text>
              <JpSignature
                ref="signatureRef"
                canvasId="dailySignCanvas"
                :width="canvasWidth"
                :height="canvasHeight"
                :lineColor="'#000'"
                :lineWidth="4"
              />
              <view class="popup-actions">
                <button @click="cancelSignature" style="width: 200rpx; height: 80rpx">取消</button>
                <button type="warn" @click="undo" style="width: 200rpx; height: 80rpx">撤消</button>
                <button
                  type="primary"
                  @click="confirmSignature"
                  style="width: 200rpx; height: 80rpx"
                >
                  确认
                </button>
              </view>
            </view>
          </view>
        </view>

        <view v-if="showSubmit" class="action-row">
          <button class="btn-submit" :disabled="submitting" @click="handleSubmit">
            {{ submitting ? '提交中...' : canDirectorSign ? '确认签名并提交' : '提交' }}
          </button>
        </view>
      </template>
    </view>
  </wrapper>
</template>

<script lang="ts" setup>
import wrapper from '@/layouts/wrapper.vue'
import JpSignature from '@/pages-sub/sign-in/components/jp-signature/jp-signature.vue'
import { px2rpx, processPhotoWithWatermark } from '@/utils/tools'
import { COLOR_SECONDARY } from '@/common/constant'
import {
  postActiveChecklist,
  postGetDailyDetail,
  postSubmitDaily,
} from '@/service/safety/daily-control'
import {
  ChecklistItemResult,
  DailyOverallResult,
  IDailyCheckItemForm,
  IChecklistInfo,
  IChecklistItem,
  IDailyDetailRecordItem,
  fromChecklistItemResultValue,
  toChecklistItemResultValue,
  DAILY_OVERALL_OPTIONS,
} from '@/service/safety/type'
import { useUserStore } from '@/store'
import { maintenanceImgUploadApi } from '@/common/api'
import { getEnvBaseUrl, getServerOriginUrl } from '@/utils/'
import { onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { UploadBeforeUploadOption } from 'wot-design-uni/components/wd-upload/types'

const RESULT_OPTIONS: ChecklistItemResult[] = ['√', '×']

type SignMode = 'inspector' | 'director'

const userStore = useUserStore()
const loading = ref(false)
const submitting = ref(false)
const popupVisible = ref(false)
const isSignatureFocused = ref(false)
const signMode = ref<SignMode>('inspector')
const signatureRef = ref<InstanceType<typeof JpSignature> | null>(null)
const signatureValue = ref('')
/** 服务端已保存的安全员签名相对路径 */
const signatureServerUrl = ref('')
/** 负责人签名临时路径 / 回显 */
const directorSignValue = ref('')
const directorSignImg = ref('')
/** 服务端已保存的负责人签名相对路径 */
const directorSignServerUrl = ref('')
const canvasWidth = ref(0)
const canvasHeight = ref(0)

// 拍照相关
const hasPhoto = ref(false)
const photoImg = ref('')
const photoTime = ref('')
const photoAddress = ref('')
const photoServerUrl = ref('')

const elevatorId = ref(0)
const elevatorName = ref('')
const checkDate = ref('')
const dailyCheckId = ref(0)
const recordCheckStatus = ref(-1)

const checklistInfo = ref<IChecklistInfo | null>(null)
const formItems = ref<IDailyCheckItemForm[]>([])
const overallResult = ref<DailyOverallResult | 0>(0)
const signatureImg = ref('')

/** role_type：1 主要负责人 / 2 安全总监 / 3 安全员 */
const roleTypes = computed(() => {
  const rt = userStore.userInfo.roleType
  if (Array.isArray(rt)) return rt.map(Number).filter((n) => !Number.isNaN(n))
  if (typeof rt === 'number' && !Number.isNaN(rt)) return [rt]
  return [] as number[]
})
const isDirectorRole = computed(() => roleTypes.value.some((r) => r === 1 || r === 2))

/** 检查项/综合评价只读：已提交，或负责人角色（不可代填） */
const isFormReadonly = computed(() => recordCheckStatus.value === 1 || isDirectorRole.value)
/** 安全员可编辑填报 */
const canInspectorEdit = computed(() => !isFormReadonly.value)
/** status=1 且负责人才可签名；已签则只读 */
const canDirectorSign = computed(
  () => isDirectorRole.value && recordCheckStatus.value === 1 && !directorSignServerUrl.value,
)
/** 展示负责人签名区域：已提交记录，或已有负责人签名，或负责人角色 */
const showDirectorSignSection = computed(
  () =>
    recordCheckStatus.value === 1 ||
    isDirectorRole.value ||
    !!directorSignImg.value ||
    !!directorSignServerUrl.value,
)
const showSubmit = computed(() => canInspectorEdit.value || canDirectorSign.value)

const selectedOverallLabel = computed(() => {
  if (!overallResult.value) return ''
  return DAILY_OVERALL_OPTIONS.find((o) => o.value === overallResult.value)?.label || ''
})

const groupedItems = computed(() => {
  const map = new Map<string, IDailyCheckItemForm[]>()
  for (const item of formItems.value) {
    const area = item.area || '其他'
    if (!map.has(area)) map.set(area, [])
    map.get(area)!.push(item)
  }
  return Array.from(map.entries()).map(([area, items]) => ({ area, items }))
})

const setResult = (item: IDailyCheckItemForm, result: ChecklistItemResult) => {
  if (isFormReadonly.value) return
  if (item.result === result) {
    item.result = ''
    item.itemRemark = ''
  } else {
    item.result = result
    if (result === '√') item.itemRemark = ''
  }
}

const setOverallResult = (value: DailyOverallResult) => {
  if (isFormReadonly.value) return
  overallResult.value = overallResult.value === value ? 0 : value
}

/** 将接口返回的相对路径拼接为可访问的完整图片地址（仅域名，不含 /api） */
function resolveSignatureImageUrl(raw?: string) {
  const s = raw?.trim()
  if (!s) return ''
  if (/^https?:\/\//i.test(s)) return s
  const base = getServerOriginUrl()
  return s.startsWith('/') ? `${base}${s}` : `${base}/${s}`
}

function parseUploadImgUrl(raw: string): string {
  if (!raw) return ''
  try {
    const data = JSON.parse(raw)
    if (data.code === '1') {
      if (typeof data.data === 'string') {
        return data.data.match(/"imgUrl":"(.*?)"/)?.[1] || data.data
      }
      return data.data?.imgUrl || data.data?.url || ''
    }
    return data.imgUrl || data.data?.imgUrl || ''
  } catch {
    return raw.match(/"imgUrl":"(.*?)"/)?.[1] || ''
  }
}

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
        const raw = typeof res.data === 'string' ? res.data : JSON.stringify(res.data)
        const imgUrl = parseUploadImgUrl(raw)
        if (imgUrl) resolve(imgUrl)
        else reject(new Error('上传图片解析失败'))
      },
      fail: reject,
    })
  })
}

/** 上传签名并返回服务端图片相对路径 */
const resolveSignatureUrl = async (): Promise<string> => {
  if (signatureServerUrl.value) return signatureServerUrl.value
  const tempPath = signatureValue.value || signatureImg.value
  if (!tempPath) throw new Error('请先完成安全员签字')
  return uploadImage(tempPath)
}

const resolveDirectorSignatureUrl = async (): Promise<string> => {
  if (directorSignServerUrl.value) return directorSignServerUrl.value
  const tempPath = directorSignValue.value || directorSignImg.value
  if (!tempPath) throw new Error('请先完成负责人签字')
  return uploadImage(tempPath)
}

// 拍照相关方法
const beforePhotoUpload = async (event: UploadBeforeUploadOption) => {
  try {
    const file = event.files[0]
    if (!file || !file.path) {
      uni.showToast({ title: '获取图片失败', icon: 'none' })
      return false
    }

    uni.showLoading({ title: '处理图片中...', mask: true })

    // 获取地址信息
    let address = '日管控检查现场'
    try {
      // 如果有位置信息可以在这里获取
      // 如果有 currentPosition 可以获取地址
    } catch (e) {
      console.log('获取地址失败')
    }

    // 使用封装的水印工具添加水印
    const watermarkedPath = await processPhotoWithWatermark(file.path, address, [
      '日管控检查',
      `电梯：${elevatorName.value}`,
    ])

    // 保存照片信息
    photoImg.value = watermarkedPath
    const now = new Date()
    photoTime.value =
      now.getFullYear() +
      '-' +
      String(now.getMonth() + 1).padStart(2, '0') +
      '-' +
      String(now.getDate()).padStart(2, '0') +
      ' ' +
      String(now.getHours()).padStart(2, '0') +
      ':' +
      String(now.getMinutes()).padStart(2, '0')
    photoAddress.value = address
    hasPhoto.value = true

    uni.hideLoading()
    uni.showToast({ title: '拍照成功', icon: 'success' })

    return false // 阻止自动上传
  } catch (error) {
    console.error('拍照处理失败:', error)
    uni.hideLoading()
    uni.showToast({ title: '拍照处理失败', icon: 'none' })
    return false
  }
}

const handleDeletePhoto = () => {
  hasPhoto.value = false
  photoImg.value = ''
  photoServerUrl.value = ''
}

const handleRetakePhoto = () => {
  hasPhoto.value = false
  photoImg.value = ''
  photoServerUrl.value = ''
}

const loadChecklist = async () => {
  loading.value = true
  try {
    const res = await postActiveChecklist()
    checklistInfo.value = res.checklist
    formItems.value = mapChecklistItems(res.items || [])
  } catch {
    uni.showToast({ title: '加载清单失败', icon: 'none' })
    formItems.value = []
  } finally {
    loading.value = false
  }
}

function mapChecklistItems(items: IChecklistItem[]) {
  return items
    .filter((item) => item.isEnabled === 1)
    .sort((a, b) => a.seq - b.seq)
    .map((item) => ({
      itemId: item.id,
      seq: item.seq,
      area: item.area,
      itemName: item.itemName,
      standard: item.standard,
      resultType: item.resultType,
      result: '' as const,
      itemRemark: '',
    }))
}

function mapChecklistItemsWithResults(
  checklistItems: IChecklistItem[],
  resultMap: Map<number, IDailyDetailRecordItem>,
) {
  return checklistItems
    .filter((item) => item.isEnabled === 1)
    .sort((a, b) => a.seq - b.seq)
    .map((item) => {
      const saved = resultMap.get(item.id)
      return {
        itemId: item.id,
        seq: item.seq,
        area: item.area,
        itemName: item.itemName,
        standard: item.standard,
        resultType: item.resultType,
        result: fromChecklistItemResultValue(saved?.result),
        itemRemark: saved?.problemDesc || '',
      }
    })
}

const loadDailyDetail = async () => {
  loading.value = true
  try {
    const [detailRes, checklistRes] = await Promise.all([
      postGetDailyDetail({ id: dailyCheckId.value }),
      postActiveChecklist(),
    ])
    checklistInfo.value = checklistRes.checklist

    const resultMap = new Map((detailRes.items || []).map((item) => [item.itemId, item]))
    formItems.value = mapChecklistItemsWithResults(checklistRes.items || [], resultMap)

    const { record } = detailRes
    if (record.checkDate) checkDate.value = record.checkDate
    if (record.elevatorId) elevatorId.value = record.elevatorId
    if (record.overallResult) overallResult.value = record.overallResult as DailyOverallResult
    if (record.inspectorSignUrl) {
      signatureServerUrl.value = record.inspectorSignUrl
      signatureImg.value = resolveSignatureImageUrl(record.inspectorSignUrl)
    }
    if (record.directorSignUrl) {
      directorSignServerUrl.value = record.directorSignUrl
      directorSignImg.value = resolveSignatureImageUrl(record.directorSignUrl)
    }
    // ========== 新增：加载已保存的打卡照片 ==========
    if (record.checkinPhotoUrl) {
      const fullUrl = resolveSignatureImageUrl(record.checkinPhotoUrl)
      photoImg.value = fullUrl
      photoTime.value = record.checkDate || ''
      photoAddress.value = '日管控检查现场'
      hasPhoto.value = true
      photoServerUrl.value = record.checkinPhotoUrl
    }
    // ========== 新增结束 ==========
    if (record.status === 1) recordCheckStatus.value = 1
  } catch {
    uni.showToast({ title: '加载详情失败', icon: 'none' })
    formItems.value = []
  } finally {
    loading.value = false
  }
}
const handleBack = () => uni.navigateBack()

onMounted(() => {
  uni.getSystemInfo({
    success(res) {
      canvasWidth.value = res.windowWidth
      canvasHeight.value = res.windowHeight * 0.8
    },
  })
})

const openSignaturePopup = (mode: SignMode) => {
  if (mode === 'inspector' && !canInspectorEdit.value) return
  if (mode === 'director' && !canDirectorSign.value) return
  signMode.value = mode
  isSignatureFocused.value = true
  popupVisible.value = true
}

const cancelSignature = () => {
  popupVisible.value = false
  isSignatureFocused.value = false
  signatureRef.value?.clear()
}

const undo = () => {
  signatureRef.value?.undo()
}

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
      console.log('签名临时路径:', res.tempFilePath)
      if (res.isEmpty) {
        uni.showToast({ title: '请先签字', icon: 'none' })
        return
      }
      if (res.tempFilePath) {
        if (signMode.value === 'director') {
          directorSignServerUrl.value = ''
          directorSignImg.value = res.tempFilePath
          directorSignValue.value = res.tempFilePath
        } else {
          signatureServerUrl.value = ''
          signatureImg.value = res.tempFilePath
          signatureValue.value = res.tempFilePath
        }
        popupVisible.value = false
        isSignatureFocused.value = false
        uni.showToast({ title: '签名保存成功', icon: 'success' })
      } else {
        uni.showToast({ title: '签名图片生成失败', icon: 'none' })
      }
    },
    fail: () => uni.showToast({ title: '保存签名失败', icon: 'none' }),
  })
}

const validateFailRemarks = () => {
  const failWithoutRemark = formItems.value.filter(
    (item) => item.result === '×' && !item.itemRemark.trim(),
  )
  if (failWithoutRemark.length > 0) {
    uni.showToast({ title: '不合格项请填写备注', icon: 'none' })
    return false
  }
  return true
}

const buildFilledItems = () =>
  formItems.value
    .filter((item) => item.result)
    .map((item) => ({
      item_id: item.itemId,
      result: toChecklistItemResultValue(item.result as ChecklistItemResult),
      remark: item.result === '×' ? item.itemRemark.trim() : undefined,
    }))

const validateForm = () => {
  // 检查是否拍照
  if (canInspectorEdit.value && !hasPhoto.value) {
    uni.showToast({ title: '请先拍照确认现场情况', icon: 'none' })
    return false
  }

  if (canDirectorSign.value) {
    if (!directorSignValue.value && !directorSignImg.value) {
      uni.showToast({ title: '请先完成负责人签字', icon: 'none' })
      return false
    }
    return true
  }

  if (!validateFailRemarks()) return false
  const unfinished = formItems.value.filter((item) => item.resultType === 1 && !item.result)
  if (unfinished.length > 0) {
    uni.showToast({ title: '请完成全部检查项', icon: 'none' })
    return false
  }
  if (!overallResult.value) {
    uni.showToast({ title: '请选择当日综合评价', icon: 'none' })
    return false
  }
  if (!signatureValue.value && !signatureImg.value) {
    uni.showToast({ title: '请先完成安全员签字', icon: 'none' })
    return false
  }
  return true
}

const submitRecord = async (forceStop?: 1) => {
  submitting.value = true
  try {
    // 上传照片
    let photoUrl = ''
    if (photoImg.value) {
      try {
        const uploadResult = await uploadImage(photoImg.value)
        const parsedUrl = parseUploadImgUrl(uploadResult)
        photoUrl = parsedUrl || uploadResult
        photoServerUrl.value = photoUrl
      } catch (error) {
        console.error('上传照片失败:', error)
        uni.showToast({ title: '上传照片失败', icon: 'none' })
        submitting.value = false
        return
      }
    }

    const inspectorSignUrl = await resolveSignatureUrl()
    const res = await postSubmitDaily({
      id: dailyCheckId.value || undefined,
      elevatorId: elevatorId.value,
      checkDate: checkDate.value,
      items: buildFilledItems(),
      overallResult: overallResult.value as DailyOverallResult,
      forceStop,
      inspectorSignUrl,
      checkinPhotoUrl: photoUrl,
    })
    console.log('提交响应:', res)

    if (res) {
      uni.showToast({ title: '提交成功', icon: 'success' })
      uni.$emit('refreshDailyList')
      setTimeout(() => uni.navigateBack(), 1500)
    } else {
      uni.showToast({ title: '提交失败，请重试', icon: 'none' })
    }
  } catch (error) {
    console.error('提交失败:', error)
    uni.showToast({ title: '提交失败，请重试', icon: 'none' })
  } finally {
    submitting.value = false
  }
}

const handleSubmit = async () => {
  if (!validateForm()) return

  // 如果是负责人签名模式
  if (canDirectorSign.value) {
    submitting.value = true
    try {
      let photoUrl = photoServerUrl.value || ''
      if (photoImg.value && !photoServerUrl.value) {
        try {
          const uploadResult = await uploadImage(photoImg.value)
          const parsedUrl = parseUploadImgUrl(uploadResult)
          photoUrl = parsedUrl || uploadResult
          photoServerUrl.value = photoUrl
        } catch (error) {
          console.error('上传照片失败:', error)
        }
      }

      const directorSignUrl = await resolveDirectorSignatureUrl()
      const res = await postSubmitDaily({
        id: dailyCheckId.value || undefined,
        elevatorId: elevatorId.value,
        checkDate: checkDate.value,
        items: buildFilledItems(),
        overallResult: overallResult.value as DailyOverallResult,
        inspectorSignUrl: signatureServerUrl.value || undefined,
        directorSignUrl,
        checkinPhotoUrl: photoUrl,
      })
      if (res?.id) dailyCheckId.value = res.id
      directorSignServerUrl.value = directorSignUrl
      uni.showToast({ title: '签名提交成功', icon: 'success' })
      setTimeout(() => uni.navigateBack(), 1500)
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : typeof (err as { msg?: string })?.msg === 'string'
            ? (err as { msg: string }).msg
            : '提交失败'
      uni.showToast({ title: msg, icon: 'none' })
    } finally {
      submitting.value = false
    }
    return
  }

  // 安全员提交：如果存在重大隐患，弹窗确认是否停梯
  if (overallResult.value === 3) {
    uni.showModal({
      title: '重大隐患确认',
      content: '存在重大隐患，是否停梯？',
      confirmText: '停梯',
      cancelText: '不停梯',
      success: (res) => {
        if (res.confirm) {
          submitRecord(1) // 停梯
        } else if (res.cancel) {
          submitRecord() // 不停梯
        }
      },
      fail: () => {
        uni.showToast({ title: '无法打开确认框，请重试', icon: 'none' })
      },
    })
    return
  }

  // 没有重大隐患，直接提交
  await submitRecord()
}

onLoad((options) => {
  elevatorId.value = Number(options?.elevatorId)
  elevatorName.value = decodeURIComponent(options?.elevatorName || '')
  checkDate.value = options?.checkDate || ''
  dailyCheckId.value = Number(options?.dailyCheckId || 0)
  recordCheckStatus.value = Number(options?.checkStatus ?? -1)

  // 已提交：加载详情（安全员查看 / 负责人签名）
  if (dailyCheckId.value > 0 && recordCheckStatus.value === 1) {
    loadDailyDetail()
    return
  }

  // 负责人不可代填日管控
  if (isDirectorRole.value) {
    uni.showToast({ title: '请等待安全员提交后再签名', icon: 'none' })
    setTimeout(() => uni.navigateBack(), 1500)
    return
  }

  if (!elevatorId.value) {
    uni.showToast({ title: '缺少电梯信息', icon: 'none' })
    setTimeout(() => uni.navigateBack(), 1500)
    return
  }
  loadChecklist()
})
</script>

<style lang="scss" scoped>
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

  .header-sub {
    @extend %font-size-sm;
    margin-top: $rpx-4;
    opacity: 0.9;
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

.info-row {
  @extend %font-size-sm;
  margin-bottom: $rpx-4;
  color: $color-gray-90;
}

.readonly-tag {
  @extend %font-size-sm;
  margin-top: $rpx-8;
  color: $color-green;

  &.pending {
    color: $color-secondary;
  }
}

.section-title {
  @extend %font-size-base;
  display: block;
  margin-bottom: $rpx-12;
  font-weight: 600;
  color: $color-primary;
}

.check-item {
  display: flex;
  gap: $rpx-8;
  padding: $rpx-12 0;
  border-bottom: $rpx-1 solid $color-border;

  .check-seq {
    flex-shrink: 0;
    @extend %font-size-sm;
    color: $color-gray-70;
  }

  .check-body {
    flex: 1;
  }

  .check-name {
    font-weight: 600;
  }

  .check-standard {
    @extend %font-size-sm;
    margin: $rpx-4 0 $rpx-8;
    color: $color-gray-70;
  }
}

.result-options {
  @extend %flex-center;
  gap: $rpx-12;
  justify-content: flex-start;

  .result-btn {
    @extend %flex-center;
    width: $rpx-48;
    height: $rpx-48;
    @extend %font-size-lg;
    font-weight: 600;
    color: $color-gray-70;
    background: #f5f5f5;
    border-radius: $rpx-8;

    &.active {
      color: $color-white;

      &.pass {
        background: $color-green;
      }

      &.fail {
        background: $color-bg-red;
      }
    }
  }
}

.item-remark {
  margin-top: $rpx-8;

  .item-remark-label {
    @extend %font-size-sm;
    display: block;
    margin-bottom: $rpx-4;
    color: $color-bg-red;
  }

  .item-remark-text {
    @extend %font-size-sm;
    color: $color-gray-90;
  }
}

.overall-option {
  @extend %flex-center;
  gap: $rpx-12;
  align-items: flex-start;
  padding: $rpx-12;
  margin-bottom: $rpx-8;
  background: #f5f5f5;
  border-radius: $rpx-8;

  &.active {
    background: rgba(83, 157, 243, 0.12);
  }

  .overall-radio {
    flex-shrink: 0;
    width: $rpx-20;
    height: $rpx-20;
    margin-top: $rpx-2;
    border: $rpx-2 solid $color-gray-70;
    border-radius: 50%;

    &.checked {
      border-color: $color-primary;
      box-shadow: inset 0 0 0 $rpx-4 $color-primary;
    }
  }

  .overall-label {
    flex: 1;
    @extend %font-size-base;
    line-height: 1.5;
  }
}

.overall-readonly {
  @extend %font-size-base;
  color: $color-gray-90;
}

.signature-box {
  @extend %flex-center;
  width: 100%;
  height: 500rpx;
  margin-top: $rpx-8;
  overflow: hidden;
  color: #999;
  background: #f5f5f5;
  border-radius: $rpx-10;

  &.readonly {
    border: $rpx-1 solid $color-border;
  }

  .signature-img {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
}

.sign-block {
  margin-bottom: $rpx-16;

  .sign-label {
    @extend %font-size-sm;
    display: block;
    margin-bottom: $rpx-4;
    color: $color-gray-90;
  }
}

.signature-empty {
  @extend %font-size-sm;
  margin-top: $rpx-8;
  color: $color-gray-70;
}

.popup-mask {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 999;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
}

.popup-content {
  position: absolute;
  bottom: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  width: 100%;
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
  justify-content: space-around;
  margin-top: 20rpx;
}

.action-row {
  margin-top: $rpx-24;

  .btn-submit {
    width: 100%;
    padding: $rpx-12;
    color: $color-white;
    background: $color-secondary;
    border-radius: $rpx-8;
  }
}

// 拍照样式
// 拍照样式
.photo-section {
  .photo-upload-wrapper {
    width: 100%;

    :deep(.wd-upload) {
      --wot-upload-size: 100%;
      width: 100% !important;
      display: block !important;

      .wd-upload__wrapper {
        width: 100% !important;
      }

      .wd-upload__mask {
        background: transparent;
        width: 100% !important;
      }
    }
  }

  .photo-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 500rpx;
    padding: 20rpx;
    background: #f5f5f5;
    border: 2rpx dashed #cccccc;
    border-radius: 10rpx;
    box-sizing: border-box;

    .photo-icon {
      font-size: 80rpx;
      margin-bottom: 20rpx;
    }

    .photo-text {
      font-size: 32rpx;
      color: #999;
      font-weight: 400;
    }

    .photo-tip {
      font-size: 24rpx;
      color: #999;
      margin-top: 10rpx;
    }
  }

  .photo-preview-wrapper {
    width: 100%;

    .photo-preview {
      position: relative;
      width: 100%;
      height: 500rpx;
      border-radius: 10rpx;
      overflow: hidden;
      background: #f5f5f5;
      border: 1rpx solid #e0e0e0;

      .photo-image {
        width: 100%;
        height: 100%;
        display: block;
        object-fit: contain;
      }

      .photo-watermark-info {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        padding: 16rpx 24rpx;
        background: linear-gradient(transparent, rgba(0, 0, 0, 0.6));
        display: flex;
        flex-direction: column;
        gap: 4rpx;

        .watermark-time {
          font-size: 24rpx;
          color: #fff;
        }

        .watermark-address {
          font-size: 22rpx;
          color: rgba(255, 255, 255, 0.8);
        }
      }

      .photo-delete-btn {
        position: absolute;
        top: 16rpx;
        right: 16rpx;
        width: 60rpx;
        height: 60rpx;
        border-radius: 50%;
        background: rgba(0, 0, 0, 0.5);
        color: #fff;
        border: none;
        font-size: 28rpx;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0;
        line-height: 1;
      }
    }

    .photo-actions {
      margin-top: 20rpx;
      width: 100%;

      .photo-retake-btn {
        width: 100%;
        padding: 20rpx;
        background: #f0f0f0;
        border: none;
        border-radius: 12rpx;
        font-size: 28rpx;
        color: #666;
      }
    }
  }
}
// 只读标签
.photo-readonly-tag {
  position: absolute;
  top: 16rpx;
  right: 16rpx;
  padding: 8rpx 24rpx;
  background: rgba(0, 0, 0, 0.6);
  color: #fff;
  font-size: 24rpx;
  border-radius: 20rpx;
}
</style>
