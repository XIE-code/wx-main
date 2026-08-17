<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '电梯维修详情',
  },
}
</route>

<template>
  <wrapper paddingType="top" :backgroundColor="COLOR_SECONDARY">
    <!-- 顶部导航 -->
    <view class="header">
      <view class="header-nav">
        <wd-icon name="arrow-left" @click="handleClickBack" :size="px2rpx(24)" color="white" />
        <view class="title">{{ detailData.elevatorName }}维修详情</view>
      </view>
    </view>

    <!-- 内容区域 -->
    <view class="scroll-box">
      <view class="container">
        <!-- 基本信息 -->
        <view class="section-card">
          <view class="section-title">基本信息</view>
          <view class="info-item">
            <text class="info-label">电梯名称：</text>
            <text class="info-value">{{ detailData.elevatorName }}</text>
          </view>
          <view class="info-item">
            <text class="info-label">申请人名称：</text>
            <text class="info-value">{{ detailData.applyRealname || '' }}</text>
          </view>
          <view class="info-item">
            <text class="info-label">申请时间：</text>
            <text class="info-value">{{ formatTimestamp(detailData.updateTime) }}</text>
          </view>
          <view class="info-item">
            <text class="info-label">配件名称：</text>
            <text class="info-value">{{ detailData.partDesc || '' }}</text>
          </view>
          <!-- 现场附图 -->
          <view class="section-title">现场附图</view>
          <view class="img-list">
            <template v-if="detailData.partImg">
              <wd-img
                :src="getFullImageUrl(detailData.partImg)"
                :width="120"
                :height="120"
                radius="8"
                :enable-preview="true"
              />
            </template>
            <template v-else>
              <view class="no-image-placeholder">
                <wd-icon name="picture-outline" size="48" color="#ccc" />
                <text class="placeholder-text">暂无现场照片</text>
              </view>
            </template>
          </view>
          <!-- 申请原因 -->
          <view class="section-title">维修原因</view>
          <view class="textarea-bordered">
            <wd-textarea readonly v-model="detailData.faultDesc" />
          </view>
        </view>

        <view class="section-card status-section">
          <view class="status-header">
            <text class="status-title">当前状态</text>
            <view class="status-tag" :style="getStatusTagStyle()">
              <text class="status-tag-text">
                {{ detailData.statusText || getCurrentStatusText() }}
              </text>
            </view>
          </view>

          <!-- 状态详情卡片 -->
          <view class="status-detail-card" :class="getStatusDetailClass()">
            <view class="status-detail-icon">
              <wd-icon :name="getStatusIcon()" size="48" :color="getStatusIconColor()" />
            </view>
            <view class="status-detail-content">
              <text class="status-detail-title">{{ getCurrentStatusText() }}</text>
              <text class="status-detail-desc">{{ getStatusDescription() }}</text>
              <text v-if="detailData.updateTime" class="status-detail-time">
                <wd-icon name="time" size="20" color="#94a3b8" />
                更新时间：{{ formatTimestamp(detailData.updateTime) }}
              </text>
            </view>
          </view>
        </view>

        <!-- ========== 流转日志 ========== -->
        <view class="section-card log-section" v-if="flowLogs.length > 0">
          <view class="section-title">
            <text>流转日志</text>
            <text class="log-count">共 {{ flowLogs.length }} 条</text>
          </view>
          <view class="log-list">
            <view
              v-for="(log, index) in flowLogs"
              :key="log.id"
              class="log-item"
              :class="{ 'log-item-first': index === 0 }"
            >
              <view class="log-timeline">
                <view class="log-dot" :class="getLogDotClass(log.action)"></view>
                <view v-if="index < flowLogs.length - 1" class="log-line"></view>
              </view>

              <view class="log-content">
                <view class="log-header">
                  <text class="log-user">{{ log.realname }}</text>
                  <text class="log-time">{{ formatTimestamp(log.create_time) }}</text>
                </view>
                <view class="log-body">
                  <view class="log-action">
                    <text class="log-action-label">操作：</text>
                    <text class="log-action-value">{{ getActionText(log.action) }}</text>
                  </view>
                  <view class="log-status">
                    <text class="log-status-label">状态：</text>
                    <text class="log-status-value">
                      {{ getStatusLabel(log.prev_status) }}
                      <text class="log-arrow">→</text>
                      {{ getStatusLabel(log.next_status) }}
                    </text>
                  </view>
                  <view v-if="log.remark" class="log-remark">
                    <text class="log-remark-label">备注：</text>
                    <text class="log-remark-value">{{ log.remark }}</text>
                  </view>
                </view>
              </view>
            </view>
          </view>
        </view>

        <!-- ========== 交互操作区域 - 美化版 ========== -->
        <!-- 状态0：待小组长审核 -->
        <view class="section-card audit-section" v-if="currentStatus === 0">
          <view class="audit-header">
            <view class="audit-header-left">
              <view class="audit-icon audit-icon-blue">
                <wd-icon name="edit" size="28" color="#3b82f6" />
              </view>
              <text class="audit-title">审核操作</text>
            </view>
            <view class="audit-badge audit-badge-blue">待处理</view>
          </view>

          <view class="audit-body">
            <text class="audit-tip">请选择审核操作</text>
            <view class="audit-buttons">
              <view
                class="audit-btn audit-btn-agree"
                :class="{ 'audit-btn-active': auditType === 'agree' }"
                @click="selectAuditType('agree')"
              >
                <text class="audit-btn-text">✓ 同意</text>
              </view>
              <view
                class="audit-btn audit-btn-reject"
                :class="{ 'audit-btn-active': auditType === 'reject' }"
                @click="selectAuditType('reject')"
              >
                <text class="audit-btn-text">✗ 驳回</text>
              </view>
            </view>

            <view v-if="auditType === 'reject'" class="reject-input-wrapper">
              <view class="reject-input-header">
                <text class="reject-input-label">驳回原因</text>
                <text class="reject-input-required">*</text>
              </view>
              <wd-textarea
                v-model="rejectReason"
                placeholder="请输入驳回原因"
                :rows="3"
                class="reject-textarea"
              />
              <text v-if="rejectReasonError" class="reject-input-error">请输入驳回原因</text>
            </view>

            <wd-button
              type="success"
              class="audit-submit-btn"
              :disabled="isSubmitting"
              @click="handleLeaderAudit"
            >
              {{ isSubmitting ? '提交中...' : '提交审核' }}
            </wd-button>
          </view>
        </view>

        <!-- 状态2：待文员审核报价 -->
        <view class="section-card audit-section" v-if="currentStatus === 2">
          <view class="audit-header">
            <view class="audit-header-left">
              <view class="audit-icon audit-icon-purple">
                <wd-icon name="add-circle" size="28" color="#8b5cf6" />
              </view>
              <text class="audit-title">报价审核</text>
            </view>
            <view class="audit-badge audit-badge-purple">待报价</view>
          </view>

          <view class="audit-body">
            <!-- 请选择审批操作 -->
            <text class="audit-tip">请选择审批操作</text>
            <view class="audit-buttons">
              <view
                class="audit-btn audit-btn-agree"
                :class="{ 'audit-btn-active': auditType === 'agree' }"
                @click="selectAuditType('agree')"
              >
                <text class="audit-btn-text">✓ 同意报价</text>
              </view>
              <view
                class="audit-btn audit-btn-reject"
                :class="{ 'audit-btn-active': auditType === 'reject' }"
                @click="selectAuditType('reject')"
              >
                <text class="audit-btn-text">✗ 驳回申请</text>
              </view>
            </view>

            <!-- 同意报价 - 显示报价表单 -->
            <view v-if="auditType === 'agree'" class="quote-form">
              <!-- 是否涉及收费配件 - 使用和上面一样的样式 -->
              <text class="audit-tip" style="padding-top: 0">是否涉及收费配件</text>
              <view class="audit-buttons">
                <view
                  class="audit-btn audit-btn-agree"
                  :class="{ 'audit-btn-active': needFee === 0 }"
                  @click="needFee = 0"
                >
                  <text class="audit-btn-text">否</text>
                </view>
                <view
                  class="audit-btn audit-btn-reject"
                  :class="{ 'audit-btn-active': needFee === 1 }"
                  @click="needFee = 1"
                >
                  <text class="audit-btn-text">是</text>
                </view>
              </view>

              <view v-if="needFee === 1" class="quote-fee-form">
                <view class="form-item">
                  <text class="form-label">报价金额</text>
                  <wd-input v-model="quoteAmount" placeholder="请输入报价金额" />
                </view>
                <view class="form-item">
                  <text class="form-label">报价备注</text>
                  <wd-textarea v-model="quoteRemark" placeholder="请输入备注" :rows="2" />
                </view>
                <!-- 配件信息 -->
                <view class="form-item">
                  <view class="form-label-row">
                    <text class="form-label">配件信息</text>
                    <text class="add-part-btn" @click="addPart">+ 添加配件</text>
                  </view>
                  <view class="parts-list">
                    <view v-for="(item, idx) in parts" :key="idx" class="part-item">
                      <view class="part-item-header">
                        <text class="part-index">配件 #{{ idx + 1 }}</text>
                        <text class="remove-part" @click="removePart(idx)">✕ 删除</text>
                      </view>
                      <view class="part-item-body">
                        <view class="part-field">
                          <text class="part-field-label">名称</text>
                          <wd-input
                            v-model="item.part_name"
                            placeholder="请输入配件名称"
                            class="part-input"
                          />
                        </view>
                        <view class="part-field-group">
                          <view class="part-field part-field-half">
                            <text class="part-field-label">数量</text>
                            <wd-input-number
                              v-model="item.qty"
                              :min="1"
                              class="part-input-number"
                            />
                          </view>
                          <view class="part-field part-field-half">
                            <text class="part-field-label">单价(元)</text>
                            <wd-input-number
                              v-model="item.unit_price"
                              :min="0"
                              class="part-input-number"
                            />
                          </view>
                        </view>
                      </view>
                    </view>
                  </view>
                  <view v-if="parts.length === 0" class="parts-empty">
                    <wd-icon name="package" size="32" color="#ccc" />
                    <text class="parts-empty-text">暂无配件，点击上方添加</text>
                  </view>
                </view>
              </view>

              <!-- 提交报价按钮 - 增大宽度，居中，与上面有间距 -->
              <view class="submit-wrapper">
                <wd-button
                  type="success"
                  class="submit-btn"
                  :disabled="isSubmitting"
                  @click="handleSubmitQuote"
                >
                  {{ isSubmitting ? '提交中...' : '提交报价' }}
                </wd-button>
              </view>
            </view>

            <!-- 驳回 -->
            <view v-if="auditType === 'reject'" class="reject-input-wrapper">
              <view class="reject-input-header">
                <text class="reject-input-label">驳回原因</text>
                <text class="reject-input-required">*</text>
              </view>
              <wd-textarea
                v-model="rejectReason"
                placeholder="请输入驳回原因"
                :rows="3"
                class="reject-textarea"
              />
              <wd-button
                type="success"
                class="submit-btn"
                :disabled="isSubmitting"
                @click="handleClerkReject"
              >
                {{ isSubmitting ? '提交中...' : '确认驳回' }}
              </wd-button>
            </view>
          </view>
        </view>

        <!-- 状态4：已报价，待业主确认 -->
        <view class="section-card audit-section" v-if="currentStatus === 4">
          <view class="audit-header">
            <view class="audit-header-left">
              <view class="audit-icon audit-icon-orange">
                <wd-icon name="chat" size="28" color="#f59e0b" />
              </view>
              <text class="audit-title">业主确认</text>
            </view>
            <view class="audit-badge audit-badge-orange">待确认</view>
          </view>

          <view class="audit-body">
            <text class="audit-tip">业主报价确认</text>
            <view class="form-item">
              <text class="form-label">是否继续流程</text>
              <view class="radio-group">
                <view
                  class="radio-item"
                  :class="{ 'radio-active': continueFlag === 1 }"
                  @click="continueFlag = 1"
                >
                  <text>继续维修流程</text>
                </view>
                <view
                  class="radio-item"
                  :class="{ 'radio-active': continueFlag === 0 }"
                  @click="continueFlag = 0"
                >
                  <text>不继续（终止）</text>
                </view>
              </view>
            </view>
            <view class="form-item">
              <text class="form-label">业主确认意见</text>
              <wd-textarea v-model="ownerDecisionNote" placeholder="请输入业主确认意见" :rows="3" />
            </view>
            <wd-button
              type="success"
              class="submit-btn"
              :disabled="isSubmitting"
              @click="handleMaintainerDecision"
            >
              {{ isSubmitting ? '提交中...' : '确认提交' }}
            </wd-button>
          </view>
        </view>

        <!-- 状态6：配件到货确认 -->
        <view class="section-card audit-section" v-if="currentStatus === 6">
          <view class="audit-header">
            <view class="audit-header-left">
              <view class="audit-icon audit-icon-teal">
                <wd-icon name="shop" size="28" color="#14b8a6" />
              </view>
              <text class="audit-title">配件到货</text>
            </view>
            <view class="audit-badge audit-badge-teal">待确认</view>
          </view>

          <view class="audit-body text-center">
            <view class="icon-box-large">
              <wd-icon name="shop" size="28" color="#14b8a6" />
            </view>
            <text class="title-text">确认配件已到货</text>
            <text class="desc-text">确认后流程将自动进入下一环节</text>
            <wd-button
              type="success"
              class="submit-btn"
              :disabled="isSubmitting"
              @click="handlePartsArrived"
            >
              {{ isSubmitting ? '确认中...' : '确认配件已到货' }}
            </wd-button>
          </view>
        </view>

        <!-- 状态7：维保结案 -->
        <view class="section-card audit-section" v-if="currentStatus === 7">
          <view class="audit-header">
            <view class="audit-header-left">
              <view class="audit-icon audit-icon-purple">
                <wd-icon name="check" size="28" color="#8b5cf6" />
              </view>
              <text class="audit-title">维保结案</text>
            </view>
            <view class="audit-badge audit-badge-purple">待结案</view>
          </view>

          <view class="audit-body text-center">
            <view class="icon-box-large">
              <wd-icon name="check" size="48" color="#8b5cf6" />
            </view>
            <text class="title-text">确认安装完成并结案</text>
            <text class="desc-text">请确认配件已安装完成，提交后将结案</text>
            <view class="form-item text-left">
              <text class="form-label">结案备注</text>
              <wd-textarea v-model="closeRemark" placeholder="请输入结案备注（选填）" :rows="3" />
            </view>
            <wd-button
              type="success"
              class="submit-btn"
              :disabled="isSubmitting"
              @click="handleCompleteInstall"
            >
              {{ isSubmitting ? '提交中...' : '确认维保完成并结案' }}
            </wd-button>
          </view>
        </view>

        <!-- 已结案状态 -->
        <view class="section-card audit-section audit-completed" v-if="currentStatus === 8">
          <view class="audit-body text-center">
            <view class="icon-box-large icon-box-green">
              <wd-icon name="check-circle" size="48" color="#22c55e" />
            </view>
            <text class="title-text text-green">该维修单已结案</text>
            <text class="desc-text">流程已结束</text>
          </view>
        </view>

        <!-- 其他状态（无操作） -->
        <view
          class="section-card audit-section audit-idle"
          v-if="[1, 3, 5].includes(currentStatus)"
        >
          <view class="audit-body text-center">
            <view class="icon-box-large icon-box-gray">
              <wd-icon name="clock" size="48" color="#9ca3af" />
            </view>
            <text class="title-text text-gray">流程进行中</text>
            <text class="desc-text">请等待下一步操作</text>
          </view>
        </view>
      </view>
    </view>
  </wrapper>
