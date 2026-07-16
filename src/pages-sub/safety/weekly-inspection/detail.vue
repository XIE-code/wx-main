<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '周排查详情',
  },
}
</route>

<template>
  <wrapper paddingType="top" :backgroundColor="COLOR_SECONDARY">
    <!-- 顶部导航 -->
    <view class="header">
      <view class="header-nav">
        <wd-icon name="arrow-left" @click="handleBack" :size="px2rpx(24)" color="white" />
        <view class="title">周排查详情</view>
      </view>
      <view v-if="report" class="header-sub">{{ report.reportNo || '—' }}</view>
      <view v-if="report" class="header-sub">
        第{{ report.weekNo }}周（{{ report.weekStart }} ~ {{ report.weekEnd }}）
      </view>
    </view>

    <!-- 主要内容 -->
    <view class="scroll-box">
      <wd-loading v-if="loading" />

      <template v-else-if="report">
        <!-- 信息卡片 -->
        <view class="info-card">
          <view class="info-top">
            <view class="info-name-wrapper">
              <wd-icon name="home" :size="px2rpx(18)" color="#FF9F43" />
              <text class="info-title">{{ report.villageName || '—' }}</text>
            </view>
            <view :class="['info-status', statusClass(report.status)]">
              <view class="status-dot" />
              <text>{{ WEEKLY_REPORT_STATUS_TEXT[report.status] }}</text>
            </view>
          </view>
          <view class="info-row">
            <wd-icon name="tag" :size="px2rpx(14)" color="#A4B0BE" />
            <text>编号：{{ report.reportNo || '—' }}</text>
          </view>
          <view v-if="submitTimeText" class="info-row">
            <wd-icon name="time" :size="px2rpx(14)" color="#A4B0BE" />
            <text>提交时间：{{ submitTimeText }}</text>
          </view>
        </view>

        <!-- 本周统计 -->
        <view class="section">
          <view class="section-header">
            <wd-icon name="data-board" :size="px2rpx(18)" color="#FF9F43" />
            <text class="section-title">本周统计</text>
          </view>
          <view class="stats-grid">
            <view class="stat-item">
              <text class="stat-label">电梯总数</text>
              <text class="stat-value">{{ report.elevatorTotal ?? 0 }}</text>
            </view>
            <view class="stat-item">
              <text class="stat-label">正常运行</text>
              <text class="stat-value normal">{{ report.normalCount ?? 0 }}</text>
            </view>
            <view class="stat-item">
              <text class="stat-label">存在隐患</text>
              <text class="stat-value hazard">{{ report.hazardCount ?? 0 }}</text>
            </view>
            <view class="stat-item">
              <text class="stat-label">停运</text>
              <text class="stat-value stopped">{{ report.stoppedCount ?? 0 }}</text>
            </view>
          </view>
          <view v-if="report.hazardTotal" class="hazard-summary">
            <wd-icon name="warning" :size="px2rpx(14)" color="#FF6B6B" />
            <text>
              未闭环隐患 {{ report.hazardTotal }} 条（重大 {{ report.majorHazardCount ?? 0 }} / 一般
              {{ report.generalHazardCount ?? 0 }}）
            </text>
          </view>
        </view>

        <!-- ==================== 可编辑区域：本周小结、风险分析、下周计划 ==================== -->
        <view class="editable-section" :class="isEditing ? 'editing' : ''">
          <!-- 区域标题 + 编辑按钮 -->
          <view class="edit-header">
            <view class="edit-header-left">
              <wd-icon name="edit" :size="px2rpx(16)" :color="isEditing ? '#FF9F43' : '#A4B0BE'" />
              <text class="edit-header-title">{{ isEditing ? '📝 编辑模式' : '📄 报告内容' }}</text>
              <view v-if="!isEditing && report?.status === 0" class="editable-badge">可编辑</view>
              <view v-if="isEditing" class="editing-badge">编辑中</view>
            </view>
            <view v-if="!isEditing && report?.status === 0" class="edit-btn" @click="handleEdit">
              <wd-icon name="edit" :size="px2rpx(14)" color="#FF9F43" />
              <text>编辑内容</text>
            </view>
          </view>

          <!-- 编辑模式 -->
          <template v-if="isEditing">
            <!-- 本周小结 -->
            <view class="form-group">
              <view class="form-label-wrapper">
                <wd-icon name="notes" :size="px2rpx(14)" color="#FF9F43" />
                <text class="form-label">
                  本周小结
                  <text class="required">*</text>
                </text>
                <text class="form-count">{{ editForm.summary.length }}/1000</text>
              </view>
              <textarea
                v-model="editForm.summary"
                class="form-textarea"
                placeholder="请填写本周小结..."
                maxlength="1000"
                :auto-height="true"
              />
            </view>

            <!-- 风险分析 -->
            <view class="form-group">
              <view class="form-label-wrapper">
                <wd-icon name="info" :size="px2rpx(14)" color="#FF9F43" />
                <text class="form-label">风险分析</text>
              </view>
              <view class="risk-items">
                <view class="risk-item">
                  <text class="risk-label">1. 高频问题：</text>
                  <input
                    v-model="riskItems.highFreq"
                    class="risk-input"
                    placeholder="请填写高频问题"
                    placeholder-class="risk-placeholder"
                  />
                </view>
                <view class="risk-item">
                  <text class="risk-label">2. 主要风险点：</text>
                  <input
                    v-model="riskItems.mainRisk"
                    class="risk-input"
                    placeholder="请填写主要风险点"
                  />
                </view>
                <view class="risk-item">
                  <text class="risk-label">3. 维保单位存在问题：</text>
                  <input
                    v-model="riskItems.maintainIssue"
                    class="risk-input"
                    placeholder="请填写维保单位存在问题"
                  />
                </view>
              </view>
            </view>

            <!-- 下周工作计划 -->
            <view class="form-group">
              <view class="form-label-wrapper">
                <wd-icon name="calendar" :size="px2rpx(14)" color="#FF9F43" />
                <text class="form-label">下周工作计划</text>
                <text class="form-count">{{ editForm.nextPlan.length }}/2000</text>
              </view>
              <textarea
                v-model="editForm.nextPlan"
                class="form-textarea"
                placeholder="请填写下周工作计划..."
                maxlength="2000"
                :auto-height="true"
              />
            </view>

            <!-- 编辑按钮组 -->
            <view class="form-actions">
              <view class="btn-cancel" @click="handleCancelEdit">取消</view>
              <view class="btn-save" :class="{ loading: editLoading }" @click="handleSaveEdit">
                <wd-icon v-if="editLoading" name="loading" :size="px2rpx(16)" color="white" />
                <text>{{ editLoading ? '保存中...' : '保存修改' }}</text>
              </view>
            </view>
          </template>

          <!-- 查看模式 -->
          <template v-else>
            <!-- 本周小结 -->
            <view class="content-block">
              <view class="content-label">
                <wd-icon name="notes" :size="px2rpx(14)" color="#FF9F43" />
                <text>本周小结</text>
              </view>
              <view class="content-value">{{ report.summary || '暂无' }}</view>
            </view>

            <!-- 风险分析 -->
            <view class="content-block" v-if="report.riskAnalysis">
              <view class="content-label">
                <wd-icon name="info" :size="px2rpx(14)" color="#FF9F43" />
                <text>风险分析</text>
              </view>
              <view class="content-value pre-wrap">{{ report.riskAnalysis }}</view>
            </view>

            <!-- 下周工作计划 -->
            <view class="content-block" v-if="report.nextPlan">
              <view class="content-label">
                <wd-icon name="calendar" :size="px2rpx(14)" color="#FF9F43" />
                <text>下周工作计划</text>
              </view>
              <view class="content-value pre-wrap">{{ report.nextPlan }}</view>
            </view>
          </template>
        </view>

        <!-- 关联隐患 -->
        <view class="section">
          <view class="section-header">
            <wd-icon name="warning" :size="px2rpx(18)" color="#FF6B6B" />
            <text class="section-title">关联隐患（{{ hazards.length }}）</text>
          </view>
          <view v-if="hazards.length === 0" class="empty-state">
            <wd-icon name="warning" :size="px2rpx(40)" color="#D0D3E0" />
            <text class="empty-text">暂无关联隐患</text>
          </view>
          <view v-for="item in hazards" :key="item.id" class="hazard-item">
            <view class="hazard-top">
              <text class="hazard-no">{{ item.hazardNo || '—' }}</text>
              <view class="hazard-top-right">
                <text v-if="item.level" :class="['hazard-level', item.level === 2 ? 'major' : '']">
                  {{ hazardLevelText(item.level) }}
                </text>
                <view
                  v-if="item.status !== 2"
                  class="hazard-handle-btn"
                  @click="openHandleHazard(item)"
                >
                  处理
                </view>
              </view>
            </view>
            <view class="hazard-row">
              <wd-icon name="location" :size="px2rpx(12)" color="#A4B0BE" />
              <text>位置：{{ item.locationDesc || '—' }}</text>
            </view>
            <view class="hazard-row">
              <wd-icon name="edit" :size="px2rpx(12)" color="#A4B0BE" />
              <text>描述：{{ item.description || '—' }}</text>
            </view>
            <view class="hazard-row">
              <wd-icon name="circle" :size="px2rpx(12)" color="#A4B0BE" />
              <text>
                状态：{{ hazardStatusText(item.status) }}
                <text v-if="item.planDeadline">· 计划截止 {{ item.planDeadline }}</text>
              </text>
            </view>
            <view v-if="item.rectifyUserName" class="hazard-row">
              <wd-icon name="user" :size="px2rpx(12)" color="#A4B0BE" />
              <text>整改人：{{ item.rectifyUserName }}</text>
            </view>
            <view v-if="item.rectifyMeasure" class="hazard-row">
              <wd-icon name="notes" :size="px2rpx(12)" color="#A4B0BE" />
              <text>整改措施：{{ item.rectifyMeasure }}</text>
            </view>
          </view>
        </view>

        <!-- 维保监督 -->
        <view class="section">
          <view class="section-header">
            <wd-icon name="check-circle" :size="px2rpx(18)" color="#2ED573" />
            <text class="section-title">维保监督（{{ maintainSupervises.length }}）</text>
          </view>
          <view v-if="maintainSupervises.length === 0" class="empty-state">
            <wd-icon name="check-circle" :size="px2rpx(40)" color="#D0D3E0" />
            <text class="empty-text">暂无维保监督记录</text>
          </view>
          <view
            v-for="(item, index) in maintainSupervises"
            :key="item.id ?? index"
            class="supervise-item"
          >
            <view v-if="item.elevatorName" class="supervise-row">
              <wd-icon name="home-o" :size="px2rpx(12)" color="#A4B0BE" />
              <text>电梯：{{ item.elevatorName }}</text>
            </view>
            <view v-if="item.superviseDate" class="supervise-row">
              <wd-icon name="calendar" :size="px2rpx(12)" color="#A4B0BE" />
              <text>日期：{{ item.superviseDate }}</text>
            </view>
            <view v-if="item.superviseUserName" class="supervise-row">
              <wd-icon name="user" :size="px2rpx(12)" color="#A4B0BE" />
              <text>监督人：{{ item.superviseUserName }}</text>
            </view>
            <view v-if="item.content" class="supervise-row">
              <wd-icon name="notes" :size="px2rpx(12)" color="#A4B0BE" />
              <text>内容：{{ item.content }}</text>
            </view>
            <view v-if="item.remark" class="supervise-row">
              <wd-icon name="edit" :size="px2rpx(12)" color="#A4B0BE" />
              <text>备注：{{ item.remark }}</text>
            </view>
          </view>
        </view>

        <!-- 签字确认 -->
        <view v-if="report.directorSignUrl || report.principalSignUrl" class="section">
          <view class="section-header">
            <wd-icon name="edit" :size="px2rpx(18)" color="#FF9F43" />
            <text class="section-title">签字确认</text>
          </view>
          <view v-if="report.directorSignUrl" class="sign-block">
            <text class="sign-label">安全总监签字</text>
            <image
              :src="resolveSignUrl(report.directorSignUrl)"
              mode="aspectFit"
              class="sign-img"
            />
          </view>
        </view>
      </template>

      <wd-status-tip v-else type="content" tip="报告不存在或已删除" />
    </view>
    <view v-if="report && report.status === 0 && !isEditing" class="submit-footer">
      <view class="submit-btn" @click="handleSubmitReport">
        <wd-icon name="send" :size="px2rpx(18)" color="white" />
        <text>提交报告</text>
      </view>
    </view>
    <view v-if="signaturePopupVisible" class="popup-mask" @click.stop="cancelSignature">
      <view class="popup-content" @click.stop>
        <text class="popup-title">安全总监签名</text>
        <JpSignature
          ref="signatureRef"
          canvasId="directorSignCanvas"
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

    <!-- 隐患处理弹窗 -->
    <view v-if="handlePopupVisible" class="popup-mask" @click.stop="closeHandleHazard">
      <view class="popup-content handle-popup" @click.stop>
        <text class="popup-title">隐患处理</text>
        <view v-if="handlingHazard" class="handle-hazard-info">
          {{ handlingHazard.hazardNo || '—' }} · {{ handlingHazard.locationDesc || '—' }}
        </view>

        <view class="handle-form">
          <view class="handle-field">
            <text class="handle-label">处理状态</text>
            <view class="status-options">
              <view
                v-for="opt in WEEKLY_HAZARD_STATUS_OPTIONS"
                :key="opt.value"
                :class="['status-option', handleForm.status === opt.value ? 'active' : '']"
                @click="handleForm.status = opt.value"
              >
                {{ opt.label }}
              </view>
            </view>
          </view>

          <view class="handle-field">
            <text class="handle-label">整改责任人</text>
            <input
              v-model="handleForm.rectifyUserName"
              class="handle-input"
              placeholder="请输入整改责任人姓名"
            />
          </view>

          <view class="handle-field">
            <text class="handle-label">计划整改截止</text>
            <picker mode="date" :value="handleForm.planDeadline" @change="onPlanDeadlineChange">
              <view class="handle-picker">
                <text :class="handleForm.planDeadline ? '' : 'placeholder'">
                  {{ handleForm.planDeadline || '请选择截止日期' }}
                </text>
                <text
                  v-if="handleForm.planDeadline"
                  class="clear-date"
                  @click.stop="handleForm.planDeadline = ''"
                >
                  清空
                </text>
              </view>
            </picker>
          </view>

          <view class="handle-field">
            <text class="handle-label">
              整改措施
              <text v-if="handleForm.status === 2" class="required">*</text>
            </text>
            <textarea
              v-model="handleForm.rectifyMeasure"
              class="handle-textarea"
              placeholder="闭环时建议填写整改措施"
              maxlength="500"
              :auto-height="true"
            />
          </view>
        </view>

        <view class="popup-actions">
          <view class="btn-cancel" @click="closeHandleHazard">取消</view>
          <view class="btn-save" :class="{ loading: handleLoading }" @click="submitHandleHazard">
            <text>{{ handleLoading ? '提交中...' : '确认提交' }}</text>
          </view>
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
  postWeeklyInspectionDetail,
  postWeeklyInspectionHandleHazard,
  postWeeklyInspectionSave,
  postWeeklyInspectionSubmit,
} from '@/service/safety/weekly-inspection'
import type {
  IWeeklyMaintainSupervise,
  IWeeklyReportDetail,
  IWeeklyReportHazard,
  WeeklyHazardLevel,
  WeeklyHazardStatus,
  WeeklyReportStatus,
} from '@/service/safety/type'
import {
  WEEKLY_HAZARD_LEVEL_TEXT,
  WEEKLY_HAZARD_STATUS_OPTIONS,
  WEEKLY_HAZARD_STATUS_TEXT,
  WEEKLY_REPORT_STATUS_TEXT,
} from '@/service/safety/type'
import { onLoad } from '@dcloudio/uni-app'

