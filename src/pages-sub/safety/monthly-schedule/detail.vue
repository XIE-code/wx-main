<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '月调度详情',
  },
}
</route>

<template>
  <wrapper paddingType="top" :backgroundColor="COLOR_SECONDARY">
    <view class="header">
      <view class="header-nav">
        <wd-icon name="arrow-left" @click="handleBack" :size="px2rpx(24)" color="white" />
        <view class="title">月调度详情</view>
      </view>
      <view v-if="meeting" class="header-sub">{{ meeting.meetingNo || '—' }}</view>
      <view v-if="meeting" class="header-sub">{{ meeting.year }}年{{ meeting.month }}月</view>
    </view>

    <view class="scroll-box">
      <wd-loading v-if="loading" />

      <template v-else-if="meeting">
        <view class="info-card">
          <view class="info-top">
            <view class="info-name-wrapper">
              <wd-icon name="home" :size="px2rpx(18)" color="#5B7FFF" />
              <text class="info-title">{{ meeting.villageName || '—' }}</text>
            </view>
            <view :class="['info-status', statusClass(meeting.status)]">
              <view class="status-dot" />
              <text>{{ MONTHLY_MEETING_STATUS_TEXT[meeting.status] }}</text>
            </view>
          </view>
          <view class="info-row">
            <wd-icon name="tag" :size="px2rpx(14)" color="#A4B0BE" />
            <text>编号：{{ meeting.meetingNo || '—' }}</text>
          </view>
          <view class="info-row">
            <wd-icon name="location" :size="px2rpx(14)" color="#A4B0BE" />
            <text>地点：{{ meeting.location || '—' }}</text>
          </view>
          <view v-if="meetingTimeText" class="info-row">
            <wd-icon name="time" :size="px2rpx(14)" color="#A4B0BE" />
            <text>会议时间：{{ meetingTimeText }}</text>
          </view>
          <view v-if="submitTimeText" class="info-row">
            <wd-icon name="check-circle" :size="px2rpx(14)" color="#A4B0BE" />
            <text>提交时间：{{ submitTimeText }}</text>
          </view>
        </view>

        <!-- 运行统计 -->
        <view class="section">
          <view class="section-header">
            <wd-icon name="data-board" :size="px2rpx(18)" color="#5B7FFF" />
            <text class="section-title">运行统计</text>
          </view>
          <view class="stats-grid">
            <view class="stat-item">
              <text class="stat-label">电梯总数</text>
              <text class="stat-value">{{ meeting.runStats?.elevatorTotal ?? 0 }}</text>
            </view>
            <view class="stat-item">
              <text class="stat-label">正常运行</text>
              <text class="stat-value normal">{{ meeting.runStats?.normalCount ?? 0 }}</text>
            </view>
            <view class="stat-item">
              <text class="stat-label">存在隐患</text>
              <text class="stat-value hazard">{{ meeting.runStats?.hazardCount ?? 0 }}</text>
            </view>
            <view class="stat-item">
              <text class="stat-label">停运</text>
              <text class="stat-value stopped">{{ meeting.runStats?.stoppedCount ?? 0 }}</text>
            </view>
          </view>
        </view>

        <!-- 隐患治理 -->
        <view class="section">
          <view class="section-header">
            <wd-icon name="warning" :size="px2rpx(18)" color="#FF6B6B" />
            <text class="section-title">隐患治理</text>
          </view>
          <view class="stats-grid">
            <view class="stat-item">
              <text class="stat-label">隐患总数</text>
              <text class="stat-value">{{ meeting.hazardStats?.total ?? 0 }}</text>
            </view>
            <view class="stat-item">
              <text class="stat-label">重大隐患</text>
              <text class="stat-value stopped">{{ meeting.hazardStats?.majorCount ?? 0 }}</text>
            </view>
            <view class="stat-item">
              <text class="stat-label">一般隐患</text>
              <text class="stat-value hazard">{{ meeting.hazardStats?.generalCount ?? 0 }}</text>
            </view>
            <view class="stat-item">
              <text class="stat-label">已闭环</text>
              <text class="stat-value normal">{{ meeting.hazardStats?.closedCount ?? 0 }}</text>
            </view>
          </view>
        </view>

        <!-- 维保评价 -->
        <view class="section">
          <view class="section-header">
            <wd-icon name="check-circle" :size="px2rpx(18)" color="#2ED573" />
            <text class="section-title">维保评价</text>
          </view>
          <template v-if="hasMaintainReview">
            <view class="stats-grid">
              <view class="stat-item">
                <text class="stat-label">工单总数</text>
                <text class="stat-value">{{ maintainReviewTotal }}</text>
              </view>
              <view class="stat-item">
                <text class="stat-label">已完成</text>
                <text class="stat-value normal">{{ maintainReviewCompleted }}</text>
              </view>
              <view class="stat-item">
                <text class="stat-label">待维保</text>
                <text class="stat-value hazard">{{ maintainReviewPending }}</text>
              </view>
              <view class="stat-item">
                <text class="stat-label">完成率</text>
                <text class="stat-value">{{ maintainReviewRate }}</text>
              </view>
            </view>

            <view v-if="maintainBills.length" class="bill-list">
              <view class="bill-list-header">
                <text class="bill-list-title">维保工单（{{ maintainBills.length }}）</text>
              </view>
              <view
                v-for="bill in displayedMaintainBills"
                :key="bill.maintainBillId || `${bill.elevatorId}-${bill.maintTime}`"
                class="bill-item"
              >
                <view class="bill-top">
                  <text class="bill-name">{{ bill.elevatorName || '—' }}</text>
                  <view :class="['bill-status', maintainStatusClass(bill.isMaintain)]">
                    {{ maintainStatusText(bill.isMaintain) }}
                  </view>
                </view>
                <view class="bill-meta">
                  <text>电梯编号：{{ bill.elevatorNumber || '—' }}</text>
                </view>
                <view class="bill-meta">
                  <text>计划时间：{{ formatUnixTime(bill.maintTime) }}</text>
                  <text v-if="bill.maintEndTime">
                    完成时间：{{ formatUnixTime(bill.maintEndTime) }}
                  </text>
                </view>
              </view>
              <view
                v-if="maintainBills.length > BILL_PREVIEW_COUNT"
                class="bill-more"
                @click="maintainBillsExpanded = !maintainBillsExpanded"
              >
                {{ maintainBillsExpanded ? '收起' : `展开全部 ${maintainBills.length} 条` }}
              </view>
            </view>
          </template>
          <view v-else class="empty-inline">暂无维保评价</view>
        </view>

        <!-- 可编辑内容 -->
        <view class="editable-section" :class="isEditing ? 'editing' : ''">
          <view class="edit-header">
            <view class="edit-header-left">
              <wd-icon name="edit" :size="px2rpx(16)" :color="isEditing ? '#5B7FFF' : '#A4B0BE'" />
              <text class="edit-header-title">{{ isEditing ? '编辑模式' : '纪要内容' }}</text>
              <view v-if="!isEditing && canEdit" class="editable-badge">可编辑</view>
            </view>
            <view v-if="!isEditing && canEdit" class="edit-btn" @click="handleEdit">
              <wd-icon name="edit" :size="px2rpx(14)" color="#5B7FFF" />
              <text>编辑</text>
            </view>
          </view>

          <template v-if="isEditing">
            <view class="form-group">
              <view class="form-label-wrapper">
                <text class="form-label">会议地点</text>
              </view>
              <input v-model="editForm.location" class="form-input" placeholder="请填写会议地点" />
            </view>

            <view class="form-group">
              <view class="form-label-wrapper">
                <text class="form-label">会议时间</text>
              </view>
              <picker mode="date" :value="editForm.meetingDate" @change="onMeetingDateChange">
                <view class="form-picker">
                  <text :class="editForm.meetingDate ? '' : 'placeholder'">
                    {{ editForm.meetingDate || '请选择会议日期' }}
                  </text>
                </view>
              </picker>
            </view>

            <view class="form-group">
              <view class="form-label-wrapper">
                <text class="form-label">
                  月度工作总结
                  <text class="required">*</text>
                </text>
                <text class="form-count">{{ editForm.summary.length }}/2000</text>
              </view>
              <textarea
                v-model="editForm.summary"
                class="form-textarea"
                placeholder="请填写月度工作总结..."
                maxlength="2000"
                :auto-height="true"
              />
            </view>

            <view class="form-group">
              <view class="form-label-wrapper">
                <text class="form-label">参会人员</text>
                <text class="form-hint">每行一人</text>
              </view>
              <textarea
                v-model="editForm.participantsText"
                class="form-textarea"
                placeholder="请填写参会人员，每行一人"
                :auto-height="true"
              />
            </view>

            <view class="form-group">
              <view class="form-label-wrapper">
                <text class="form-label">会议决议</text>
                <text class="form-hint">每行一条</text>
              </view>
              <textarea
                v-model="editForm.resolutionsText"
                class="form-textarea"
                placeholder="请填写会议决议，每行一条"
                :auto-height="true"
              />
            </view>

            <view class="form-group">
              <view class="form-label-wrapper">
                <text class="form-label">下月重点工作</text>
                <text class="form-hint">每行一条</text>
              </view>
              <textarea
                v-model="editForm.nextFocusText"
                class="form-textarea"
                placeholder="请填写下月重点工作，每行一条"
                :auto-height="true"
              />
            </view>

            <view class="form-actions">
              <view class="btn-cancel" @click="handleCancelEdit">取消</view>
              <view class="btn-save" :class="{ loading: editLoading }" @click="handleSaveEdit">
                <text>{{ editLoading ? '保存中...' : '保存修改' }}</text>
              </view>
            </view>
          </template>

          <template v-else>
            <view class="content-block">
              <view class="content-label">月度工作总结</view>
              <view class="content-value pre-wrap">{{ meeting.summary || '暂无' }}</view>
            </view>

            <view class="content-block">
              <view class="content-label">参会人员（{{ participantLines.length }}）</view>
              <view v-if="participantLines.length === 0" class="empty-inline">暂无</view>
              <view v-for="(line, idx) in participantLines" :key="'p-' + idx" class="list-line">
                {{ idx + 1 }}. {{ line }}
              </view>
            </view>

            <view class="content-block">
              <view class="content-label">会议决议（{{ resolutionLines.length }}）</view>
              <view v-if="resolutionLines.length === 0" class="empty-inline">暂无</view>
              <view v-for="(line, idx) in resolutionLines" :key="'r-' + idx" class="list-line">
                {{ idx + 1 }}. {{ line }}
              </view>
            </view>

            <view class="content-block">
              <view class="content-label">下月重点（{{ nextFocusLines.length }}）</view>
              <view v-if="nextFocusLines.length === 0" class="empty-inline">暂无</view>
              <view v-for="(line, idx) in nextFocusLines" :key="'n-' + idx" class="list-line">
                {{ idx + 1 }}. {{ line }}
              </view>
            </view>
          </template>
        </view>

        <!-- 签名 -->
        <view v-if="meeting.principalSignUrl" class="section">
          <view class="section-header">
            <wd-icon name="edit" :size="px2rpx(18)" color="#5B7FFF" />
            <text class="section-title">主要负责人签名</text>
          </view>
          <image
            :src="resolveSignUrl(meeting.principalSignUrl)"
            mode="aspectFit"
            class="sign-img"
          />
          <view v-if="signTimeText" class="sign-time">签名时间：{{ signTimeText }}</view>
        </view>
      </template>

      <wd-status-tip v-else type="content" tip="纪要不存在或已删除" />
    </view>

    <!-- 底部操作 -->
    <view v-if="meeting && !isEditing && footerActions.length" class="submit-footer">
      <view
        v-for="action in footerActions"
        :key="action.key"
        :class="['footer-btn', action.type]"
        @click="action.handler"
      >
        <text>{{ action.label }}</text>
      </view>
    </view>

    <!-- 签名弹窗 -->
    <view v-if="signaturePopupVisible" class="popup-mask" @click.stop="cancelSignature">
      <view class="popup-content" @click.stop>
        <text class="popup-title">主要负责人签名</text>
        <JpSignature
          ref="signatureRef"
          canvasId="principalSignCanvas"
          :width="canvasWidth"
          :height="canvasHeight"
          :lineColor="'#000'"
          :lineWidth="4"
        />
        <view class="popup-actions">
          <button @click="cancelSignature" style="width: 200rpx; height: 80rpx">取消</button>
          <button type="warn" @click="undoSignature" style="width: 200rpx; height: 80rpx">
            撤销
          </button>
          <button type="primary" @click="confirmSignature" style="width: 200rpx; height: 80rpx">
            确认
          </button>
        </view>
      </view>
    </view>
  </wrapper>
