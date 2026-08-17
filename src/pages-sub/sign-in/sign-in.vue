<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '签到打卡',
  },
}
</route>

<template>
  <page-meta :disable-scroll="popupVisible" />
  <wrapper paddingType="top" :backgroundColor="COLOR_SECONDARY" @click="blurSignature">
    <view class="header">
      <view class="header-nav">
        <wd-icon
          name="arrow-left"
          @click="handleClickBack"
          :size="px2rpx(24)"
          color="white"
        ></wd-icon>
        <view class="title">签到打卡</view>
      </view>
    </view>

    <!-- 内容区域 -->
    <view class="scroll-box">
      <view class="container">
        <view class="link-text" @click="goMonitor">
          电梯名称： {{ liftInfo.name }}
          <text class="link-tip">（点击查看监控）</text>
        </view>
        <view class="elevator-address-row">
          <text class="elevator-address-text">电梯地址： {{ elevatorDisplayAddress }}</text>
          <text
            class="calibrate-link"
            :class="{ 'calibrate-link--disabled': calibratingElevatorAddress }"
            @click="handleCalibrateElevatorAddress"
          >
            {{ calibratingElevatorAddress ? '校准中…' : '校准定位' }}
          </text>
        </view>
        <view>维保类型： {{ maintenance.maintType }}</view>
        <view>维保状态： {{ getMaintenanceType(maintenance.isMaintain) }}</view>
        <view>注册代码： {{ maintenance.registerCode ?? liftInfo.registerCode }}</view>
        <view>出厂编号： {{ maintenance.factoryCode ?? liftInfo.factoryCode }}</view>
        <view>当前位置： {{ currentPosition.address }}</view>

        <!-- 已维保且使用单位未签字：在出厂编号下方展示转发入口 -->
        <view
          v-if="showPropertySignatureForward && maintenance.isMaintain === 2"
          class="property-share-block property-share-block--standalone property-share-block--completed"
        >
          <text class="property-share-desc">使用单位尚未签字，请将本页「转发给使用单位」。</text>
          <view class="property-share-actions">
            <button
              class="btn-share-property"
              open-type="share"
              :disabled="!propertyShareSignToken"
            >
              转发给使用单位签字
            </button>
            <button class="btn-refresh-share-token" @click.stop="fetchPropertyShareTicket">
              获取/刷新分享凭证
            </button>
          </view>
          <view v-if="!propertyShareSignToken" class="property-share-hint">
            需成功获取分享凭证后，「转发给使用单位签字」按钮才可用；若失败请点上方刷新或联系后台配置接口。
          </view>
        </view>

        <!-- 	维保状态,1：待维保， 2：已维保 ：3：进行中：4：逾期签到   -->
        <view v-if="maintenance.isMaintain === 1" class="sign-in">
          <view class="sign-in-wrapper">
            <!-- 签到按钮 -->
            <button
              hover-class="button-hover"
              @click="handleSignIn"
              class="btn-sign"
              :class="{
                'btn-sign-disabled': !isDateOperable,
                'btn-sign-active': isDateOperable && signInDistance <= 50,
                'btn-sign-inactive': !isDateOperable || signInDistance > 50,
              }"
              :style="
                isDateOperable && signInDistance <= 50
                  ? 'background-color: #87cefa; color: white'
                  : 'background-color: lightgray; color: white'
              "
              :disabled="!isDateOperable"
            >
              <view class="btn-content">
                <text class="btn-text-main">
                  {{
                    isDateOperable ? (signInDistance <= 50 ? '点击签到' : '距离过远') : '非维保日'
                  }}
                </text>
                <text v-if="!isDateOperable" class="btn-text-sub">
                  {{ dayjs(maintenance.maintTime).format('YYYY-MM-DD') }}
                </text>
                <text v-else-if="signInDistance > 50" class="btn-text-sub">需在50米内</text>
                <text v-else class="btn-text-sub">✓ 可签到</text>
              </view>
            </button>
            <view v-if="!isDateOperable" class="date-warning-card">
              <view class="warning-content">
                <text class="warning-desc">
                  ⚠️维保日期为
                  {{ dayjs(maintenance.maintTime).format('YYYY-MM-DD') }}，仅限当天签到！！！
                </text>
              </view>
            </view>
          </view>

          <view style="margin-top: 80rpx">
            <wd-table border :data="faultRecordData" height="400">
              <wd-table-col align="center" width="25%" prop="elevatorName" label="电梯名称" />
              <wd-table-col align="center" width="25%" prop="faultSyn" label="故障描述" />
              <wd-table-col align="center" width="25%" prop="faultCount" label="故障次数" />
              <wd-table-col align="center" prop="pillRemark" label="操作" width="25%">
                <template #value="{ row }">
                  <wd-button type="text" @click="handleFaultDetail(row)">查看</wd-button>
                </template>
              </wd-table-col>
            </wd-table>
          </view>

          <view style="margin-top: 40rpx" v-if="aiProposalCheckList && aiProposalCheckList.length">
            <view
              class="ai-section-title"
              style="
                display: flex;
                align-items: center;
                justify-content: space-between;
                margin-bottom: 10px;
              "
            >
              <text>AI 建议检查项</text>
              <!-- 切换按钮 -->
              <button
                size="mini"
                @click="showTable = !showTable"
                style="
                  padding: 8rpx 20rpx;
                  font-size: 24rpx;
                  color: #fff;
                  background: #4a90e2;
                  border-radius: 8rpx;
                "
              >
                {{ showTable ? '卡片视图' : '表格视图' }}
              </button>
            </view>

            <!-- 表格展示 -->
            <wd-table border :data="aiProposalCheckList" height="500" v-if="showTable">
              <wd-table-col align="center" width="20%" prop="name" label="检查项" />
              <wd-table-col align="center" width="40%" prop="desc" label="检查描述" />
              <wd-table-col align="center" width="40%" prop="timesStatList" label="异常统计">
                <template #value="{ row }">
                  <view v-if="row.timesStatList?.length">
                    <view
                      v-for="(item, index) in row.timesStatList"
                      :key="index"
                      style="margin-bottom: 8rpx"
                    >
                      {{ item.viewName }}：{{ item.times }} 次
                    </view>
                  </view>
                  <view v-else>-</view>
                </template>
              </wd-table-col>
            </wd-table>

            <!-- 卡片展示 -->
            <view v-else>
              <view
                v-for="(item, index) in aiProposalCheckList"
                :key="index"
                style="
                  padding: 20rpx;
                  margin-bottom: 20rpx;
                  background: #f9f9f9;
                  border-radius: 12rpx;
                  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
                "
              >
                <view style="margin-bottom: 10rpx; font-weight: bold">{{ item.name }}</view>
                <view style="margin-bottom: 10rpx; color: #666">描述：{{ item.desc }}</view>
                <view>
                  <view v-if="item.timesStatList?.length">
                    <view
                      v-for="(stat, i) in item.timesStatList"
                      :key="i"
                      style="margin-bottom: 6rpx; font-size: 24rpx; color: #333"
                    >
                      相关预警：{{ stat.viewName }}：{{ stat.times }} 次
                    </view>
                  </view>
                  <view v-else style="color: #999">暂无异常</view>
                </view>
              </view>
            </view>
          </view>
        </view>

        <view v-if="maintenance.isMaintain === 2" class="clock-in">
          <wd-button type="success" @click="goReport()">维修单申请</wd-button>
          <maintenance-table
            :id="id"
            :showSelectColumn="false"
            :showSelectButtons="false"
            @changeState="
              () => {
                isMaintainingTableState = false
              }
            "
          ></maintenance-table>
        </view>

        <!-- 	维保状态,1：待维保， 2：已维保 ：3：进行中：4：逾期签到   -->
        <view v-if="maintenance.isMaintain === 3" class="clock-in">
          <template v-if="isMaintainingTableState === true">
            <maintenance-table
              :id="id"
              :showSelectButtons="true"
              @changeState="
                () => {
                  isMaintainingTableState = false
                }
              "
            ></maintenance-table>
          </template>
          <template v-else>
            <text>拍照打卡：</text>
            <canvas
              id="myCanvas"
              type="2d"
              :style="{
                width: '100%',
                height: 200 + 'px',
                border: '1px solid #ccc',
                position: 'fixed',
                left: '9000px',
              }"
            ></canvas>

            <wd-upload
              custom-class="camera-photo"
              ref="uploader"
              :limit="1"
              accept="media"
              :auto-upload="false"
              :source-type="['camera']"
              :size-type="['compressed']"
              :before-upload="beforeUpload"
              v-if="!hasWatermark"
            ></wd-upload>

            <view v-else style="position: relative">
              <wd-img :src="watermarkImg.path" custom-class="watermark-img"></wd-img>
              <button @click="handleClearUploadImg" class="btn-upload">X</button>
            </view>

            <text>维保签名：</text>
            <view
              class="signature-box"
              @click.stop="openSignaturePopup"
              :style="{
                width: '100%',
                height: '500rpx',
                border: isSignatureFocused ? '2px solid #4a90e2' : '2px solid #cccccc',
                borderRadius: '10rpx',
                backgroundColor: '#f5f5f5',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#999',
              }"
            >
              <template v-if="signatureImg">
                <image :src="signatureImg" class="signature-img" mode="aspectFit" />
              </template>
              <template v-else>点击此处签名</template>
              <!-- <jp-signature ref="signatureRef"></jp-signature> -->
            </view>
            <!-- <view class="signature-btn-list">
              <button class="btn-clear" @click="clear">清空</button>
              <button class="btn-reset" @click="undo">撤消</button>
              <button class="btn-save" @click="save">保存</button>
            </view> -->

            <view
              v-if="showPropertySignatureForward && maintenance.isMaintain === 3"
              class="property-share-block property-share-block--standalone"
            >
              <text class="property-share-desc">
                使用单位签字：请将本页「转发给使用单位」；对方打开链接后在本小程序内签字即可，无需登录维保账号。
              </text>
              <button
                class="btn-share-property"
                open-type="share"
                :disabled="!propertyShareSignToken"
              >
                转发给使用单位签字
              </button>
              <button class="btn-refresh-share-token" @click.stop="fetchPropertyShareTicket">
                获取/刷新分享凭证
              </button>
              <view v-if="!propertyShareSignToken" class="property-share-hint">
                需成功获取分享凭证后，「转发给使用单位签字」按钮才可用；若失败请点上方刷新或联系后台配置接口。
              </view>
            </view>
            <view v-if="propertySignatureDisplayUrl" class="property-signed-block">
              <text class="property-signed-label">使用单位签字</text>
              <image
                :src="propertySignatureDisplayUrl"
                class="signature-img property-signed-img"
                mode="aspectFit"
              />
            </view>
            <text>备注：(选填)</text>
            <textarea
              name=""
              id=""
              :value="remark"
              placeholder="请输入..."
              class="remark"
            ></textarea>
            <button class="btn-submit" @click="handleSubmit">提交</button>
          </template>
        </view>
      </view>
    </view>
  </wrapper>

  <!-- 签名弹层挂载在页面根节点，避免维保明细展开后 fixed 层错位 -->
  <view v-if="popupVisible" class="popup-mask" @touchmove.stop.prevent>
    <view class="popup-content">
      <text class="popup-title">维保签名</text>

      <JpSignature
        ref="signatureRef"
        canvasId="signCanvas"
        :width="canvasWidth"
        :height="canvasHeight"
        :lineColor="'#000'"
        :lineWidth="4"
      />

      <view class="popup-actions">
        <button @click="cancelSignature" style="width: 200rpx; height: 80rpx">取消</button>
        <button type="warn" @click="undo" style="width: 200rpx; height: 80rpx">撤消</button>
        <button type="primary" @click="confirmSignature" style="width: 200rpx; height: 80rpx">
          确认
        </button>
      </view>
    </view>
  </view>