import { maintenanceImgUploadApi } from '@/common/api'

import { useUserStore } from '@/store'

const loading = ref(false)
const reportId = ref(0)
const report = ref<IWeeklyReportDetail | null>(null)
const hazards = ref<IWeeklyReportHazard[]>([])
const maintainSupervises = ref<IWeeklyMaintainSupervise[]>([])

// ==================== 签名相关 ====================
const signatureRef = ref<InstanceType<typeof JpSignature> | null>(null)
const signatureValue = ref('')
const signatureImg = ref('')
const signatureServerUrl = ref('')
const signaturePopupVisible = ref(false)
const isSignatureFocused = ref(false)

// canvas 尺寸
const canvasWidth = ref(0)
const canvasHeight = ref(0)

// 签名弹窗打开
const openSignaturePopup = () => {
  signaturePopupVisible.value = true
  isSignatureFocused.value = true
  // 延迟初始化 canvas
  setTimeout(() => {
    if (signatureRef.value) {
      // 确保 canvas 已渲染
    }
  }, 300)
}

// 取消签名
const cancelSignature = () => {
  signaturePopupVisible.value = false
  isSignatureFocused.value = false
  signatureRef.value?.clear()
}

// 撤销签名
const undoSignature = () => {
  signatureRef.value?.undo()
}