</template>

<script lang="ts" setup>
import dayjs from 'dayjs'
import wrapper from '@/layouts/wrapper.vue'
import { px2rpx } from '@/utils/tools'
import { getServerOriginUrl, getEnvBaseUrl } from '@/utils/index'
import { COLOR_SECONDARY } from '@/common/constant'
import JpSignature from '@/pages-sub/sign-in/components/jp-signature/jp-signature.vue'
import {
  postMonthlyScheduleAutoFill,
  postMonthlyScheduleDetail,
  postMonthlySchedulePrincipalSign,
  postMonthlyScheduleSave,
  postMonthlyScheduleSubmit,
} from '@/service/safety/monthly-schedule'
import type {
  IMonthlyMeetingDetail,
  IMonthlyMaintainReviewBill,
  IMonthlyParticipant,
  IMonthlyTextItem,
  MonthlyMeetingStatus,
} from '@/service/safety/type'
import { MONTHLY_MEETING_STATUS_TEXT } from '@/service/safety/type'
import { onLoad } from '@dcloudio/uni-app'
import { maintenanceImgUploadApi } from '@/common/api'
import { useUserStore } from '@/store'

const loading = ref(false)
const meetingId = ref(0)
const meeting = ref<IMonthlyMeetingDetail | null>(null)