</template>

<script lang="ts" setup>
/* components */
import wrapper from '@/layouts/wrapper.vue'
import JpSignature from '@/pages-sub/sign-in/components/jp-signature/jp-signature.vue'
import maintenanceTable from '@/pages-sub/sign-in/components/maintenance-table/maintenance-table.vue'

/* API */
import QQMapWX from './qqmap-wx-jssdk'
/* store */
import { useUserStore } from '@/store'
/* service */
import {
  getTodayMaintenance,
  postCalibrateElevatorAddress,
  postMaintenanceDetail,
  postMaintenanceSignature,
  postMaintenanceSignIn,
  postPropertyShareTicket,
} from '@/service/maintenance/maintenance'
import { IElevatorInfo, IMaintenanceBasis, IAiProposalCheckItem } from '@/service/maintenance/type'
/* utils */
import { getEnvBaseUrl, getServerOriginUrl } from '@/utils'
import { isNullOrUndefined, px2rpx, uniShowToast } from '@/utils/tools'
/* constant */
import { COLOR_SECONDARY } from '@/common/constant'
import { UploadBeforeUploadOption } from 'wot-design-uni/components/wd-upload/types'
import dayjs from 'dayjs'
import { maintenanceImgUploadApi } from '@/common/api'
import { http } from '@/utils/http'