// 确认签名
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
        isSignatureFocused.value = false
        uni.showToast({ title: '签名保存成功', icon: 'success' })
        // 签名完成后继续执行提交流程
        continueSubmitAfterSignature()
      } else {
        uni.showToast({ title: '签名图片生成失败', icon: 'none' })
      }
    },
    fail: () => uni.showToast({ title: '保存签名失败', icon: 'none' }),
  })
}

// 上传签名图片
const uploadSignature = async (): Promise<string> => {
  // 如果已经有服务端URL，直接返回
  if (signatureServerUrl.value) return signatureServerUrl.value
  // 获取本地签名图片路径
  const tempPath = signatureValue.value || signatureImg.value
  if (!tempPath) throw new Error('请先完成签名')
  // 上传图片到服务器
  const uploadedUrl = await uploadImage(tempPath)
  // 保存服务器返回的URL
  signatureServerUrl.value = uploadedUrl
  return uploadedUrl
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
          if (imgUrl) {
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

// ==================== 编辑状态 ====================
const isEditing = ref(false)
const editLoading = ref(false)
const editForm = reactive({
  summary: '',
  nextPlan: '',
})
const riskItems = reactive({
  highFreq: '',
  mainRisk: '',
  maintainIssue: '',
})

const submitTimeText = computed(() => {
  if (!report.value?.submitTime) return ''
  return dayjs(report.value.submitTime * 1000).format('YYYY-MM-DD HH:mm')
})

const resolveSignUrl = (raw?: string) => {
  const s = raw?.trim()
  if (!s) return ''
  if (/^https?:\/\//i.test(s)) return s
  const base = getServerOriginUrl()
  return s.startsWith('/') ? `${base}${s}` : `${base}/${s}`
}

const statusClass = (status: WeeklyReportStatus) => {
  if (status === 1) return 'submitted'
  if (status === 2) return 'archived'
  return 'draft'
}

const hazardLevelText = (level?: WeeklyHazardLevel) => {
  if (!level) return '—'
  return WEEKLY_HAZARD_LEVEL_TEXT[level] || '—'
}

const hazardStatusText = (status?: WeeklyHazardStatus) => {
  if (status === undefined || status === null) return '—'
  return WEEKLY_HAZARD_STATUS_TEXT[status] ?? '—'
}

// ==================== 编辑方法 ====================
const parseRiskAnalysis = (riskText: string) => {
  if (!riskText) {
    riskItems.highFreq = ''
    riskItems.mainRisk = ''
    riskItems.maintainIssue = ''
    return
  }
  const lines = riskText.split('\n').filter((line) => line.trim())
  lines.forEach((line: string) => {
    if (line.includes('高频问题')) {
      riskItems.highFreq = line.replace(/^\d+\.\s*高频问题：/, '').trim()
    } else if (line.includes('主要风险点')) {
      riskItems.mainRisk = line.replace(/^\d+\.\s*主要风险点：/, '').trim()
    } else if (line.includes('维保单位存在问题')) {
      riskItems.maintainIssue = line.replace(/^\d+\.\s*维保单位存在问题：/, '').trim()
    }
  })
}

const combineRiskAnalysis = () => {
  const lines = [
    `1. 高频问题：${riskItems.highFreq || '_______________'}`,
    `2. 主要风险点：${riskItems.mainRisk || '_______________'}`,
    `3. 维保单位存在问题：${riskItems.maintainIssue || '_______________'}`,
  ]
  return lines.join('\n')
}

const handleEdit = () => {
  if (!report.value) return
  editForm.summary = report.value.summary || ''
  editForm.nextPlan = report.value.nextPlan || ''
  parseRiskAnalysis(report.value.riskAnalysis || '')
  isEditing.value = true
}

const handleCancelEdit = () => {
  isEditing.value = false
  editForm.summary = ''
  editForm.nextPlan = ''
  riskItems.highFreq = ''
  riskItems.mainRisk = ''
  riskItems.maintainIssue = ''
}

const handleSaveEdit = async () => {
  if (!report.value) return
  if (!editForm.summary.trim()) {
    uni.showToast({ title: '请填写本周小结', icon: 'none' })
    return
  }

  const riskAnalysis = combineRiskAnalysis()
  const saveData = {
    id: report.value.id,
    summary: editForm.summary.trim(),
    risk_analysis: riskAnalysis,
    next_plan: editForm.nextPlan.trim(),
  }

  editLoading.value = true
  try {
    const res = await postWeeklyInspectionSave(saveData)
    // 更新本地数据
    if (report.value) {
      report.value.summary = saveData.summary
      report.value.riskAnalysis = saveData.risk_analysis
      report.value.nextPlan = saveData.next_plan
    }

    uni.showToast({ title: '保存成功', icon: 'success' })
    isEditing.value = false
  } catch (error) {
    uni.showToast({ title: '保存失败，请重试', icon: 'none' })
  } finally {
    editLoading.value = false
  }
}

const submitting = ref(false)

const handleSubmitReport = async () => {
  if (!report.value) return
  // 只打开签名弹窗
  openSignaturePopup()
}

const continueSubmitAfterSignature = async () => {
  if (!report.value) return

  try {
    const directorSignUrl = await uploadSignature()
    const saveData = {
      id: report.value.id,
      director_sign_url: directorSignUrl,
    }
    console.log('saveData', saveData)

    await postWeeklyInspectionSave(saveData)

    // 签名保存成功后，才弹出提交确认弹窗
    uni.showModal({
      title: '提交报告',
      content: '提交后报告将无法修改，是否确认提交？',
      confirmText: '确定提交',
      cancelText: '取消',
      success: async (modalRes) => {
        if (modalRes.confirm) {
          submitting.value = true
          try {
            const result = await postWeeklyInspectionSubmit({ id: report.value.id })
            if (result) {
              uni.showToast({ title: '提交成功', icon: 'success' })
              await loadDetail()
              setTimeout(() => {
                uni.navigateBack()
              }, 1500)
            } else {
              uni.showToast({ title: '提交失败', icon: 'none' })
            }
          } catch (error: any) {
            console.error('提交失败:', error)
            uni.showToast({ title: error?.message || '提交失败，请重试', icon: 'none' })
          } finally {
            submitting.value = false
          }
        }
      },
    })
  } catch (error) {
    uni.showToast({ title: '签名保存失败，请重试', icon: 'none' })
  }
}

const loadDetail = async () => {
  if (!reportId.value) return
  loading.value = true
  try {
    const res = await postWeeklyInspectionDetail({ id: reportId.value })
    report.value = res.report || null
    hazards.value = res.hazards || []
    maintainSupervises.value = res.maintainSupervises || []
    isEditing.value = false
  } catch {
    report.value = null
    hazards.value = []
    maintainSupervises.value = []
  } finally {
    loading.value = false
  }
}

const handleBack = () => uni.navigateBack()

// ==================== 隐患处理 ====================
const handlePopupVisible = ref(false)
const handleLoading = ref(false)
const handlingHazard = ref<IWeeklyReportHazard | null>(null)
const handleForm = reactive({
  status: 0 as WeeklyHazardStatus,
  rectifyUserName: '',
  planDeadline: '',
  rectifyMeasure: '',
})

const openHandleHazard = (item: IWeeklyReportHazard) => {
  handlingHazard.value = item
  handleForm.status = (item.status ?? 0) as WeeklyHazardStatus
  handleForm.rectifyUserName = item.rectifyUserName || ''
  handleForm.planDeadline = item.planDeadline || ''
  handleForm.rectifyMeasure = item.rectifyMeasure || ''
  handlePopupVisible.value = true
}

const closeHandleHazard = () => {
  if (handleLoading.value) return
  handlePopupVisible.value = false
  handlingHazard.value = null
}

const onPlanDeadlineChange = (e: { detail: { value: string } }) => {
  handleForm.planDeadline = e.detail.value || ''
}

const submitHandleHazard = async () => {
  if (!handlingHazard.value) return
  if (handleForm.status === 2 && !handleForm.rectifyMeasure.trim()) {
    uni.showToast({ title: '闭环时请填写整改措施', icon: 'none' })
    return
  }

  handleLoading.value = true
  try {
    const res = await postWeeklyInspectionHandleHazard({
      id: handlingHazard.value.id,
      status: handleForm.status,
      rectify_user_name: handleForm.rectifyUserName.trim(),
      plan_deadline: handleForm.planDeadline,
      rectify_measure: handleForm.rectifyMeasure.trim(),
    })

    const target = hazards.value.find((h) => h.id === handlingHazard.value!.id)
    if (target) {
      target.status = (res?.status ?? handleForm.status) as WeeklyHazardStatus
      target.rectifyUserName = handleForm.rectifyUserName.trim()
      target.planDeadline = handleForm.planDeadline || null
      target.rectifyMeasure = handleForm.rectifyMeasure.trim()
      if (res?.hazard_id != null) target.hazardId = res.hazard_id
    }

    uni.showToast({ title: res?.msg || res?.content || '处理成功', icon: 'success' })
    handlePopupVisible.value = false
    handlingHazard.value = null
  } catch (error: any) {
    uni.showToast({ title: error?.message || '处理失败，请重试', icon: 'none' })
  } finally {
    handleLoading.value = false
  }
}

onLoad((options) => {
  reportId.value = Number(options?.id)
  loadDetail()
})
</script>

<style lang="scss" scoped>
$primary: #ff9f43;
$primary-light: #fff3e0;
$green: #2ed573;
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
    letter-spacing: 0.5px;
    opacity: 0.9;
  }
}

.scroll-box {
  flex: 1;
  padding: $rpx-16;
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
        flex-shrink: 0;
        width: $rpx-6;
        height: $rpx-6;
        border-radius: 50%;
      }

      &.draft {
        color: $primary;
        background: rgba(255, 159, 67, 0.1);
        .status-dot {
          background: $primary;
        }
      }

      &.submitted {
        color: $green;
        background: rgba(46, 213, 115, 0.1);
        .status-dot {
          background: $green;
        }
      }

      &.archived {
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
        color: $primary;
      }
      &.stopped {
        color: $red;
      }
    }
  }
}