const isEditing = ref(false)
const editLoading = ref(false)
const actionLoading = ref(false)

const editForm = reactive({
  location: '',
  meetingDate: '',
  summary: '',
  participantsText: '',
  resolutionsText: '',
  nextFocusText: '',
})

const canEdit = computed(() => {
  if (!meeting.value) return false
  return meeting.value.status !== 2
})

const meetingTimeText = computed(() => {
  if (!meeting.value?.meetingTime) return ''
  return dayjs(meeting.value.meetingTime * 1000).format('YYYY-MM-DD HH:mm')
})

const submitTimeText = computed(() => {
  if (!meeting.value?.submitTime) return ''
  return dayjs(meeting.value.submitTime * 1000).format('YYYY-MM-DD HH:mm')
})

const signTimeText = computed(() => {
  if (!meeting.value?.signTime) return ''
  return dayjs(meeting.value.signTime * 1000).format('YYYY-MM-DD HH:mm')
})

const BILL_PREVIEW_COUNT = 5
const maintainBillsExpanded = ref(false)

const maintainReview = computed(() => meeting.value?.maintainReview)

const maintainBills = computed<IMonthlyMaintainReviewBill[]>(() => {
  const bills = maintainReview.value?.bills
  return Array.isArray(bills) ? bills : []
})