import { ref, onMounted, computed } from 'vue'

/** 使用单位分享签字凭证（sign_token），用于生成微信分享路径 */
const propertyShareSignToken = ref('')

/** maint_one 的 signature_img_three 是否为空（未签字） */
function isEmptySignatureUrl(url?: string | null) {
  if (url == null) return true
  const s = String(url).trim()
  return !s || s === 'null' || s === 'undefined'
}

const canForwardPropertySignature = computed(() =>
  isEmptySignatureUrl(maintenance.value.signatureImgThree),
)

/** 已维保或进行中，且使用单位未签字时展示转发入口（已维保在出厂编号下，进行中在提交区） */
const showPropertySignatureForward = computed(() => {
  if (!canForwardPropertySignature.value) return false
  const state = maintenance.value.isMaintain
  return state === 2 || state === 3
})

const propertySignatureDisplayUrl = computed(() => {
  const raw = maintenance.value.signatureImgThree?.trim().replace(/\\/g, '')
  if (!raw || isEmptySignatureUrl(raw)) return ''
  if (/^https?:\/\//i.test(raw)) return raw
  const base = getServerOriginUrl().replace(/\/$/, '')
  return raw.startsWith('/') ? `${base}${raw}` : `${base}/${raw}`
})

const popupVisible = ref(false)
const showTable = ref(true)

const signatureImg = ref<string>('') // 签名图片回显路径

const canvasWidth = ref(0)
const canvasHeight = ref(0)

onMounted(() => {
  uni.getSystemInfo({
    success(res) {
      canvasWidth.value = res.windowWidth
      canvasHeight.value = res.windowHeight * 0.8
    },
  })
})

const openSignaturePopup = () => {
  uni.pageScrollTo({ scrollTop: 0, duration: 0 })
  isSignatureFocused.value = true
  popupVisible.value = true
}

const cancelSignature = () => {
  popupVisible.value = false
  isSignatureFocused.value = false
  signatureRef.value?.clear()
}

// 导航栏
function handleClickBack() {
  uni.navigateBack()
}

// 定位距离
const signInDistance = ref(999)
const aiProposalCheckList = ref<IAiProposalCheckItem[]>([])

const liftInfo = ref<Partial<IElevatorInfo>>({
  longitude: 0,
  latitude: 0,
})

/** 由 maint_one 返回的 ele.latitude / ele.longitude 经逆地理编码得到的展示地址 */
const elevatorDisplayAddress = ref('')

/** 上传当前定位校准电梯坐标进行中 */
const calibratingElevatorAddress = ref(false)

const maintenance = ref<Partial<IMaintenanceBasis>>({
  maintType: '',
  id: null,
})

const getMaintenanceType = (type: number) => {
  // 1：待维保， 2：已维保 ：3：进行中：4：逾期签到
  switch (type) {
    case 1:
      return '待维保'
    case 2:
      return '已维保'
    case 3:
      return '进行中'
    case 4:
      return '逾期签到'
    default:
      return ''
  }
}

// 签名区域聚焦状态
const isSignatureFocused = ref(false)
// 点击签名区域触发状态
const focusSignature = () => {
  isSignatureFocused.value = true
}
// 点击页面其他区域时会失去焦点
const blurSignature = () => {
  isSignatureFocused.value = false
}

// 正在维保-表格状态
const isMaintainingTableState = ref(true)

const signatureRef = ref<InstanceType<typeof JpSignature> | null>(null)
const signatureValue = ref()

const remark = ref('')

// 维保签名提交保存
// const signatureImgRes = await uploadImage(signatureValue.value)
// const propertySignatureImgRes = await uploadImage(propertySignatureValue.value)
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
        signatureValue.value = res.tempFilePath
        popupVisible.value = false
        isSignatureFocused.value = false
        console.error('signatureImg.value :>> ', signatureImg.value)
        console.log('confirmSignature :>> ', signatureValue.value)

        uniShowToast('签名保存成功')
      } else {
        uniShowToast('签名图片生成失败')
      }
    },
    fail: () => {
      uniShowToast('保存签名失败')
    },
  })
}