</template>

<script lang="ts" setup>
import wrapper from '@/layouts/wrapper.vue'
import { px2rpx } from '@/utils/tools'
import { COLOR_SECONDARY } from '@/common/constant'
import { onLoad } from '@dcloudio/uni-app'
import dayjs from 'dayjs'
import { ref, computed } from 'vue'
import { getLiftReportDetail, getLiftReportGetLogs } from '@/pages-sub/service/lift/lift'
import {
  getRepairStatusMap,
  postRepairLeaderAudit,
  postRepairClerkQuote,
  postRepairClerkReject,
  postRepairMaintainerDecision,
  postRepairClerkPartsArrived,
  postRepairMaintainerCompleteInstall,
} from '@/pages-sub/service/repair/repair'
import type { ILiftReportDetailResponse } from '@/pages-sub/service/lift/type'
import { useUserStore } from '@/store/user'

const currentGroupId = ref('')
const id = ref('')

// ==================== 状态辅助方法 ====================
const getStatusDescription = () => {
  const status = currentStatus.value
  const descMap: Record<number, string> = {
    0: '等待小组长审核您的维修申请',
    1: '小组长已审核，等待文员处理',
    2: '文员正在审核报价，请耐心等待',
    3: '报价审核中，请等待',
    4: '请确认报价并决定是否继续维修',
    5: '等待配件到货确认',
    6: '配件已到货，等待安装确认',
    7: '等待维保人员确认安装完成并结案',
    8: '维修流程已结束',
  }
  return descMap[status] || '流程进行中，请等待下一步操作'
}