const maintainReviewTotal = computed(() => {
  const total = Number(maintainReview.value?.total)
  if (Number.isFinite(total) && total >= 0) return total
  return maintainBills.value.length
})

const maintainReviewCompleted = computed(() => {
  const completed = Number(maintainReview.value?.completed)
  if (Number.isFinite(completed) && completed >= 0) return completed
  return maintainBills.value.filter((b) => b.isMaintain === 2).length
})

const maintainReviewPending = computed(() =>
  Math.max(maintainReviewTotal.value - maintainReviewCompleted.value, 0),
)

const maintainReviewRate = computed(() => {
  if (!maintainReviewTotal.value) return '0%'
  return `${Math.round((maintainReviewCompleted.value / maintainReviewTotal.value) * 100)}%`
})

const hasMaintainReview = computed(() => {
  if (!maintainReview.value) return false
  return maintainReviewTotal.value > 0 || maintainBills.value.length > 0
})

const displayedMaintainBills = computed(() => {
  if (maintainBillsExpanded.value) return maintainBills.value
  return maintainBills.value.slice(0, BILL_PREVIEW_COUNT)
})

const MAINTAIN_STATUS_TEXT: Record<number, string> = {
  1: '待维保',
  2: '已维保',
  3: '进行中',
  4: '逾期签到',
}

const maintainStatusText = (status?: number) => {
  if (status == null) return '未知'
  return MAINTAIN_STATUS_TEXT[status] || '未知'
}

const maintainStatusClass = (status?: number) => {
  if (status === 2) return 'done'
  if (status === 3) return 'doing'
  if (status === 4) return 'overdue'
  return 'pending'
}

const formatUnixTime = (ts?: number | null) => {
  if (!ts) return '—'
  return dayjs(ts * 1000).format('YYYY-MM-DD HH:mm')
}

const toTextLines = (list?: Array<IMonthlyParticipant | IMonthlyTextItem | string> | null) => {
  if (!list?.length) return [] as string[]
  return list
    .map((item) => {
      if (typeof item === 'string') return item.trim()
      if (item && typeof item === 'object') {
        if ('name' in item && item.name) {
          return item.role ? `${item.name}（${item.role}）` : String(item.name)
        }
        if ('content' in item && item.content) return String(item.content)
        if ('title' in item && item.title) return String(item.title)
      }
      return ''
    })
    .filter(Boolean)
}