// 保存签名
// const signatureImgRes = await uploadImage(signatureValue.value)
// const propertySignatureImgRes = await uploadImage(propertySignatureValue.value)
const save = () => {
  return new Promise((resolve, reject) => {
    if (!signatureRef.value) {
      uniShowToast('签名组件未加载')
      return Promise.reject(new Error('签名组件未加载'))
    }

    signatureRef.value.canvasToTempFilePath({
      success: async (res) => {
        signatureValue.value = res.tempFilePath
        signatureImg.value = res.tempFilePath // <-- 回显图片设置
        resolve(res)
      },
      fail: (err) => {
        uniShowToast('保存签名失败')
        reject(err)
      },
    })
  }).finally(() => {
    isSignatureFocused.value = false // 保存后取消聚焦状态
    popupVisible.value = false // 保存后关闭弹窗
  })
}

// 清空签名
const clear = () => {
  if (signatureRef.value) {
    signatureRef.value.clear()
    isSignatureFocused.value = false // 清空后取消聚焦状态
  }
}

// 撤销签名
const undo = () => {
  if (signatureRef.value) {
    signatureRef.value.undo()
  }
}

const qqmapsdk = new QQMapWX({
  // QQMap key 从环境变量读取，避免硬编码
  key: (import.meta.env.VITE_QQMAP_KEY as string) || '',
})

/* 地理位置 */
const currentPosition = ref({
  longitude: 0,
  latitude: 0,
  address: '',
})

const getFaultList = async () => {
  const res = await http.post('/maint/get_main_project', { maint_id: id.value })
  const some = res.list.some((item) => item.pillType === 0)
  if (some) {
    isMaintainingTableState.value = true
  } else {
    isMaintainingTableState.value = false
  }
}
// 获取路由的 id
const id = ref(null)

// 定义响应式变量存储故障记录数据
const faultRecordData = ref<
  {
    elevatorName: string
    faultSyn: string
    faultCount: number
  }[]
>([])

// 获取故障记录统计
const getFaultRecord = async () => {
  if (id.value) {
    try {
      const faultList = await getTodayMaintenance({ id: id.value })
      faultRecordData.value = faultList
      console.log('故障记录统计:', faultRecordData.value)
    } catch {
      uniShowToast('获取故障记录失败', error)
    }
  }
}

function formatReverseGeocodeResult(res: {
  result?: {
    address?: string
    formatted_addresses?: { recommend?: string }
    address_component?: {
      nation?: string
      province?: string
      city?: string
      district?: string
      street?: string
      street_number?: string
    }
  }
}) {
  const r = res?.result
  if (!r) return ''
  if (typeof r.address === 'string' && r.address.trim()) return r.address.trim()
  const rec = r.formatted_addresses?.recommend
  if (typeof rec === 'string' && rec.trim()) return rec.trim()
  const ac = r.address_component
  if (ac) {
    return [ac.nation, ac.province, ac.city, ac.district, ac.street, ac.street_number]
      .filter(Boolean)
      .join('')
  }
  return ''
}

/** 经纬度逆地理编码：统一走 QQ 地图 SDK，展示文案由 formatReverseGeocodeResult 生成 */
function reverseGeocodeLocation(
  latitude: number,
  longitude: number,
  onSuccess: (displayAddress: string) => void,
  onFail?: () => void,
) {
  qqmapsdk.reverseGeocoder({
    location: { latitude, longitude },
    success(res) {
      onSuccess(formatReverseGeocodeResult(res) || '无法解析地址')
    },
    fail(err) {
      console.error('逆地理编码失败', err)
      onFail?.()
    },
  })
}

/** 根据接口 ele 中的经纬度解析电梯所在地址（与签到距离计算使用同一套坐标） */
function resolveElevatorAddressFromEle() {
  const lat = Number(liftInfo.value.latitude)
  const lng = Number(liftInfo.value.longitude)
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || (lat === 0 && lng === 0)) {
    elevatorDisplayAddress.value = '暂无有效坐标'
    return
  }
  elevatorDisplayAddress.value = '解析地址中…'
  reverseGeocodeLocation(
    lat,
    lng,
    (addr) => {
      elevatorDisplayAddress.value = addr
    },
    () => {
      elevatorDisplayAddress.value = '地址解析失败'
    },
  )
}

/** 将当前 GPS 坐标上传，更新电梯经纬度并刷新展示与签到距离 */
function handleCalibrateElevatorAddress() {
  if (calibratingElevatorAddress.value) return
  const elevatorId = Number(liftInfo.value.elevatorId)
  if (!Number.isFinite(elevatorId) || elevatorId <= 0) {
    uniShowToast('无法获取电梯ID')
    return
  }
  uni.showModal({
    title: '校准定位',
    content:
      '将把当前手机 GPS 位置同步为该电梯的坐标，并用于签到距离判断。请确认您已站在目标电梯现场后再操作。',
    confirmText: '确认校准',
    cancelText: '取消',
    success(res) {
      if (!res.confirm) return
      runCalibrateElevatorAddress(elevatorId)
    },
  })
}