.hazard-summary {
  display: flex;
  gap: $rpx-6;
  align-items: center;
  padding: $rpx-10 $rpx-12;
  margin-top: $rpx-12;
  color: $red;
  background: rgba(255, 107, 107, 0.06);
  border-left: 3px solid $red;
  border-radius: $rpx-8;
  @extend %font-size-sm;
}

// ===== 可编辑区域 =====
.editable-section {
  padding: $rpx-16;
  margin-bottom: $rpx-12;
  background: $color-white;
  border: 2px dashed $gray-60;
  border-radius: $rpx-16;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  transition: all 0.3s;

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
        font-weight: 500;
        color: $primary;
        background: $primary-light;
        border-radius: $rpx-20;
      }

      .editing-badge {
        @extend %font-size-xs;
        padding: $rpx-2 $rpx-10;
        font-weight: 500;
        color: $primary;
        background: rgba(255, 159, 67, 0.2);
        border-radius: $rpx-20;
        animation: pulse 1.5s ease-in-out infinite;
      }
    }

    .edit-btn {
      display: flex;
      gap: $rpx-4;
      align-items: center;
      padding: $rpx-6 $rpx-16;
      font-size: $rpx-12;
      font-weight: 500;
      color: $primary;
      border: 1px solid $primary;
      border-radius: $rpx-20;
      transition: all 0.2s;

      &:active {
        background: $primary-light;
        transform: scale(0.95);
      }
    }
  }
}