const participantLines = computed(() => toTextLines(meeting.value?.participants))
const resolutionLines = computed(() => toTextLines(meeting.value?.resolutions))
const nextFocusLines = computed(() => toTextLines(meeting.value?.nextFocus))

const footerActions = computed(() => {
  if (!meeting.value) return []
  const actions: Array<{ key: string; label: string; type: string; handler: () => void }> = []
  if (meeting.value.status === 0) {
    actions.push({
      key: 'autoFill',
      label: '自动汇总',
      type: 'secondary',
      handler: handleAutoFill,
    })
    actions.push({
      key: 'submit',
      label: '提交纪要',
      type: 'primary',
      handler: handleSubmit,
    })
  } else if (meeting.value.status === 1) {
    actions.push({
      key: 'sign',
      label: '负责人签名',
      type: 'primary',
      handler: openSignaturePopup,
    })
  }
  return actions
})

const statusClass = (status: MonthlyMeetingStatus) => {
  if (status === 1) return 'submitted'
  if (status === 2) return 'signed'
  return 'draft'
}

const resolveSignUrl = (raw?: string) => {
  const s = raw?.trim()
  if (!s) return ''
  if (/^https?:\/\//i.test(s)) return s
  const base = getServerOriginUrl()
  return s.startsWith('/') ? `${base}${s}` : `${base}/${s}`
}

const linesToArray = (text: string) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

// ==================== 签名 ====================
const signatureRef = ref<InstanceType<typeof JpSignature> | null>(null)
const signatureValue = ref('')
const signatureImg = ref('')
const signatureServerUrl = ref('')
const signaturePopupVisible = ref(false)
const canvasWidth = ref(0)
const canvasHeight = ref(0)

const openSignaturePopup = () => {
  signaturePopupVisible.value = true
  setTimeout(() => {
    // canvas 渲染
  }, 300)
}

const cancelSignature = () => {
  signaturePopupVisible.value = false
  signatureRef.value?.clear()
}

const undoSignature = () => {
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
      if (res.isEmpty) {
        uni.showToast({ title: '请先签字', icon: 'none' })
        return
      }
      if (res.tempFilePath) {
        signatureServerUrl.value = ''
        signatureImg.value = res.tempFilePath
        signatureValue.value = res.tempFilePath
        signaturePopupVisible.value = false
        submitPrincipalSign()
      } else {
        uni.showToast({ title: '签名图片生成失败', icon: 'none' })
      }
    },
    fail: () => uni.showToast({ title: '保存签名失败', icon: 'none' }),
  })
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
        try {
          const data = JSON.parse(res.data)
          const imgUrl = data.data?.imgUrl || data.data?.url || data.data
          if (imgUrl) resolve(imgUrl)
          else reject(new Error('上传图片解析失败'))
        } catch {
          reject(new Error('上传图片解析失败'))
        }
      },
      fail: reject,
    })
  })
}

const uploadSignature = async (): Promise<string> => {
  if (signatureServerUrl.value) return signatureServerUrl.value
  const tempPath = signatureValue.value || signatureImg.value
  if (!tempPath) throw new Error('请先完成签名')
  const uploadedUrl = await uploadImage(tempPath)
  signatureServerUrl.value = uploadedUrl
  return uploadedUrl
}

const submitPrincipalSign = async () => {
  if (!meeting.value) return
  actionLoading.value = true
  try {
    const signUrl = await uploadSignature()
    await postMonthlySchedulePrincipalSign({
      id: meeting.value.id,
      principal_sign_url: signUrl,
    })
    uni.showToast({ title: '签名成功', icon: 'success' })
    await loadDetail()
  } catch (error: any) {
    uni.showToast({ title: error?.msg || error?.message || '签名失败', icon: 'none' })
  } finally {
    actionLoading.value = false
  }
}

// ==================== 编辑 ====================
const handleEdit = () => {
  if (!meeting.value) return
  editForm.location = meeting.value.location || ''
  editForm.meetingDate = meeting.value.meetingTime
    ? dayjs(meeting.value.meetingTime * 1000).format('YYYY-MM-DD')
    : ''
  editForm.summary = meeting.value.summary || ''
  editForm.participantsText = participantLines.value.join('\n')
  editForm.resolutionsText = resolutionLines.value.join('\n')
  editForm.nextFocusText = nextFocusLines.value.join('\n')
  isEditing.value = true
}

const handleCancelEdit = () => {
  isEditing.value = false
}

const onMeetingDateChange = (e: { detail: { value: string } }) => {
  editForm.meetingDate = e.detail.value || ''
}