function runCalibrateElevatorAddress(elevatorId: number) {
  calibratingElevatorAddress.value = true
  wx.getLocation({
    type: 'gcj02',
    isHighAccuracy: true,
    success(loc) {
      postCalibrateElevatorAddress({
        elevator_id: elevatorId,
        longitude: loc.longitude,
        latitude: loc.latitude,
      })
        .then(() => {
          liftInfo.value.longitude = loc.longitude
          liftInfo.value.latitude = loc.latitude
          currentPosition.value.longitude = loc.longitude
          currentPosition.value.latitude = loc.latitude
          resolveElevatorAddressFromEle()
          getAddress()
          calculateDistance()
          uniShowToast('定位已校准')
        })
        .catch((err: { msg?: string }) => {
          uniShowToast(typeof err?.msg === 'string' && err.msg ? err.msg : '校准失败')
        })
        .finally(() => {
          calibratingElevatorAddress.value = false
        })
    },
    fail() {
      calibratingElevatorAddress.value = false
      wx.showToast({
        title: '请开启定位权限后重试',
        icon: 'none',
      })
    },
  })
}

// 获取维保详情
/** 维保员拉取/同步物业分享用 sign_token（进行中工单可分享物业页签字） */
async function fetchPropertyShareTicket() {
  if (!canForwardPropertySignature.value) {
    uniShowToast('使用单位已签字，无需转发')
    return
  }
  const mid = maintenance.value.id
  if (!mid) {
    uniShowToast('缺少维保单信息')
    return
  }
  try {
    uni.showLoading({ title: '获取中…', mask: true })
    const d = await postPropertyShareTicket({ id: mid })
    propertyShareSignToken.value = d.signToken?.trim() || ''
    if (!propertyShareSignToken.value) uniShowToast('凭证为空')
  } catch {
    uniShowToast('获取分享凭证失败')
  } finally {
    uni.hideLoading()
  }
}

function syncPropertyShareTokenAfterDetail(basis: IMaintenanceBasis) {
  if (!isEmptySignatureUrl(basis.signatureImgThree)) {
    propertyShareSignToken.value = ''
    return
  }
  propertyShareSignToken.value = basis.propertySignToken?.trim() || ''
  if (
    (basis.isMaintain === 2 || basis.isMaintain === 3) &&
    basis.id &&
    !propertyShareSignToken.value
  ) {
    postPropertyShareTicket({ id: basis.id })
      .then((d) => {
        propertyShareSignToken.value = d.signToken?.trim() || ''
      })
      .catch(() => {})
  }
}

onShareAppMessage(() => {
  const mid = maintenance.value.id
  const t = propertyShareSignToken.value
  const name = liftInfo.value.name || ''
  if (!mid || !t) {
    return {
      title: '保养签名确认',
      path: '/pages-sub/sign-in/property-sign-share',
    }
  }
  return {
    title: `贵单位电梯已完成保养，请签名确认,电梯名称：${name || '电梯维保'}`,
    path: `/pages-sub/sign-in/property-sign-share?id=${mid}&t=${encodeURIComponent(t)}&n=${encodeURIComponent(name)}`,
  }
})

const getMaintenanceDetail = (id: number) => {
  postMaintenanceDetail({ id })
    .then((result) => {
      liftInfo.value = result.ele
      maintenance.value = result.basis
      aiProposalCheckList.value = result.aiProposalCheckList || []
      syncPropertyShareTokenAfterDetail(result.basis)
      resolveElevatorAddressFromEle()
      getSetting()
    })
    .catch((err) => {
      console.log('postMaintenanceDetail err:>> ', err)
    })
}

// 定义一个名为 getSetting 的函数，用于获取设置信息,进而获取地址
function getSetting() {
  wx.getSetting({
    success(res) {
      // 1. 用户未授权，判断是否开启手机定位
      if (!res.authSetting['scope.userLocation']) {
        wx.authorize({
          scope: 'scope.userLocation',
          // 1.1 用户同意授权
          success() {
            getLocation()
          },
          // 1.2 用户拒绝授权
          fail() {
            wx.showToast({
              title: '需要开启定位权限',
              icon: 'none',
            })
          },
        })
      } else {
        // 2. 用户已授权，直接调用wx.getLocation
        getLocation()
      }
    },
  })
}

// 获取定位
function getLocation() {
  wx.getLocation({
    type: 'gcj02',
    isHighAccuracy: true, // 开启高精度定位
    // 1. 获取定位成功
    success(res) {
      currentPosition.value.longitude = res.longitude // 经度
      currentPosition.value.latitude = res.latitude // 纬度
      console.log('维度、经度 :>> ', res.latitude, res.longitude)
      // 1.2 计算签到距离
      calculateDistance()
      // 1.3 获取街道地址
      getAddress()
    },
    fail(err) {
      if (err.errMsg.includes('auth deny') || err.errMsg.includes('auth denied')) {
        // 用户拒绝授权
        wx.showToast({
          title: '定位权限被拒绝',
          icon: 'none',
        })
      } else if (err.errMsg.includes('位置服务未开启')) {
        // 位置服务未开启
        wx.showModal({
          title: '提示',
          content: '请开启手机定位服务',
          showCancel: false,
        })
      } else {
        // 其他错误
        wx.showToast({
          title: '获取位置失败',
          icon: 'none',
        })
      }
    },
  })
}