const getStatusIcon = () => {
  const status = currentStatus.value
  const iconMap: Record<number, string> = {
    0: 'edit',
    1: 'clock',
    2: 'add-circle',
    3: 'loading',
    4: 'chat',
    5: 'shop',
    6: 'shop',
    7: 'check',
    8: 'check-circle',
  }
  return iconMap[status] || 'clock'
}

const getStatusIconColor = () => {
  const status = currentStatus.value
  const colorMap: Record<number, string> = {
    0: '#3b82f6',
    1: '#8b5cf6',
    2: '#8b5cf6',
    3: '#f59e0b',
    4: '#f59e0b',
    5: '#14b8a6',
    6: '#14b8a6',
    7: '#22c55e',
    8: '#22c55e',
  }
  return colorMap[status] || '#94a3b8'
}

const getStatusDetailClass = () => {
  const status = currentStatus.value
  const classMap: Record<number, string> = {
    0: 'status-detail-blue',
    1: 'status-detail-purple',
    2: 'status-detail-purple',
    3: 'status-detail-orange',
    4: 'status-detail-orange',
    5: 'status-detail-teal',
    6: 'status-detail-teal',
    7: 'status-detail-green',
    8: 'status-detail-green',
  }
  return classMap[status] || 'status-detail-gray'
}