const handleSaveEdit = async () => {
  if (!meeting.value) return
  if (!editForm.summary.trim()) {
    uni.showToast({ title: '请填写月度工作总结', icon: 'none' })
    return
  }

  const meetingTime = editForm.meetingDate
    ? Math.floor(dayjs(editForm.meetingDate).startOf('day').valueOf() / 1000)
    : 0

  editLoading.value = true
  try {
    await postMonthlyScheduleSave({
      id: meeting.value.id,
      location: editForm.location.trim(),
      meeting_time: meetingTime,
      summary: editForm.summary.trim(),
      participants: linesToArray(editForm.participantsText),
      resolutions: linesToArray(editForm.resolutionsText),
      next_focus: linesToArray(editForm.nextFocusText),
    })
    uni.showToast({ title: '保存成功', icon: 'success' })
    isEditing.value = false
    await loadDetail()
  } catch (error: any) {
    uni.showToast({ title: error?.msg || error?.message || '保存失败', icon: 'none' })
  } finally {
    editLoading.value = false
  }
}

const handleAutoFill = () => {
  if (!meeting.value || actionLoading.value) return
  uni.showModal({
    title: '自动汇总',
    content: '将根据本月数据重新汇总运行统计、隐患治理与维保评价，是否继续？',
    success: async (res) => {
      if (!res.confirm || !meeting.value) return
      actionLoading.value = true
      try {
        await postMonthlyScheduleAutoFill({ id: meeting.value.id })
        uni.showToast({ title: '汇总完成', icon: 'success' })
        await loadDetail()
      } catch (error: any) {
        uni.showToast({ title: error?.msg || error?.message || '汇总失败', icon: 'none' })
      } finally {
        actionLoading.value = false
      }
    },
  })
}

const handleSubmit = () => {
  if (!meeting.value || actionLoading.value) return
  uni.showModal({
    title: '提交纪要',
    content: '提交后可继续编辑，但需负责人签名确认。是否确认提交？',
    confirmText: '确定提交',
    success: async (res) => {
      if (!res.confirm || !meeting.value) return
      actionLoading.value = true
      try {
        await postMonthlyScheduleSubmit({ id: meeting.value.id })
        uni.showToast({ title: '提交成功', icon: 'success' })
        await loadDetail()
      } catch (error: any) {
        uni.showToast({ title: error?.msg || error?.message || '提交失败', icon: 'none' })
      } finally {
        actionLoading.value = false
      }
    },
  })
}

const loadDetail = async () => {
  if (!meetingId.value) return
  loading.value = true
  try {
    const res = await postMonthlyScheduleDetail({ id: meetingId.value })
    meeting.value = res.meeting || null
    isEditing.value = false
    maintainBillsExpanded.value = false
  } catch {
    meeting.value = null
    maintainBillsExpanded.value = false
  } finally {
    loading.value = false
  }
}

const handleBack = () => uni.navigateBack()

onLoad((options) => {
  meetingId.value = Number(options?.id)
  // 初始化签名画布尺寸
  const sys = uni.getSystemInfoSync()
  canvasWidth.value = Math.floor(sys.windowWidth * 0.85)
  canvasHeight.value = Math.floor(canvasWidth.value * 0.45)
  loadDetail()
})
</script>

<style lang="scss" scoped>
$primary: #5b7fff;
$primary-light: #e8edff;
$green: #2ed573;
$orange: #ff9f43;
$red: #ff6b6b;
$gray-50: #f7f8fc;
$gray-60: #eaecf0;
$gray-70: #8c8fa8;
$gray-80: #6b6f8a;
$gray-90: #3d405b;

.header {
  padding: $rpx-16 $rpx-24 $rpx-20;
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

  .header-sub {
    @extend %font-size-sm;
    margin-top: $rpx-6;
    opacity: 0.9;
  }
}

.scroll-box {
  flex: 1;
  padding: $rpx-16;
  padding-bottom: $rpx-120;
  margin-top: -$rpx-8;
  overflow: scroll;
  background: $gray-50;
  border-radius: $rpx-20 $rpx-20 0 0;
}