// ===== 内容块 =====
.content-block {
  padding: $rpx-10 0;

  & + & {
    border-top: 1px solid $gray-60;
  }

  .content-label {
    display: flex;
    gap: $rpx-6;
    align-items: center;
    margin-bottom: $rpx-6;
    font-weight: 600;
    color: $gray-80;
    @extend %font-size-sm;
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
}

// ===== 表单样式 =====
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

    .form-count {
      margin-left: auto;
      @extend %font-size-xs;
      color: $gray-70;
    }
  }

  .form-textarea {
    width: 100%;
    min-height: 100rpx;
    padding: $rpx-12 $rpx-14;
    font-size: $rpx-14;
    color: $gray-90;
    resize: none;
    background: $color-white;
    border: 1px solid $gray-60;
    border-radius: $rpx-10;
    transition: all 0.2s;

    &:focus {
      border-color: $primary;
      outline: none;
      box-shadow: 0 0 0 3px rgba(255, 159, 67, 0.15);
    }
  }

  .risk-items {
    padding: $rpx-10 $rpx-14;
    background: $gray-50;
    border-radius: $rpx-10;

    .risk-item {
      display: flex;
      gap: $rpx-8;
      align-items: center;
      padding: $rpx-12 0;

      & + & {
        border-top: 1px solid $gray-60;
      }

      .risk-label {
        @extend %font-size-xs;
        min-width: 130rpx;
        font-weight: 500;
        color: $gray-80;
        white-space: nowrap;
      }

      .risk-input {
        flex: 1;
        padding: $rpx-6 $rpx-10;
        font-size: $rpx-12;
        color: $gray-90;
        background: transparent;
        border: none;
        border-bottom: 1px solid $gray-60;
        outline: none;
        transition: border-color 0.2s;

        &:focus {
          border-color: $primary;
        }

        &::placeholder {
          font-size: 160px;
          color: $gray-70;
        }
      }
    }
  }

  .risk-tip {
    padding: $rpx-8 $rpx-12;
    margin-top: $rpx-8;
    line-height: 1.5;
    color: $gray-70;
    background: $gray-50;
    border-radius: $rpx-8;
    @extend %font-size-xs;
  }
}

