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
            <text class="info-value">{{ detailData.realname || '' }}</text>
          </view>
          <view class="info-item">
            <text class="info-label">申请时间：</text>
            <text class="info-value">{{ detailData.updateTime || '' }}</text>
          </view>
          <view class="info-item">
            <text class="info-label">配件名称：</text>
            <text class="info-value">{{ detailData.part_name || '' }}</text>
          </view>
          <!-- 现场附图 -->
          <view class="section-title">现场附图</view>
          <view class="img-list">
            <template v-if="detailData.partImg">
              <wd-img
                :src="`https://sharemarttech.com/${detailData.partImg}`"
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
            <wd-textarea readonly v-model="detailData.reason" />
          </view>
        </view>

        <!-- 状态 -->
        <view class="section-card" v-if="steps.length > 0">
          <view class="section-title">
            <view>审核流程</view>
          </view>
          <wd-steps :active="0" vertical dot>
            <wd-step
              v-for="(item, index) in steps"
              :key="index"
              :title="item.statusText"
              :description="`处理人：${item.realname || ''} 
              处理时间：${item.createTime || ''}`"
            />
          </wd-steps>

          <template v-if="isSameGroup">
            <view class="section-title">审核状态</view>
            <wd-radio-group v-model="detailData.status" inline shape="dot">
              <wd-radio :value="0">驳回</wd-radio>
              <wd-radio :value="1">通过</wd-radio>
            </wd-radio-group>
            <view v-if="detailData.status === 0" class="reject-reason-box">
              <view class="section-title">驳回原因</view>
              <view class="textarea-bordered">
                <wd-textarea v-model="rejectReason" placeholder="请输入驳回的原因"></wd-textarea>
              </view>
            </view>
            <wd-button type="error" @click="handleSubmit">提交</wd-button>
          </template>
        </view>
      </view>
    </view>
  </wrapper>
</template>

<script lang="ts" setup>
import wrapper from '@/layouts/wrapper.vue'
import { px2rpx } from '@/utils/tools'
import { COLOR_SECONDARY } from '@/common/constant'
// 获取路由参数
import { onLoad } from '@dcloudio/uni-app'
import { ref } from 'vue'
import {
  getLiftReportDetail,
  postLiftReportUpdate,
  getLiftReportGetLogs,
} from '@/pages-sub/service/lift/lift'
import type { ILiftReportDetailResponse } from '@/pages-sub/service/lift/type'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()
const currentGroupId = ref('')

const id = ref('')
onLoad((options) => {
  id.value = options.id || ''
  fetchDetail()
  fetchLogs()
})

const detailData = ref<ILiftReportDetailResponse['data']>({
  id: 0,
  elevator_id: 0,
  user_id: 0,
  part_name: '',
  part_img: '',
  reason: '',
  status: 1,
  elevator_name: '',
  realname: '',
  total: 0,
  page: 0,
  limit: 0,
})
const rejectReason = ref('') //驳回原因

const isSameGroup = ref(false)
const fetchDetail = () =>
  getLiftReportDetail({
    order_id: Number(id.value),
  }).then((res) => {
    detailData.value = res || {}
    currentGroupId.value = res.groupId || ''

    // 匹配用户所属分组
    const matched = userStore.userInfo.level.find((item) => item.groupId === currentGroupId.value)
    console.log('用户所属分组', !!matched, matched?.level)

    if (matched?.level > 1) {
      isSameGroup.value = true
      console.log('当前用户有权限', currentGroupId.value)
    }
  })

const steps = ref([])
const fetchLogs = () => {
  getLiftReportGetLogs({
    order_id: Number(id.value),
  }).then((res) => {
    console.log('获取审核日志', res)

    steps.value = res.map((item) => ({
      statusText: item.statusText || '无状态',
      realname: item.realname || '待处理', // 假设接口有description字段
      createTime: item.createTime || '', // 假设接口有description字段
    }))
  })
}

function handleSubmit() {
  // 判断是否是驳回状态
  if (detailData.value.status === 0 || detailData.value.status === 0) {
    if (!rejectReason.value.trim()) {
      uni.showToast({ title: '请输入驳回原因', icon: 'none' })
      return
    }
  }

  // 提交审核（更新）
  postLiftReportUpdate({
    order_id: Number(id.value),
    status: detailData.value.status,
    reject_reason: rejectReason.value,
  })
    .then((res) => {
      console.log('提交审核（更新）', res)
    })
    .catch((error) => {
      // 捕获权限错误并显示给用户
      // 显示权限错误弹窗
      uni.showModal({
        title: '权限错误',
        content: error.msg || error.message || '当前账号没有权限',
        showCancel: false,
        confirmText: '确定',
      })
    })
}

function handleClickBack() {
  uni.navigateBack()
}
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
/* 无图片占位符 */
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
  border: 1rpx solid #dcdfe6; /* 灰色边框 */
  border-radius: 4rpx;
  padding: 6rpx;
  background-color: #fff; /* 可选，让背景更明显 */
}
</style>