.info-card {
  padding: $rpx-16;
  margin-bottom: $rpx-12;
  background: $color-white;
  border-radius: $rpx-16;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);

  .info-top {
    @extend %flex-between;
    gap: $rpx-8;
    margin-bottom: $rpx-10;

    .info-name-wrapper {
      display: flex;
      flex: 1;
      gap: $rpx-8;
      align-items: center;
      min-width: 0;

      .info-title {
        @extend %font-size-base;
        overflow: hidden;
        font-weight: 600;
        color: $gray-90;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }

    .info-status {
      display: flex;
      flex-shrink: 0;
      gap: $rpx-4;
      align-items: center;
      padding: $rpx-4 $rpx-10;
      font-weight: 500;
      border-radius: $rpx-12;
      @extend %font-size-xs;

      .status-dot {
        width: $rpx-6;
        height: $rpx-6;
        border-radius: 50%;
      }

      &.draft {
        color: $orange;
        background: rgba(255, 159, 67, 0.1);
        .status-dot {
          background: $orange;
        }
      }

      &.submitted {
        color: $green;
        background: rgba(46, 213, 115, 0.1);
        .status-dot {
          background: $green;
        }
      }

      &.signed {
        color: $gray-70;
        background: rgba(164, 176, 190, 0.12);
        .status-dot {
          background: $gray-70;
        }
      }
    }
  }

  .info-row {
    display: flex;
    gap: $rpx-6;
    align-items: center;
    color: $gray-70;
    @extend %font-size-sm;

    & + & {
      margin-top: $rpx-6;
    }
  }
}

.section {
  padding: $rpx-16;
  margin-bottom: $rpx-12;
  background: $color-white;
  border-radius: $rpx-16;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);

  .section-header {
    display: flex;
    gap: $rpx-8;
    align-items: center;
    margin-bottom: $rpx-12;

    .section-title {
      @extend %font-size-base;
      font-weight: 600;
      color: $primary;
    }
  }
}

.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: $rpx-10;

  .stat-item {
    @extend %flex-column;
    gap: $rpx-2;
    padding: $rpx-10 $rpx-12;
    background: $gray-50;
    border-radius: $rpx-10;

    .stat-label {
      @extend %font-size-xs;
      color: $gray-70;
    }

    .stat-value {
      @extend %font-size-lg;
      font-weight: 700;
      color: $gray-90;

      &.normal {
        color: $green;
      }
      &.hazard {
        color: $orange;
      }
      &.stopped {
        color: $red;
      }
    }
  }
}

.bill-list {
  margin-top: $rpx-12;

  .bill-list-header {
    margin-bottom: $rpx-8;

    .bill-list-title {
      @extend %font-size-sm;
      font-weight: 600;
      color: $gray-90;
    }
  }

  .bill-item {
    padding: $rpx-10 $rpx-12;
    background: $gray-50;
    border-radius: $rpx-10;

    & + & {
      margin-top: $rpx-8;
    }

    .bill-top {
      @extend %flex-between;
      gap: $rpx-8;
      align-items: flex-start;
    }

    .bill-name {
      @extend %font-size-sm;
      flex: 1;
      min-width: 0;
      font-weight: 600;
      color: $gray-90;
      word-break: break-all;
    }

    .bill-status {
      flex-shrink: 0;
      padding: $rpx-2 $rpx-8;
      font-weight: 500;
      border-radius: $rpx-8;
      @extend %font-size-xs;

      &.done {
        color: $green;
        background: rgba(46, 213, 115, 0.12);
      }

      &.pending {
        color: $orange;
        background: rgba(255, 159, 67, 0.12);
      }

      &.doing {
        color: #5b7fff;
        background: rgba(91, 127, 255, 0.12);
      }

      &.overdue {
        color: $red;
        background: rgba(255, 107, 107, 0.12);
      }
    }

    .bill-meta {
      display: flex;
      flex-wrap: wrap;
      gap: $rpx-8 $rpx-12;
      margin-top: $rpx-4;
      color: $gray-70;
      @extend %font-size-xs;
    }
  }

  .bill-more {
    @extend %flex-center;
    padding: $rpx-8 0;
    margin-top: $rpx-10;
    font-weight: 500;
    color: #5b7fff;
    @extend %font-size-sm;
  }
}

.content-value {
  @extend %font-size-sm;
  padding: $rpx-10 $rpx-14;
  line-height: 1.8;
  color: $gray-90;
  background: $gray-50;
  border-radius: $rpx-10;

  &.pre-wrap {
    word-break: break-all;
    white-space: pre-wrap;
  }
}

.empty-inline {
  @extend %font-size-sm;
  padding: $rpx-8 0;
  color: $gray-70;
}