// ==================== 工具函数 ====================
const uploadBaseUrl = import.meta.env.VITE_IMG_BASEURL || ''

const getFullImageUrl = (url: string) => {
  if (!url) return ''
  if (url.startsWith('http://') || url.startsWith('https://')) return url
  const cleanUrl = url.startsWith('/') ? url : `/${url}`
  return `${uploadBaseUrl}${cleanUrl}`
}

const formatTimestamp = (timestamp: string | number | undefined) => {
  if (!timestamp) return ''
  return dayjs.unix(Number(timestamp)).format('YYYY-MM-DD HH:mm:ss')
}

// 统一显示Toast（仅用于失败提示）
const showToast = (title: string) => {
  uni.showToast({ title, icon: 'none' })
}

// 统一错误处理
const handleApiError = (error: any, defaultMsg: string = '操作失败') => {
  console.error('API调用失败:', error)
  showToast(error?.msg || error?.message || defaultMsg)
}

// ==================== 生命周期 ====================
onLoad((options) => {
  id.value = options.id || ''
  fetchDetail()
  fetchLogs()
  loadStatusMap()
})

// ==================== 状态栏配置 ====================
const statusList = ref<{ label: string; value: number }[]>([])
const currentStatus = ref(0)

const loadStatusMap = async () => {
  try {
    const res = await getRepairStatusMap()
    if (res?.list) {
      statusList.value = res.list.map((item: any) => ({
        label: item.label || item.statusText || item.name || `状态${item.status}`,
        value: item.status || item.value,
      }))
    }
  } catch (error) {
    console.error('获取状态映射失败:', error)
  }
}

const currentStepIndex = computed(() => {
  const index = statusList.value.findIndex((item) => item.value === currentStatus.value)
  return index >= 0 ? index : 0
})

const getCurrentStatusText = () => {
  if (detailData.value?.statusText) return detailData.value.statusText
  const item = statusList.value.find((i) => i.value === currentStatus.value)
  return item?.label || `状态${currentStatus.value}`
}

const getStatusTagStyle = () => {
  const status = currentStatus.value
  if (status === 1 || status === 3) return { backgroundColor: '#ef4444' }
  if (status === 8) return { backgroundColor: '#22c55e' }
  return { backgroundColor: '#3b82f6' }
}

// ==================== 流转日志配置 ====================
const flowLogs = ref<any[]>([])

const getStatusLabel = (status: number) => {
  const item = statusList.value.find((i) => i.value === status)
  return item?.label || `状态${status}`
}

const getActionText = (action: string) => {
  const actionMap: Record<string, string> = {
    apply: '提交申请',
    leader_pass: '小组长审核通过',
    leader_reject: '小组长驳回',
    clerk_pass: '文员审核通过',
    clerk_reject: '文员驳回',
    quote: '报价提交',
    owner_confirm: '业主确认',
    owner_reject: '业主驳回',
    parts_arrived: '配件到货确认',
    install_complete: '安装完成结案',
    close: '结案',
  }
  return actionMap[action] || action || '未知操作'
}

const getLogDotClass = (action: string) => {
  const dotMap: Record<string, string> = {
    apply: 'log-dot-blue',
    leader_pass: 'log-dot-green',
    leader_reject: 'log-dot-red',
    clerk_pass: 'log-dot-green',
    clerk_reject: 'log-dot-red',
    quote: 'log-dot-purple',
    owner_confirm: 'log-dot-green',
    owner_reject: 'log-dot-red',
    parts_arrived: 'log-dot-teal',
    install_complete: 'log-dot-green',
    close: 'log-dot-green',
  }
  return dotMap[action] || 'log-dot-gray'
}

// ==================== 交互操作配置 ====================
const isSubmitting = ref(false)
const auditType = ref('')
const rejectReason = ref('')
const rejectReasonError = ref(false)