.form-actions {
  display: flex;
  gap: $rpx-12;
  justify-content: flex-end;
  padding-top: $rpx-12;
  border-top: 1px solid $gray-60;

  .btn-cancel {
    padding: $rpx-10 $rpx-32;
    font-size: $rpx-14;
    font-weight: 500;
    color: $gray-70;
    text-align: center;
    background: $gray-50;
    border-radius: $rpx-20;
    transition: all 0.2s;

    &:active {
      transform: scale(0.95);
    }
  }

  .btn-save {
    display: flex;
    gap: $rpx-6;
    align-items: center;
    padding: $rpx-10 $rpx-32;
    font-size: $rpx-14;
    font-weight: 500;
    color: $color-white;
    text-align: center;
    background: $primary;
    border-radius: $rpx-20;
    transition: all 0.2s;

    &:active {
      transform: scale(0.95);
    }

    &.loading {
      pointer-events: none;
      opacity: 0.7;
    }
  }
}

// ===== 空状态样式 =====
.empty-state {
  display: flex;
  flex-direction: column;
  gap: $rpx-12;
  align-items: center;
  justify-content: center;
  padding: $rpx-40 $rpx-20;

  .empty-text {
    @extend %font-size-sm;
    color: $gray-70;
    text-align: center;
  }
}