// 计算距离
// 注：坐标系采用gcj02坐标系
// 起点坐标，格式：lat,lng;lat,lng…   from=39.071510,117.190091
// 终点坐标，格式：lat,lng;lat,lng…  to=39.071510,117.190091;
function calculateDistance() {
  const from = `${currentPosition.value.latitude},${currentPosition.value.longitude}`
  const to = `${liftInfo.value.latitude},${liftInfo.value.longitude}`

  qqmapsdk.calculateDistance({
    from,
    to,
    mode: 'straight', // 计算直线距离
    success: (res) => {
      signInDistance.value = res.result.elements[0].distance
      console.log('距离签到位置 :>> ', signInDistance.value)
    },
    fail: (err) => {
      console.error('计算距离失败', err)
    },
  })
}

// 当前定位逆地理编码（与电梯地址共用 reverseGeocodeLocation / formatReverseGeocodeResult）
function getAddress() {
  reverseGeocodeLocation(
    currentPosition.value.latitude,
    currentPosition.value.longitude,
    (addr) => {
      currentPosition.value.address = addr
      console.log('详细地址', addr)
    },
  )
}

const isToday = computed(() => {
  const maintDate = maintenance.value.maintTime
  if (!maintDate) return false
  const today = dayjs().format('YYYY-MM-DD')
  const planDate = dayjs(maintDate).format('YYYY-MM-DD')
  return planDate === today
})

const isDateOperable = computed(() => {
  const maintDate = maintenance.value.maintTime
  if (!maintDate) return false
  const today = dayjs().format('YYYY-MM-DD')
  const planDate = dayjs(maintDate).format('YYYY-MM-DD')
  return planDate === today
})

// 点击签到
function handleSignIn() {
  // ===== 日期校验 =====
  const maintDate = maintenance.value.maintTime
  if (!maintDate) {
    uni.showToast({
      title: '维保计划日期不存在',
      icon: 'none',
    })
    return
  }

  // 距离校验
  const distance = signInDistance.value
  if (distance > 50) {
    uni.showToast({
      title: '距离签到位置太远（需在50米内）',
      icon: 'none',
    })
    return
  }

  // 执行签到
  postMaintenanceSignIn({ id: maintenance.value.id, is_qan: maintenance.value.iden })
    .then((result) => {
      uni.showToast({
        title: '签到成功',
        icon: 'success',
      })
      maintenance.value.isMaintain = 3
    })
    .catch((err) => {
      console.log('postSignIn err:>> ', err)
      uni.showToast({
        title: err?.msg || '签到失败，请重试',
        icon: 'none',
      })
    })
}
const hasWatermark = ref(false)

// Canvas
const canvas = reactive({
  self: null,
  ctx: null,
})

// 水印图宽高
const watermarkImg = reactive({
  path: null,
})

// 上传图片
const uploadImg = reactive({
  self: null,
})

// 定义一个名为 takePhoto 的函数，用于拍照操作
function beforeUpload(event: UploadBeforeUploadOption) {
  uploadImg.self = event.files[0]
  console.log('event :>> ', event, uploadImg.self)
  drawCanvas()
}

const drawCanvas = () => {
  // 绘制
  const query = wx.createSelectorQuery()
  query
    .select('#myCanvas')
    .fields({ node: true, size: true }, (res) => {
      console.log('res :>> ', res)
      const canvas = res.node
      const ctx = canvas.getContext('2d')

      const img = canvas.createImage()
      img.onload = () => {
        // 图像加载完成后的回调函数
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        ctx.save()

        ctx.fillStyle = 'rgba(255, 255, 255, .5)' // 半透明白色
        ctx.fillRect(0, 110, res.width, 50)
        ctx.save()

        // 绘制时间、地点
        ctx.font = '14px Arial'
        ctx.fillStyle = 'black'

        setTimeout(() => {
          const currentTime = dayjs().format('YYYY-MM-DD HH:mm:ss')
          ctx.fillText(currentTime, 5, 125)
          ctx.save()

          const currentAddress = currentPosition.value.address
          ctx.fillText(currentAddress, 5, 140)

          ctx.restore()
          ctx.restore()
          ctx.restore()
        }, 400)

        setTimeout(() => {
          // 在绘制完成后将 Canvas 生成图片
          wx.canvasToTempFilePath({
            canvas,
            success: function (res) {
              console.log('canvasToTempFilePath', res)
              // 在这里你可以使用生成的图片，例如预览或上传
              watermarkImg.path = res.tempFilePath
            },
          })
          hasWatermark.value = true
        }, 400)
      }
      img.src = uploadImg.self.path // 设置图像路径
    })
    .exec()
}

// 删除上传图片
const handleClearUploadImg = () => {
  hasWatermark.value = false
}
function uploadImage(filePath: string) {
  const userStore = useUserStore()
  const { token } = userStore.userInfo as unknown as IUserInfo

  return new Promise((resolve, reject) => {
    wx.uploadFile({
      url: import.meta.env.VITE_SERVER_BASEURL + maintenanceImgUploadApi,
      filePath,
      name: 'image',
      header: {
        token,
      },
      success: function (res) {
        if (res.statusCode === 256) {
          resolve(res.data)
        } else {
          reject(new Error(`上传文件失败，状态码：${res.statusCode}`))
        }
      },
      fail: function (err) {
        console.error('上传文件失败', err)
        reject(err)
      },
    })
  })
}