// 报价相关
const needFee = ref(0)
const quoteAmount = ref('')
const quoteRemark = ref('')
const parts = ref<{ part_name: string; qty: number; unit_price: number }[]>([
  { part_name: '', qty: 1, unit_price: 0 },
])

// 业主确认
const continueFlag = ref(1)
const ownerDecisionNote = ref('')
const closeRemark = ref('')

const selectAuditType = (type: string) => {
  auditType.value = type
  if (type === 'agree') {
    rejectReason.value = ''
    rejectReasonError.value = false
  }
}

const addPart = () => parts.value.push({ part_name: '', qty: 1, unit_price: 0 })
const removePart = (index: number) => {
  if (parts.value.length > 1) parts.value.splice(index, 1)
}

// 通用刷新数据
const refreshData = async () => {
  await fetchDetail()
  await fetchLogs()
}

// ==================== 核心：通用提交处理 ====================
// 成功时不显示任何提示，只刷新数据；失败时显示错误信息
const handleSubmit = async (apiFn: Function, params: any, onSuccess?: () => void) => {
  try {
    isSubmitting.value = true
    const res = await apiFn(params)
    if (res === '' || res === null || res === undefined) {
      onSuccess?.()
      await refreshData()
    } else {
      // 失败：显示错误信息
      showToast(res?.msg || res?.message || '操作失败')
    }
  } catch (error: any) {
    console.error('API调用失败:', error)
    showToast(error?.msg || error?.message || '操作失败')
  } finally {
    isSubmitting.value = false
  }
}

// ==================== 各业务接口 ====================
// 1. 小组长审核
const handleLeaderAudit = async () => {
  if (!auditType.value) {
    showToast('请选择审核操作')
    return
  }
  if (auditType.value === 'reject' && !rejectReason.value.trim()) {
    rejectReasonError.value = true
    showToast('请输入驳回原因')
    return
  }

  const params = {
    id: Number(id.value),
    pass: auditType.value === 'agree' ? 1 : 0,
    reject_reason: auditType.value === 'reject' ? rejectReason.value : '',
  }

  await handleSubmit(postRepairLeaderAudit, params, () => {
    auditType.value = ''
    rejectReason.value = ''
    rejectReasonError.value = false
  })
}

// 2. 提交报价
const handleSubmitQuote = async () => {
  if (needFee.value === 1) {
    if (!quoteAmount.value.trim()) {
      showToast('请输入报价金额')
      return
    }
    const validParts = parts.value.filter(
      (item) => item.part_name && item.qty > 0 && item.unit_price >= 0,
    )
    if (validParts.length === 0) {
      showToast('请填写至少一个有效配件信息')
      return
    }
  }

  const params = {
    id: Number(id.value),
    need_fee: needFee.value,
    quote_amount: quoteAmount.value,
    quote_remark: quoteRemark.value,
    parts: parts.value,
  }

  await handleSubmit(postRepairClerkQuote, params, () => {
    needFee.value = 0
    quoteAmount.value = ''
    quoteRemark.value = ''
    parts.value = [{ part_name: '', qty: 1, unit_price: 0 }]
    auditType.value = ''
  })
}

// 3. 文员驳回
const handleClerkReject = async () => {
  if (!rejectReason.value.trim()) {
    showToast('请输入驳回原因')
    return
  }

  const params = {
    id: Number(id.value),
    reject_reason: rejectReason.value,
  }

  await handleSubmit(postRepairClerkReject, params, () => {
    rejectReason.value = ''
    auditType.value = ''
  })
}

// 4. 业主确认
const handleMaintainerDecision = async () => {
  const params = {
    id: Number(id.value),
    continue: continueFlag.value,
    owner_decision_note: ownerDecisionNote.value,
  }

  await handleSubmit(postRepairMaintainerDecision, params, () => {
    continueFlag.value = 1
    ownerDecisionNote.value = ''
  })
}

// 5. 配件到货确认
const handlePartsArrived = async () => {
  const params = { id: Number(id.value) }
  await handleSubmit(postRepairClerkPartsArrived, params)
}

// 6. 安装完成结案
const handleCompleteInstall = async () => {
  const params = {
    id: Number(id.value),
    close_remark: closeRemark.value,
  }

  await handleSubmit(postRepairMaintainerCompleteInstall, params, () => {
    closeRemark.value = ''
  })
}

// ==================== 数据加载 ====================
const detailData = ref<ILiftReportDetailResponse['data']>({
  id: 0,
  elevator_id: 0,
  user_id: 0,
  part_name: '',
  part_img: '',
  reason: '',
  status: 0,
  elevator_name: '',
  realname: '',
  total: 0,
  page: 0,
  limit: 0,
})

const fetchDetail = () =>
  getLiftReportDetail({ order_id: Number(id.value) }).then((res) => {
    detailData.value = res || {}
    currentGroupId.value = res.groupId || ''
    if (res.status !== undefined && res.status !== null) {
      currentStatus.value = res.status
    }
  })

const fetchLogs = () => {
  if (!id.value) return
  getLiftReportGetLogs({ order_id: Number(id.value) })
    .then((res) => {
      let logData = []
      if (res?.data?.list) logData = res.data.list
      else if (res?.list) logData = res.list
      else if (Array.isArray(res)) logData = res
      flowLogs.value =
        logData.length > 0
          ? logData.sort(
              (a: any, b: any) => (Number(a.create_time) || 0) - (Number(b.create_time) || 0),
            )
          : []
    })
    .catch((error) => {
      console.error('获取流转日志失败:', error)
      flowLogs.value = []
    })
}

const handleClickBack = () => uni.navigateBack()
</script>