.hazard-item,
.supervise-item {
  padding: $rpx-12 0;
  border-bottom: 1px solid $gray-60;

  &:last-child {
    padding-bottom: 0;
    border-bottom: none;
  }

  &:first-child {
    padding-top: 0;
  }

  .hazard-top {
    @extend %flex-between;
    gap: $rpx-8;
    margin-bottom: $rpx-8;

    .hazard-no {
      @extend %font-size-base;
      font-weight: 600;
      color: $gray-90;
    }

    .hazard-top-right {
      display: flex;
      flex-shrink: 0;
      gap: $rpx-8;
      align-items: center;
    }

    .hazard-level {
      flex-shrink: 0;
      padding: $rpx-2 $rpx-10;
      color: $primary;
      background: rgba(255, 159, 67, 0.1);
      border-radius: $rpx-10;
      @extend %font-size-xs;

      &.major {
        color: $red;
        background: rgba(255, 107, 107, 0.1);
      }
    }

    .hazard-handle-btn {
      @extend %font-size-xs;
      padding: $rpx-4 $rpx-12;
      font-weight: 500;
      color: $color-white;
      background: $primary;
      border-radius: $rpx-20;

      &:active {
        opacity: 0.85;
      }
    }
  }

  .hazard-row,
  .supervise-row {
    display: flex;
    gap: $rpx-6;
    align-items: flex-start;
    line-height: 1.6;
    color: $gray-70;
    @extend %font-size-sm;

    & + & {
      margin-top: $rpx-4;
    }
  }
}