function getImgUrl(str) {
  const regex = /"imgUrl":"(.*?)"/
  const match = str.match(regex)
  return match ? match[1] : null
}

// 上传提交信息
const handleSubmit = async () => {
  console.log('handleSubmit :>> ')
  if (isNullOrUndefined(watermarkImg.path)) {
    watermarkImg.path = null
    return uniShowToast('请上传图片')
  }
  if (isNullOrUndefined(signatureValue.value)) {
    const saveRes = (await save()) as { isEmpty: boolean }
    if (saveRes.isEmpty) {
      signatureValue.value = null
      return uniShowToast('请签名')
    }
  }

  console.log('object :>> ', watermarkImg.path, signatureValue.value)
  const watermarkImgRes = await uploadImage(watermarkImg.path)
  const signatureImgRes = await uploadImage(signatureValue.value)

  postMaintenanceSignature({
    id: maintenance.value.id,
    type: 2,
    image: getImgUrl(signatureImgRes),
    clockin_img: getImgUrl(watermarkImgRes),
    remark: remark.value,
  })
    .then((res) => {
      console.log('postMaintenanceSignature res :>> ', res)
      maintenance.value.isMaintain = 2
      if (id.value) getMaintenanceDetail(id.value)
    })
    .catch((err) => {
      console.log('postMaintenanceSignature err :>> ', err)
    })

  console.log('signatureValue :>> ', signatureValue.value)
}

// 跳转到电梯故障信息页面
const handleFaultDetail = (row) => {
  const { elevatorName, faultSyn } = row
  const url = `/pages-sub/sign-in/fault-information?id=${
    id.value
  }&elevatorName=${encodeURIComponent(elevatorName)}&faultSyn=${encodeURIComponent(faultSyn)}`
  uni.navigateTo({
    url,
  })
}

// 跳转到电梯维保单申请
const goReport = () => {
  const elevatorId = (liftInfo.value as any).elevatorId
  uni.navigateTo({
    url: `/pages-sub/lift/file/report?id=${encodeURIComponent(elevatorId)}`,
  })
}

// 跳转到电梯监控页
const goMonitor = () => {
  const elevatorId = (liftInfo.value as any).elevatorId
  if (!elevatorId) {
    uniShowToast('缺少电梯ID，无法跳转')
    return
  }
  uni.navigateTo({
    url: `/pages-sub/lift/monitor/monitor?elevatorId=${encodeURIComponent(elevatorId)}`,
  })
}

onLoad((options) => {
  id.value = +options.id
  getFaultRecord()
})

onShow(() => {
  console.log('sign-in onShow :>> ')
  // #ifdef MP-WEIXIN
  wx.showShareMenu({ withShareTicket: true, menus: ['shareAppMessage'] })
  // #endif

  // 获取维保电梯详情
  getFaultList()
  getMaintenanceDetail(+id.value)
})
</script>

<style lang="scss" scoped>
$rpx-11: px2rpx(11);
$rpx-17: px2rpx(17);
$rpx-19: px2rpx(19);

$rpx-92: px2rpx(92);

.header {
  @extend %flex-column;
  gap: $rpx-10;
  padding: 0 $rpx-24 $rpx-10;

  .header-nav {
    @extend %flex-center;
    gap: $rpx-16;
    justify-content: flex-start;
    height: $rpx-32;
    background: $color-secondary;

    .title {
      @extend %font-size-xl;
      @extend %flex-center;
      height: $rpx-28;
      color: $color-white;
    }
  }
}