<style lang="scss" scoped>
/* 顶部导航 */
.header {
  @extend %flex-column;
  gap: 10rpx;
  padding: 0 24rpx 10rpx;

  .header-nav {
    @extend %flex-center;
    gap: 16rpx;
    justify-content: flex-start;
    height: 82rpx;
    background: $color-secondary;

    .title {
      @extend %font-size-xl;
      color: $color-white;
      font-weight: 600;
    }
  }
}

/* 内容区滚动 */
.scroll-box {
  flex-grow: 1;

  .container {
    display: flex;
    flex-direction: column;
    gap: 24rpx;
    background: whitesmoke;
    padding: 24rpx;
    height: 100%;
  }
}

/* 分块卡片 */
.section-card {
  background-color: #fff;
  border-radius: 16rpx;
  box-shadow: 0 4rpx 8rpx rgba(0, 0, 0, 0.05);
  padding: 24rpx;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

/* 标题 */
.section-title {
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
  position: relative;
  padding-left: 16rpx;
  margin-bottom: 8rpx;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: 50%;
    transform: translateY(-50%);
    width: 8rpx;
    height: 8rpx;
    background-color: $color-secondary;
    border-radius: 2rpx;
  }

  .log-count {
    font-size: 22rpx;
    font-weight: 400;
    color: #999;
  }
}

/* 信息行 */
.info-item {
  display: flex;
  align-items: center;
  font-size: 26rpx;
  color: #444;
  line-height: 1.6;
}

.info-label {
  flex-shrink: 0;
  width: 160rpx;
  color: #888;
}

.info-value {
  flex-grow: 1;
  color: #222;
}

/* 图片列表 */
.img-list {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.no-image-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 210rpx;
  height: 210rpx;
  border: 2rpx dashed #dcdfe6;
  border-radius: 8rpx;
  background-color: #fafafa;
  color: #999;
  gap: 8rpx;
}

.placeholder-text {
  font-size: 24rpx;
  color: #999;
}

/* 文本域 */
wd-textarea {
  background-color: #fafafa;
  border-radius: 12rpx;
  border: 1rpx solid #eee;
  padding: 12rpx;
  color: #333;
}

.textarea-bordered {
  border: 1rpx solid #dcdfe6;
  border-radius: 4rpx;
  padding: 6rpx;
  background-color: #fff;
}