.sign-block {
  & + & {
    margin-top: $rpx-16;
  }

  .sign-label {
    @extend %font-size-sm;
    display: block;
    margin-bottom: $rpx-8;
    font-weight: 500;
    color: $gray-70;
  }

  .sign-img {
    width: 100%;
    height: $rpx-120;
    background: $gray-50;
    border: 1px solid $gray-60;
    border-radius: $rpx-8;
  }
}

.text-block {
  @extend %font-size-sm;
  line-height: 1.8;
  color: $gray-80;
  white-space: pre-wrap;

  &.pre-wrap {
    word-break: break-all;
    white-space: pre-wrap;
  }
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

// ===== 底部提交按钮 =====
.submit-footer {
  padding: $rpx-16 0 $rpx-8;
  background: $gray-50;

  .submit-btn {
    display: flex;
    gap: $rpx-8;
    align-items: center;
    justify-content: center;
    padding: $rpx-14;
    font-size: $rpx-16;
    font-weight: 600;
    color: $color-white;
    background: $primary;
    border-radius: $rpx-12;
    box-shadow: 0 4px 16px rgba(255, 159, 67, 0.35);
    transition: all 0.2s;

    &:active {
      opacity: 0.85;
      transform: scale(0.96);
    }
  }
}

// ===== 签名弹窗 =====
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

// ===== 隐患处理弹窗 =====
.handle-popup {
  max-height: 80vh;
  overflow-y: auto;

  .handle-hazard-info {
    @extend %font-size-sm;
    padding: $rpx-10 $rpx-12;
    margin-bottom: $rpx-16;
    color: $gray-80;
    background: $gray-50;
    border-radius: $rpx-8;
  }

  .handle-form {
    display: flex;
    flex-direction: column;
    gap: $rpx-16;
  }

  .handle-field {
    .handle-label {
      @extend %font-size-sm;
      display: block;
      margin-bottom: $rpx-8;
      font-weight: 600;
      color: $gray-90;

      .required {
        color: $red;
      }
    }

    .handle-input,
    .handle-picker,
    .handle-textarea {
      box-sizing: border-box;
      width: 100%;
      font-size: $rpx-14;
      color: $gray-90;
      background: $color-white;
      border: 1px solid $gray-60;
      border-radius: $rpx-10;
    }

    .handle-input {
      height: 80rpx;
      min-height: 80rpx;
      padding: 0 $rpx-14;
      line-height: 80rpx;
    }

    .handle-picker {
      display: flex;
      align-items: center;
      justify-content: space-between;
      min-height: 80rpx;
      padding: 0 $rpx-14;
      line-height: 1.4;

      .placeholder {
        color: $gray-70;
      }

      .clear-date {
        @extend %font-size-xs;
        padding: $rpx-2 $rpx-8;
        color: $primary;
      }
    }

    .handle-textarea {
      min-height: 120rpx;
      padding: $rpx-12 $rpx-14;
      line-height: 1.5;
      resize: none;
    }
  }

  .status-options {
    display: flex;
    gap: $rpx-8;

    .status-option {
      flex: 1;
      padding: $rpx-10 0;
      color: $gray-80;
      text-align: center;
      background: $gray-50;
      border: 1px solid transparent;
      border-radius: $rpx-8;
      @extend %font-size-sm;

      &.active {
        font-weight: 600;
        color: $primary;
        background: $primary-light;
        border-color: $primary;
      }
    }
  }

  .popup-actions {
    gap: $rpx-12;
    padding-top: $rpx-16;
    margin-top: $rpx-20;
    border-top: 1px solid $gray-60;

    .btn-cancel,
    .btn-save {
      flex: 1;
      padding: $rpx-12 0;
      font-size: $rpx-14;
      font-weight: 500;
      text-align: center;
      border-radius: $rpx-20;
    }

    .btn-cancel {
      color: $gray-70;
      background: $gray-50;
    }

    .btn-save {
      color: $color-white;
      background: $primary;

      &.loading {
        pointer-events: none;
        opacity: 0.7;
      }
    }
  }
}
</style>
