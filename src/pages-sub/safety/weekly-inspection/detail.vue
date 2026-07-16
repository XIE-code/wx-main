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

    <view class="scroll-box">
      <wd-loading v-if="loading" />

      <template v-else-if="report">
        <view class="info-card">
          <view class="info-top">
            <text class="info-title">
              {{ report.villageName || '—' }} 第{{ report.weekNo }}周（{{ report.weekStart }} ~
              {{ report.weekEnd }}）
            </text>
            <text :class="['info-status', statusClass(report.status)]">
              {{ WEEKLY_REPORT_STATUS_TEXT[report.status] }}
            </text>
          </view>
          <view class="info-row">报告编号：{{ report.reportNo || '—' }}</view>
          <view v-if="submitTimeText" class="info-row">提交时间：{{ submitTimeText }}</view>
        </view>

        <view class="section">
          <text class="section-title">本周统计</text>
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
            未闭环隐患 {{ report.hazardTotal }} 条（重大 {{ report.majorHazardCount ?? 0 }} / 一般
            {{ report.generalHazardCount ?? 0 }}）
          </view>
        </view>

        <view v-if="report.summary" class="section">
          <text class="section-title">本周小结</text>
          <view class="text-block">{{ report.summary }}</view>
        </view>

        <view class="section">
          <text class="section-title">关联隐患（{{ hazards.length }}）</text>
          <wd-status-tip v-if="hazards.length === 0" type="content" tip="暂无关联隐患" />
          <view v-for="item in hazards" :key="item.id" class="hazard-item">
            <view class="hazard-top">
              <text class="hazard-no">{{ item.hazardNo || '—' }}</text>
              <text v-if="item.level" :class="['hazard-level', item.level === 2 ? 'major' : '']">
                {{ hazardLevelText(item.level) }}
              </text>
            </view>
            <view class="hazard-row">位置：{{ item.locationDesc || '—' }}</view>
            <view class="hazard-row">描述：{{ item.description || '—' }}</view>
            <view class="hazard-row">
              状态：{{ hazardStatusText(item.status) }}
              <text v-if="item.planDeadline">· 计划截止 {{ item.planDeadline }}</text>
            </view>
            <view v-if="item.rectifyUserName" class="hazard-row">
              整改人：{{ item.rectifyUserName }}
            </view>
          </view>
        </view>

        <view class="section">
          <text class="section-title">维保监督（{{ maintainSupervises.length }}）</text>
          <wd-status-tip
            v-if="maintainSupervises.length === 0"
            type="content"
            tip="暂无维保监督记录"
          />
          <view
            v-for="(item, index) in maintainSupervises"
            :key="item.id ?? index"
            class="supervise-item"
          >
            <view v-if="item.elevatorName" class="supervise-row">
              电梯：{{ item.elevatorName }}
            </view>
            <view v-if="item.superviseDate" class="supervise-row">
              日期：{{ item.superviseDate }}
            </view>
            <view v-if="item.superviseUserName" class="supervise-row">
              监督人：{{ item.superviseUserName }}
            </view>
            <view v-if="item.content" class="supervise-row">内容：{{ item.content }}</view>
            <view v-if="item.remark" class="supervise-row">备注：{{ item.remark }}</view>
          </view>
        </view>

        <view v-if="report.riskAnalysis" class="section">
          <text class="section-title">风险分析</text>
          <view class="text-block pre-wrap">{{ report.riskAnalysis }}</view>
        </view>

        <view v-if="report.nextPlan" class="section">
          <text class="section-title">下周工作计划</text>
          <view class="text-block pre-wrap">{{ report.nextPlan }}</view>
        </view>

        <view v-if="report.directorSignUrl || report.principalSignUrl" class="section">
          <text class="section-title">签字确认</text>
          <view v-if="report.directorSignUrl" class="sign-block">
            <text class="sign-label">安全总监签字</text>
            <image
              :src="resolveSignUrl(report.directorSignUrl)"
              mode="aspectFit"
              class="sign-img"
            />
          </view>
          <view v-if="report.principalSignUrl" class="sign-block">
            <text class="sign-label">主要负责人签字</text>
            <image
              :src="resolveSignUrl(report.principalSignUrl)"
              mode="aspectFit"
              class="sign-img"
            />
          </view>
        </view>
      </template>

      <wd-status-tip v-else type="content" tip="报告不存在或已删除" />
    </view>
  </wrapper>