.editable-section {
  padding: $rpx-16;
  margin-bottom: $rpx-12;
  background: $color-white;
  border: 2px dashed $gray-60;
  border-radius: $rpx-16;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);

  &.editing {
    background: $primary-light;
    border-color: $primary;
  }

  .edit-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: $rpx-12;
    margin-bottom: $rpx-14;
    border-bottom: 1px solid $gray-60;

    .edit-header-left {
      display: flex;
      gap: $rpx-8;
      align-items: center;

      .edit-header-title {
        @extend %font-size-sm;
        font-weight: 600;
        color: $gray-80;
      }

      .editable-badge {
        @extend %font-size-xs;
        padding: $rpx-2 $rpx-10;
        color: $primary;
        background: $primary-light;
        border-radius: $rpx-20;
      }
    }

    .edit-btn {
      display: flex;
      gap: $rpx-4;
      align-items: center;
      padding: $rpx-6 $rpx-16;
      font-size: $rpx-12;
      color: $primary;
      border: 1px solid $primary;
      border-radius: $rpx-20;
    }
  }
}

.content-block {
  padding: $rpx-10 0;

  & + & {
    border-top: 1px solid $gray-60;
  }

  .content-label {
    @extend %font-size-sm;
    margin-bottom: $rpx-6;
    font-weight: 600;
    color: $gray-80;
  }

  .list-line {
    @extend %font-size-sm;
    padding: $rpx-2 0;
    line-height: 1.7;
    color: $gray-90;
  }
}

.form-group {
  margin-bottom: $rpx-16;

  .form-label-wrapper {
    display: flex;
    gap: $rpx-6;
    align-items: center;
    margin-bottom: $rpx-6;

    .form-label {
      @extend %font-size-sm;
      font-weight: 600;
      color: $gray-90;

      .required {
        color: $red;
      }
    }

    .form-count,
    .form-hint {
      margin-left: auto;
      @extend %font-size-xs;
      color: $gray-70;
    }
  }

  .form-input,
  .form-picker {
    width: 100%;
    padding: $rpx-12 $rpx-14;
    background: $color-white;
    border: 1px solid $gray-60;
    border-radius: $rpx-10;
    @extend %font-size-sm;
  }

  .form-picker .placeholder {
    color: $gray-70;
  }

  .form-textarea {
    box-sizing: border-box;
    width: 100%;
    min-height: 100rpx;
    padding: $rpx-12 $rpx-14;
    background: $color-white;
    border: 1px solid $gray-60;
    border-radius: $rpx-10;
    @extend %font-size-sm;
  }
}

.form-actions {
  display: flex;
  gap: $rpx-12;
  margin-top: $rpx-8;

  .btn-cancel,
  .btn-save {
    flex: 1;
    padding: $rpx-14;
    font-weight: 600;
    border-radius: $rpx-12;
    @extend %flex-center;
    @extend %font-size-sm;
  }

  .btn-cancel {
    color: $gray-80;
    background: $gray-60;
  }

  .btn-save {
    color: $color-white;
    background: $primary;

    &.loading {
      opacity: 0.7;
    }
  }
}

.sign-img {
  width: 100%;
  height: 200rpx;
  background: $gray-50;
  border-radius: $rpx-10;
}

.sign-time {
  margin-top: $rpx-8;
  @extend %font-size-xs;
  color: $gray-70;
}

.submit-footer {
  position: fixed;
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  gap: $rpx-12;
  padding: $rpx-12 $rpx-16;
  padding-bottom: calc(#{$rpx-12} + env(safe-area-inset-bottom));
  background: $color-white;
  box-shadow: 0 -2px 12px rgba(0, 0, 0, 0.06);

  .footer-btn {
    flex: 1;
    padding: $rpx-16;
    font-weight: 600;
    border-radius: $rpx-12;
    @extend %flex-center;
    @extend %font-size-base;

    &.primary {
      color: $color-white;
      background: $primary;
    }

    &.secondary {
      color: $primary;
      background: $primary-light;
      border: 1px solid $primary;
    }
  }
}

.popup-mask {
  position: fixed;
  inset: 0;
  z-index: 1000;
  @extend %flex-center;
  background: rgba(0, 0, 0, 0.5);

  .popup-content {
    width: 90%;
    padding: $rpx-20;
    background: $color-white;
    border-radius: $rpx-16;

    .popup-title {
      display: block;
      margin-bottom: $rpx-16;
      font-weight: 600;
      text-align: center;
      @extend %font-size-base;
    }

    .popup-actions {
      display: flex;
      justify-content: space-around;
      margin-top: $rpx-16;
    }
  }
}
</style>