.scroll-box {
  flex-grow: 1;
  overflow: hidden;
  /* 内容区域 */
  .container {
    @extend %flex-column;
    gap: $rpx-16;
    justify-content: flex-start;
    height: 100%;
    overflow: scroll;
    background: $color-white;
    border-radius: $rpx-20 $rpx-20 0 0;
    @extend %padding-base;

    .elevator-address-row {
      display: flex;
      gap: $rpx-16;
      align-items: flex-start;
      justify-content: space-between;
    }

    .elevator-address-text {
      flex: 1;
      min-width: 0;
    }

    .calibrate-link {
      flex-shrink: 0;
      font-size: 24rpx;
      color: #1e80ff;
    }

    .calibrate-link--disabled {
      color: #999;
    }

    .property-share-desc {
      font-size: 26rpx;
      line-height: 1.55;
      color: #555;
    }

    .btn-share-property {
      @extend %btn-reset;
      padding: $rpx-16;
      font-size: 30rpx;
      color: #fff;
      background: #07c160;
      border-radius: $rpx-10;
    }

    .btn-share-property[disabled] {
      color: #eee;
      background: #ccc;
    }

    .btn-refresh-share-token {
      @extend %btn-reset;
      padding: $rpx-12;
      font-size: 26rpx;
      color: #1e80ff;
      background: transparent;
      border: 1rpx solid #1e80ff;
      border-radius: $rpx-8;
    }

    .property-share-block {
      @extend %flex-column;
      gap: $rpx-16;
      padding: $rpx-16 0;

      &--standalone {
        padding: 24rpx;
        margin-top: 40rpx;
        background: #f8fafc;
        border-radius: 12rpx;
      }

      &--completed {
        .property-share-actions {
          display: flex;
          gap: 16rpx;
          align-items: stretch;
        }

        .btn-share-property,
        .btn-refresh-share-token {
          box-sizing: border-box;
          flex: 1;
          min-width: 0;
        }

        .btn-share-property {
          padding: 20rpx 12rpx;
          font-size: 26rpx;
          line-height: 1.35;
        }

        .btn-refresh-share-token {
          padding: 20rpx 12rpx;
          font-size: 24rpx;
          line-height: 1.35;
        }
      }
    }

    .property-signed-block {
      padding: 24rpx;
      margin-top: 40rpx;
      background: #f8fafc;
      border-radius: 12rpx;
    }

    .property-signed-label {
      display: block;
      margin-bottom: 16rpx;
      font-size: 28rpx;
      color: #333;
    }

    .property-signed-img {
      width: 100%;
      max-height: 420rpx;
    }

    .property-share-hint {
      font-size: 24rpx;
      line-height: 1.5;
      color: #c45656;
    }

    // 未签到
    .sign-in {
      .sign-in-wrapper {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        width: 100%;
      }

      .btn-sign {
        @extend %btn-reset;
        @extend %flex-center;
        @extend %font-size-lg;
        width: 50%;
        aspect-ratio: 1 / 1;
        margin: 0 auto;
        margin-bottom: $rpx-10;
        border-radius: 50%;
        padding: 0;

        .btn-content {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: 100%;
          height: 100%;
        }

        .btn-text-main {
          display: block;
          font-weight: 700;
          line-height: 1.3;
          text-align: center;
        }

        .btn-text-sub {
          display: block;
          line-height: 1.2;
          text-align: center;
        }

        // 非维保日状态特殊样式
        &.btn-sign-disabled {
          .btn-text-main {
            font-size: 50rpx;
            margin-bottom: 4rpx;
          }
          .btn-text-sub {
            font-size: 30rpx;
            font-weight: 500;
            margin-top: 4rpx;
            opacity: 1;
          }
        }
      }

      // 非维保日警告卡片
      .date-warning-card {
        width: 100%;
        max-width: 600rpx;
        margin-top: 24rpx;
        padding: 20rpx 28rpx;
        background: linear-gradient(135deg, #fff5f5 0%, #ffe8e8 100%);
        border-radius: 16rpx;
        border: 2rpx solid #ff6b6b;
        box-shadow: 0 4rpx 20rpx rgba(255, 107, 107, 0.2);
        animation: warningPulse 2s ease-in-out infinite;

        .warning-content {
          display: flex;
          align-items: center;
          justify-content: center;
          min-height: 60rpx;

          .warning-desc {
            font-size: 28rpx;
            font-weight: 600;
            color: #e74c3c;
            line-height: 1.6;
            text-align: center;
            letter-spacing: 1rpx;
            text-shadow: 0 1rpx 2rpx rgba(231, 76, 60, 0.1);
          }
        }
      }

      // 脉冲动画
      @keyframes warningPulse {
        0%,
        100% {
          box-shadow: 0 4rpx 20rpx rgba(255, 107, 107, 0.2);
        }
        50% {
          box-shadow: 0 4rpx 32rpx rgba(255, 107, 107, 0.4);
        }
      }

      .online {
        // background: lightgrey;
      }

      .offline {
        color: $color-white;
        background: lightgray;
      }
    }

    .clock-in {
      @extend %flex-column;
      gap: $rpx-10;
      padding-bottom: $rpx-32;

      :deep(.wd-upload) {
        --wot-upload-size: 100%;
        width: 100%;
        aspect-ratio: 3 / 2;

        .wd-upload__mask {
          background: transparent;
        }
      }

      :deep(.watermark-img) {
        width: 100%;
        aspect-ratio: 3/2;
      }

      .btn-upload {
        position: absolute;
        top: -$rpx-20;
        right: -$rpx-20;
        width: $rpx-40;
        height: $rpx-40;
        color: $color-black;
        border-radius: 50%;
        @extend %flex-center;
      }
    }
  }
}

.link-tip {
  margin-left: 8rpx;
  font-size: 24rpx;
  color: #1e80ff;
}

.signature-box {
  @extend %flex-center;
  width: 100%;
  height: 800rpx;
  aspect-ratio: 1 / 1;
  margin-top: 20rpx;
  overflow: hidden;
  background: $color-white;
  border: $rpx-1 solid $color-primary;
  border-radius: $rpx-10;

  .signature-canvas {
    width: 100%;
    height: 100%;
  }
}

.clock-in {
  .btn-camera {
    color: $color-white;
    background: $color-primary;
  }

  .signature-btn-list {
    @extend %flex-center;
    gap: $rpx-10;
    margin-top: $rpx-10;

    %signature-btn {
      flex: 1;
      height: $rpx-40;
      color: $color-white;
      border-radius: $rpx-6;
      @extend %flex-center;
      @extend %font-size-lg;
      @extend %btn-reset;
    }

    .btn-clear {
      @extend %signature-btn;
      background: red;
    }

    .btn-reset {
      @extend %signature-btn;
      background: $color-secondary;
    }

    .btn-save {
      @extend %signature-btn;
      background: $color-primary;
    }
  }

  .remark {
    width: 100%;
    padding: $rpx-10;
    border: $rpx-1 solid $color-primary;
    border-radius: $rpx-10;
  }

  .btn-submit {
    color: $color-white;
    background: $color-primary;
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
  justify-content: space-around;
  margin-top: 20rpx;
}
.signature-container {
  display: flex;
  flex: 1; // 让签名区域占据剩余空间
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border: 1px solid #ccc;
  border-radius: 10rpx;
}
.signature-img {
  width: 100%;
  height: 100%;
  object-fit: contain; // 确保图片按比例显示
}
</style>