</template>

<script lang="ts" setup>
import dayjs from 'dayjs'
import wrapper from '@/layouts/wrapper.vue'
import { px2rpx } from '@/utils/tools'
import { getServerOriginUrl } from '@/utils/index'
import { COLOR_SECONDARY } from '@/common/constant'
import { postWeeklyInspectionDetail } from '@/service/safety/weekly-inspection'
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
  WEEKLY_HAZARD_STATUS_TEXT,
  WEEKLY_REPORT_STATUS_TEXT,
} from '@/service/safety/type'
import { onLoad } from '@dcloudio/uni-app'

const loading = ref(false)
const reportId = ref(0)
const report = ref<IWeeklyReportDetail | null>(null)
const hazards = ref<IWeeklyReportHazard[]>([])
const maintainSupervises = ref<IWeeklyMaintainSupervise[]>([])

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
  if (status === 1) return 'done'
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

const loadDetail = async () => {
  if (!reportId.value) return
  loading.value = true
  try {
    const res = await postWeeklyInspectionDetail({ id: reportId.value })
    report.value = res.report || null
    hazards.value = res.hazards || []
    maintainSupervises.value = res.maintainSupervises || []
  } catch {
    report.value = null
    hazards.value = []
    maintainSupervises.value = []
  } finally {
    loading.value = false
  }
}

const handleBack = () => uni.navigateBack()

onLoad((options) => {
  reportId.value = Number(options?.id)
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

.info-top {
  @extend %flex-between;
  gap: $rpx-8;
  margin-bottom: $rpx-8;

  .info-title {
    flex: 1;
    @extend %font-size-base;
    font-weight: 600;
  }

  .info-status {
    flex-shrink: 0;
    @extend %font-size-sm;

    &.draft {
      color: $color-primary;
    }

    &.done {
      color: $color-green;
    }

    &.archived {
      color: $color-gray-90;
    }
  }
}

.info-row {
  @extend %font-size-sm;
  color: $color-gray-70;

  & + & {
    margin-top: $rpx-4;
  }
}

.section-title {
  @extend %font-size-base;
  display: block;
  margin-bottom: $rpx-12;
  font-weight: 600;
}

.stats-grid {
  display: flex;
  flex-wrap: wrap;
  gap: $rpx-12;

  .stat-item {
    @extend %flex-column;
    gap: $rpx-4;
    width: calc(50% - $rpx-6);

    .stat-label {
      @extend %font-size-sm;
      color: $color-gray-70;
    }

    .stat-value {
      @extend %font-size-lg;
      font-weight: 600;

      &.normal {
        color: $color-green;
      }

      &.hazard {
        color: $color-secondary;
      }

      &.stopped {
        color: $color-primary;
      }
    }
  }
}

.hazard-summary {
  @extend %font-size-sm;
  padding-top: $rpx-12;
  margin-top: $rpx-12;
  color: $color-secondary;
  border-top: $rpx-1 solid $color-border;
}

.text-block {
  @extend %font-size-sm;
  line-height: 1.6;
  color: $color-gray-90;
  white-space: pre-wrap;

  &.pre-wrap {
    white-space: pre-wrap;
  }
}

.hazard-item,
.supervise-item {
  padding: $rpx-12 0;
  border-bottom: $rpx-1 solid $color-border;

  &:last-child {
    border-bottom: none;
  }
}

.hazard-top {
  @extend %flex-between;
  gap: $rpx-8;
  margin-bottom: $rpx-4;

  .hazard-no {
    @extend %font-size-base;
    font-weight: 600;
  }

  .hazard-level {
    flex-shrink: 0;
    @extend %font-size-sm;
    color: $color-secondary;

    &.major {
      color: $color-primary;
    }
  }
}

.hazard-row,
.supervise-row {
  @extend %font-size-sm;
  color: $color-gray-70;

  & + & {
    margin-top: $rpx-4;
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
    color: $color-gray-70;
  }

  .sign-img {
    width: 100%;
    height: $rpx-120;
    background: #fafafa;
    border-radius: $rpx-4;
  }
}
</style>