/* ========== 状态栏样式 - 简化版 ========== */
.status-section {
  .status-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16rpx;
    padding-bottom: 12rpx;
    border-bottom: 1rpx solid #f0f0f0;

    .status-title {
      font-size: 28rpx;
      font-weight: 600;
      color: #333;
    }

    .status-tag {
      padding: 6rpx 20rpx;
      border-radius: 20rpx;
      font-size: 22rpx;
      font-weight: 500;
      display: flex;
      align-items: center;
      justify-content: center;

      .status-tag-text {
        color: #ffffff;
        white-space: nowrap;
      }
    }
  }

  /* 状态详情卡片 */
  .status-detail-card {
    display: flex;
    align-items: center;
    gap: 24rpx;
    padding: 24rpx 28rpx;
    border-radius: 16rpx;
    background: #f8fafc;
    border: 1rpx solid #e2e8f0;
    transition: all 0.3s ease;

    &.status-detail-blue {
      background: linear-gradient(135deg, #eff6ff, #dbeafe);
      border-color: #93c5fd;
    }
    &.status-detail-purple {
      background: linear-gradient(135deg, #f5f3ff, #ede9fe);
      border-color: #c4b5fd;
    }
    &.status-detail-orange {
      background: linear-gradient(135deg, #fffbeb, #fef3c7);
      border-color: #fcd34d;
    }
    &.status-detail-teal {
      background: linear-gradient(135deg, #f0fdfa, #ccfbf1);
      border-color: #5eead4;
    }
    &.status-detail-green {
      background: linear-gradient(135deg, #f0fdf4, #dcfce7);
      border-color: #86efac;
    }
    &.status-detail-gray {
      background: linear-gradient(135deg, #f8fafc, #f1f5f9);
      border-color: #e2e8f0;
    }

    .status-detail-icon {
      width: 88rpx;
      height: 88rpx;
      border-radius: 44rpx;
      background: rgba(255, 255, 255, 0.6);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
    }

    .status-detail-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 4rpx;

      .status-detail-title {
        font-size: 30rpx;
        font-weight: 700;
        color: #1e293b;
      }

      .status-detail-desc {
        font-size: 24rpx;
        color: #64748b;
        line-height: 1.5;
      }

      .status-detail-time {
        display: flex;
        align-items: center;
        gap: 6rpx;
        font-size: 22rpx;
        color: #94a3b8;
        margin-top: 4rpx;
      }
    }
  }
}

/* ========== 流转日志样式 ========== */
.log-section {
  .log-list {
    display: flex;
    flex-direction: column;
    padding: 8rpx 0;
  }

  .log-item {
    display: flex;
    padding: 16rpx 0;
    position: relative;

    &.log-item-first {
      padding-top: 0;
    }

    .log-timeline {
      display: flex;
      flex-direction: column;
      align-items: center;
      flex-shrink: 0;
      width: 60rpx;
      position: relative;

      .log-dot {
        width: 24rpx;
        height: 24rpx;
        border-radius: 50%;
        flex-shrink: 0;
        z-index: 2;
        border: 3rpx solid #fff;
        box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);

        &.log-dot-blue {
          background: #3b82f6;
        }
        &.log-dot-green {
          background: #22c55e;
        }
        &.log-dot-red {
          background: #ef4444;
        }
        &.log-dot-purple {
          background: #8b5cf6;
        }
        &.log-dot-teal {
          background: #14b8a6;
        }
        &.log-dot-gray {
          background: #9ca3af;
        }
      }

      .log-line {
        flex: 1;
        width: 2rpx;
        background: #e5e7eb;
        margin: 4rpx 0;
        min-height: 30rpx;
      }
    }

    .log-content {
      flex: 1;
      padding-left: 20rpx;
      min-width: 0;

      .log-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 8rpx;

        .log-user {
          font-size: 28rpx;
          font-weight: 600;
          color: #1f2937;
        }

        .log-time {
          font-size: 22rpx;
          color: #9ca3af;
        }
      }

      .log-body {
        background: #f8fafc;
        border-radius: 12rpx;
        padding: 16rpx 20rpx;
        border: 1rpx solid #f1f5f9;

        .log-action {
          display: flex;
          align-items: center;
          margin-bottom: 6rpx;

          .log-action-label {
            font-size: 24rpx;
            color: #9ca3af;
            flex-shrink: 0;
          }

          .log-action-value {
            font-size: 24rpx;
            color: #1f2937;
            font-weight: 500;
          }
        }

        .log-status {
          display: flex;
          align-items: center;
          margin-bottom: 6rpx;

          .log-status-label {
            font-size: 24rpx;
            color: #9ca3af;
            flex-shrink: 0;
          }

          .log-status-value {
            font-size: 24rpx;
            color: #4b5563;

            .log-arrow {
              margin: 0 8rpx;
              color: #d1d5db;
            }
          }
        }

        .log-remark {
          display: flex;
          align-items: flex-start;
          margin-top: 6rpx;
          padding-top: 6rpx;
          border-top: 1rpx dashed #e5e7eb;

          .log-remark-label {
            font-size: 24rpx;
            color: #9ca3af;
            flex-shrink: 0;
          }

          .log-remark-value {
            font-size: 24rpx;
            color: #6b7280;
            word-break: break-all;
          }
        }
      }
    }
  }
}

/* ========== 交互操作样式 - 美化版 ========== */
.audit-section {
  background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
  border: 1rpx solid #93c5fd;
  border-radius: 20rpx;
  padding: 0;
  overflow: hidden;
  box-shadow: 0 4rpx 20rpx rgba(59, 130, 246, 0.15);

  .audit-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 24rpx 28rpx 16rpx 28rpx;
    border-bottom: 1rpx solid rgba(147, 197, 253, 0.3);

    .audit-header-left {
      display: flex;
      align-items: center;
      gap: 16rpx;
    }

    .audit-icon {
      width: 56rpx;
      height: 56rpx;
      border-radius: 14rpx;
      display: flex;
      align-items: center;
      justify-content: center;

      &-blue {
        background: rgba(59, 130, 246, 0.15);
      }
      &-purple {
        background: rgba(139, 92, 246, 0.15);
      }
      &-orange {
        background: rgba(245, 158, 11, 0.15);
      }
      &-teal {
        background: rgba(20, 184, 166, 0.15);
      }
    }

    .audit-title {
      font-size: 30rpx;
      font-weight: 700;
      color: #1e293b;
    }

    .audit-badge {
      padding: 6rpx 20rpx;
      border-radius: 20rpx;
      font-size: 22rpx;
      font-weight: 600;

      &-blue {
        background: rgba(59, 130, 246, 0.15);
        color: #3b82f6;
      }
      &-purple {
        background: rgba(139, 92, 246, 0.15);
        color: #8b5cf6;
      }
      &-orange {
        background: rgba(245, 158, 11, 0.15);
        color: #f59e0b;
      }
      &-teal {
        background: rgba(20, 184, 166, 0.15);
        color: #14b8a6;
      }
    }
  }

  .audit-body {
    padding: 24rpx 28rpx 28rpx 28rpx;
    display: flex;
    flex-direction: column;
    gap: 20rpx;

    &.text-center {
      align-items: center;
      text-align: center;
    }

    .audit-tip {
      font-size: 28rpx;
      color: #1e293b;
      font-weight: 600;
      text-align: center;
      padding: 8rpx 0 4rpx 0;
    }
  }

  .audit-buttons {
    display: flex;
    gap: 16rpx;

    .audit-btn {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 22rpx 0;
      border-radius: 14rpx;
      border: 2rpx solid #e2e8f0;
      background: #ffffff;
      transition: all 0.3s ease;

      .audit-btn-text {
        font-size: 28rpx;
        font-weight: 600;
        color: #64748b;
      }

      &.audit-btn-agree {
        &.audit-btn-active {
          border-color: #22c55e;
          background: linear-gradient(135deg, #f0fdf4, #dcfce7);
          box-shadow: 0 4rpx 16rpx rgba(34, 197, 94, 0.2);

          .audit-btn-text {
            color: #16a34a;
          }
        }
      }

      &.audit-btn-reject {
        &.audit-btn-active {
          border-color: #ef4444;
          background: linear-gradient(135deg, #fef2f2, #fecaca);
          box-shadow: 0 4rpx 16rpx rgba(239, 68, 68, 0.2);

          .audit-btn-text {
            color: #dc2626;
          }
        }
      }
    }
  }

  .submit-btn {
    width: 100%;
    border-radius: 14rpx;
    height: 88rpx;
    font-size: 30rpx;
    font-weight: 600;
    box-shadow: 0 4rpx 16rpx rgba(59, 130, 246, 0.25);
  }
  // 提交按钮包装器 - 居中，增加上边距
  .submit-wrapper {
    display: flex;
    justify-content: center;
    padding-top: 20rpx;
    width: 100%;
  }

  .audit-submit-btn {
    width: 100%;
    border-radius: 14rpx;
    height: 88rpx;
    font-size: 30rpx;
    font-weight: 600;
    box-shadow: 0 4rpx 16rpx rgba(34, 197, 94, 0.25);
  }

  .form-item {
    display: flex;
    flex-direction: column;
    gap: 10rpx;

    .form-label {
      font-size: 26rpx;
      font-weight: 600;
      color: #1e293b;
    }
  }

  .text-left {
    text-align: left;
    width: 100%;
  }

  // 已结案和空闲状态
  &.audit-completed {
    background: linear-gradient(135deg, #f0fdf4, #dcfce7);
    border-color: #86efac;
    box-shadow: 0 4rpx 20rpx rgba(34, 197, 94, 0.15);
  }

  &.audit-idle {
    background: linear-gradient(135deg, #f8fafc, #f1f5f9);
    border-color: #e2e8f0;
    box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
  }

  .icon-box-large {
    width: 120rpx;
    height: 120rpx;
    border-radius: 60rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(59, 130, 246, 0.1);
    margin-bottom: 8rpx;

    &.icon-box-green {
      background: rgba(34, 197, 94, 0.15);
    }
    &.icon-box-gray {
      background: rgba(156, 163, 175, 0.1);
    }
  }

  .title-text {
    font-size: 32rpx;
    font-weight: 700;
    color: #1e293b;

    &.text-green {
      color: #22c55e;
    }
    &.text-gray {
      color: #94a3b8;
    }
  }

  .desc-text {
    font-size: 26rpx;
    color: #94a3b8;
  }

  // 原有样式保留
  .reject-input-wrapper {
    padding: 8rpx 0;

    .reject-input-header {
      display: flex;
      align-items: center;
      gap: 8rpx;
      margin-bottom: 12rpx;

      .reject-input-label {
        font-size: 26rpx;
        font-weight: 600;
        color: #1e293b;
      }

      .reject-input-required {
        font-size: 28rpx;
        color: #ef4444;
      }
    }

    .reject-textarea {
      :deep(.wd-textarea__inner) {
        min-height: 160rpx;
        border-radius: 10rpx;
        border-color: #e2e8f0;
        background: #ffffff;
      }
    }

    .reject-input-error {
      display: block;
      font-size: 24rpx;
      color: #ef4444;
      margin-top: 8rpx;
      padding-left: 4rpx;
    }
  }

  // 配件信息样式
  .form-label-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8rpx 0;

    .form-label {
      font-size: 28rpx;
      font-weight: 600;
      color: #1e293b;
    }

    .add-part-btn {
      font-size: 24rpx;
      color: #3b82f6;
      font-weight: 600;
      padding: 8rpx 24rpx;
      background: rgba(59, 130, 246, 0.1);
      border-radius: 20rpx;
      border: 1rpx solid rgba(59, 130, 246, 0.2);
    }
  }

  .parts-list {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
    max-height: 400rpx;
    overflow-y: auto;
  }

  .part-item {
    background: #f8fafc;
    border-radius: 12rpx;
    border: 1rpx solid #e2e8f0;
    padding: 16rpx;
    transition: all 0.3s ease;

    .part-item-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12rpx;
      padding-bottom: 8rpx;
      border-bottom: 1rpx dashed #e2e8f0;

      .part-index {
        font-size: 24rpx;
        font-weight: 600;
        color: #64748b;
      }

      .remove-part {
        font-size: 22rpx;
        color: #ef4444;
        padding: 4rpx 12rpx;
        border-radius: 12rpx;
        background: rgba(239, 68, 68, 0.08);
      }
    }

    .part-item-body {
      display: flex;
      flex-direction: column;
      gap: 12rpx;

      .part-field {
        display: flex;
        flex-direction: column;
        gap: 4rpx;

        .part-field-label {
          font-size: 22rpx;
          color: #94a3b8;
          font-weight: 500;
        }

        .part-input {
          :deep(.wd-input__inner) {
            height: 64rpx;
            border-radius: 8rpx;
            border-color: #e2e8f0;
            font-size: 26rpx;
            background: #ffffff;
          }
        }

        .part-input-number {
          :deep(.wd-input-number) {
            width: 100%;
          }
          :deep(.wd-input-number__inner) {
            height: 64rpx;
            border-radius: 8rpx;
            border-color: #e2e8f0;
            font-size: 26rpx;
            background: #ffffff;
          }
        }
      }

      .part-field-group {
        display: flex;
        gap: 16rpx;

        .part-field-half {
          flex: 1;
        }
      }
    }
  }

  .parts-empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 40rpx 0;
    gap: 12rpx;

    .parts-empty-text {
      font-size: 24rpx;
      color: #94a3b8;
    }
  }

  .radio-group {
    display: flex;
    gap: 12rpx;

    .radio-item {
      padding: 12rpx 28rpx;
      border-radius: 10rpx;
      border: 2rpx solid #e2e8f0;
      font-size: 24rpx;
      color: #64748b;
      background: #ffffff;
      transition: all 0.3s ease;

      &.radio-active {
        border-color: #3b82f6;
        background: #eff6ff;
        color: #3b82f6;
        box-shadow: 0 2rpx 8rpx rgba(59, 130, 246, 0.15);
      }
    }
  }

  .quote-fee-form {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
    padding: 20rpx;
    background: #ffffff;
    border-radius: 12rpx;
    border: 1rpx solid #e2e8f0;
  }

  .part-row {
    display: flex;
    align-items: center;
    gap: 8rpx;
    margin-top: 8rpx;

    .part-name {
      flex: 2;
    }
    .part-qty {
      flex: 0.8;
    }
    .part-price {
      flex: 1;
    }
    .remove-part {
      font-size: 32rpx;
      color: #ef4444;
      padding: 0 8rpx;
      font-weight: 700;
    }
  }
}
</style>
