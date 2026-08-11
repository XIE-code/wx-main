<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '急修打卡',
  },
}
</route>

<template>
  <!-- 急修打卡区域 -->
  <wrapper paddingType="top" :backgroundColor="COLOR_SECONDARY" @click="blurSignature">
    <view class="header">
      <view class="header-nav">
        <wd-icon
          name="arrow-left"
          @click="handleClickBack"
          :size="px2rpx(24)"
          color="white"
        ></wd-icon>
        <view class="title">急修打卡</view>
      </view>
    </view>

    <!-- 内容区域 -->
    <view class="scroll-box">
      <view class="container">
        <view>电梯地址： {{ liftInfo.address }}</view>
        <view>电梯名称： {{ liftInfo.name }}</view>
        <view>故障描述： {{ repairInfo.faultSyn }}</view>
        <view v-if="[4, 5, 7].includes(repairInfo.repairType)">
          急修状态： {{ state === 4 ? '维修完成' : state === 5 ? '确定误报' : '未完成' }}
        </view>
        <!-- 急修状态展示 -->
        <template v-if="repairInfo.repairType === 3">
          <view class="flex-row">
            <view class="repair-state">急修状态：</view>
            <wd-radio-group checked-color="rgb(83, 157, 243)" shape="dot" v-model="state" inline>
              <wd-radio :value="4">维修完成</wd-radio>
              <wd-radio :value="5">确定误报</wd-radio>
              <wd-radio :value="7">未完成</wd-radio>
            </wd-radio-group>
          </view>
          <view class="flex-row">
            <view class="width-100">急修建议：</view>
            <wd-radio-group
              checked-color="rgb(83, 157, 243)"
              shape="dot"
              v-model="suggestion"
              inline
            >
              <wd-radio :value="1">停梯</wd-radio>
              <wd-radio :value="2">运行</wd-radio>
            </wd-radio-group>
          </view>
          <view class="flex-row">
            <view class="width-100">更换零件：</view>
            <wd-radio-group
              checked-color="rgb(83, 157, 243)"
              shape="dot"
              v-model="isReplace"
              inline
            >
              <wd-radio :value="0">未更换</wd-radio>
              <wd-radio :value="1">更换</wd-radio>
            </wd-radio-group>
          </view>
          <view>
            <text>备注：</text>
            <textarea
              name=""
              id=""
              :value="remark"
              placeholder="请输入..."
              class="remark"
            ></textarea>
          </view>
        </template>
        <!-- 签到区域 -->
        <view v-if="repairInfo.repairType === 1" class="sign-in">
          <button
            hover-class="button-hover"
            :style="
              signInDistance <= 500
                ? 'background-color: #87cefa; color: white'
                : 'background-color: lightgray; color: white'
            "
            @click="handleSignIn"
            :class="`btn-sign ${signInDistance <= 500 ? 'online' : 'offline'}`"
          >
            {{ `${signInDistance <= 500 ? '点击签到' : '距离过远'}` }}
          </button>
          <view>当前位置： {{ currentPosition.address }}</view>
        </view>
        <!-- 打卡区域 -->
        <view v-else-if="repairInfo.repairType === 3" class="clock-in">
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

          <!-- 签名区域 - 使用弹窗签名方式 -->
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
          </view>

          <button class="btn-submit" @click="handleSubmit">提交</button>
        </view>
      </view>
    </view>
  </wrapper>

  <!-- 签名弹窗 -->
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
/* 组件、API、存储、服务、工具、常量等的导入 */
/* components */
import wrapper from '@/layouts/wrapper.vue'
import JpSignature from '@/pages-sub/sign-in/components/jp-signature/jp-signature.vue'
/* API */
import QQMapWX from '../sign-in/qqmap-wx-jssdk'
/* store */
import { useUserStore } from '@/store'
/* service */
import { IElevatorInfo } from '@/service/maintenance/type'
/* utils */
import { isNullOrUndefined, px2rpx, uniShowToast } from '@/utils/tools'
/* constant */
import { COLOR_SECONDARY } from '@/common/constant'
import { UploadBeforeUploadOption } from 'wot-design-uni/components/wd-upload/types'
import dayjs from 'dayjs'
import { maintenanceImgUploadApi } from '@/common/api'
import { http } from '@/utils/http'
import { IRepairInfo } from '@/pages-sub/sign-in-forewarning/sign-in-forewarning'

// 导航栏返回按钮点击事件
function handleClickBack() {
  uni.navigateBack()
}

// 急修信息相关数据
const id = ref(null)
const state = ref(4)
const suggestion = ref(2)
const isReplace = ref(1)
const remark = ref('')

// 地图服务初始化
const qqmapsdk = new QQMapWX({
  key: (import.meta.env.VITE_QQMAP_KEY as string) || '',
})

// 电梯信息和维修信息
const repairInfo = ref<IRepairInfo>({
  repairType: 0,
  faultSyn: '',
})
const liftInfo = ref<Partial<IElevatorInfo>>({
  longitude: 0,
  latitude: 0,
})

// 签名弹窗相关
const popupVisible = ref(false)
const canvasWidth = ref(0)
const canvasHeight = ref(0)

// 签名区域聚焦状态
const isSignatureFocused = ref(false)

// 签名回显图片
const signatureImg = ref<string>('')

// 获取屏幕尺寸用于弹窗签名
onMounted(() => {
  uni.getSystemInfo({
    success(res) {
      canvasWidth.value = res.windowWidth
      canvasHeight.value = res.windowHeight * 0.8
    },
  })
})

// 点击签名区域打开弹窗
const openSignaturePopup = () => {
  uni.pageScrollTo({ scrollTop: 0, duration: 0 })
  isSignatureFocused.value = true
  popupVisible.value = true
}

// 取消签名
const cancelSignature = () => {
  popupVisible.value = false
  isSignatureFocused.value = false
  signatureRef.value?.clear()
}

// 点击页面其他区域时失去焦点
const blurSignature = () => {
  isSignatureFocused.value = false
}

// 签名组件引用
const signatureRef = ref<InstanceType<typeof JpSignature> | null>(null)
const signatureValue = ref()

// 确认签名（弹窗中确认）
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

// 撤销签名（弹窗中撤销）
const undo = () => {
  if (signatureRef.value) {
    signatureRef.value.undo()
  }
}

// 保存签名（用于 handleSubmit 中获取签名）
const save = () => {
  return new Promise((resolve, reject) => {
    if (!signatureRef.value) {
      uniShowToast('请先签名')
      reject(new Error('请先签名'))
      return
    }
    signatureRef.value.canvasToTempFilePath({
      success: (res) => {
        signatureValue.value = res.tempFilePath
        resolve(res)
      },
      fail: (err) => {
        reject(err)
      },
    })
  })
}

// 获取电梯维修状态
const getMaintenanceType = (type: number) => {
  const stateList = [
    '待审核',
    '待接警',
    '待处理',
    '到达现场处理中',
    '维修完成',
    '误报确认',
    '自动修复',
  ]
  return stateList[type]
}

/* 地理位置 */
const currentPosition = ref({
  longitude: 0,
  latitude: 0,
  address: '',
})

// 定位距离
const signInDistance = ref(999)

// 获取急修详情
const getForeWarningDetail = (id: number) => {
  http.post('/maint/fault_one', { id }).then((res) => {
    repairInfo.value = res.repair
    liftInfo.value = res.ele
    getSetting()
  })
}

// 获取设置信息，进而获取地址
function getSetting() {
  wx.getSetting({
    success(res) {
      if (!res.authSetting['scope.userLocation']) {
        wx.authorize({
          scope: 'scope.userLocation',
          success() {
            getLocation()
          },
          fail() {
            wx.showToast({
              title: '需要开启定位权限',
              icon: 'none',
            })
          },
        })
      } else {
        getLocation()
      }
    },
  })
}

// 获取用户定位当前位置
function getLocation() {
  wx.getLocation({
    type: 'gcj02',
    isHighAccuracy: true,
    success(res) {
      currentPosition.value.longitude = res.longitude
      currentPosition.value.latitude = res.latitude
      calculateDistance()
      getAddress()
    },
    fail(err) {
      if (err.errMsg.includes('auth deny') || err.errMsg.includes('auth denied')) {
        wx.showToast({
          title: '定位权限被拒绝',
          icon: 'none',
        })
      } else if (err.errMsg.includes('位置服务未开启')) {
        wx.showModal({
          title: '提示',
          content: '请开启手机定位服务',
          showCancel: false,
        })
      } else {
        wx.showToast({
          title: '获取位置失败',
          icon: 'none',
        })
      }
    },
  })
}

// 计算距离
function calculateDistance() {
  const from = `${currentPosition.value.latitude},${currentPosition.value.longitude}`
  const to = `${liftInfo.value.latitude},${liftInfo.value.longitude}`

  qqmapsdk.calculateDistance({
    from,
    to,
    mode: 'straight',
    success: (res) => {
      signInDistance.value = res.result.elements[0].distance
    },
    fail: (err) => {
      console.error('计算距离失败', err)
    },
  })
}

// 逆地理编码获取地址
function getAddress() {
  qqmapsdk.reverseGeocoder({
    location: {
      latitude: currentPosition.value.latitude,
      longitude: currentPosition.value.longitude,
    },
    success(res) {
      const addressComponent = res.result.address_component
      const addressReference = res.result.address_reference
      currentPosition.value.address = `${addressComponent.nation}${addressComponent.province}${addressComponent.city}${addressComponent.district}${addressReference.town.title}${addressReference.landmark_l2.title}`
    },
    fail(err) {
      console.error('获取地址失败', err)
    },
  })
}

// 签到时间记录
const signInTime = ref<number | null>(null)

// 点击签到按钮
function handleSignIn() {
  const distance = signInDistance.value
  if (distance > 500) {
    uni.showToast({
      title: '距离签到位置太远',
      icon: 'none',
    })
    return
  }
  signInTime.value = Date.now()
  setPostMaintenanceSignIn()
}

// 提交签到信息
const setPostMaintenanceSignIn = () => {
  http
    .post('/maint/fault_submit', { id: id.value, type: 3, content: '' })
    .then(() => {
      uni.showToast({
        title: '签到成功',
        icon: 'none',
      })
      repairInfo.value.repairType = 3
      getSetting()
    })
    .catch((err) => {
      console.log('postSignIn err:>> ', err)
    })
}

// 拍照相关
const hasWatermark = ref(false)
const canvas = reactive({
  self: null,
  ctx: null,
})

const watermarkImg = reactive({
  path: null,
})

const uploadImg = reactive({
  self: null,
})

function beforeUpload(event: UploadBeforeUploadOption) {
  uploadImg.self = event.files[0]
  drawCanvas()
}

// 绘制水印
const drawCanvas = () => {
  const query = wx.createSelectorQuery()
  query
    .select('#myCanvas')
    .fields({ node: true, size: true }, (res) => {
      const canvas = res.node
      const ctx = canvas.getContext('2d')

      const img = canvas.createImage()
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        ctx.save()

        ctx.fillStyle = 'rgba(255, 255, 255, .5)'
        ctx.fillRect(0, 110, res.width, 50)
        ctx.save()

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
          wx.canvasToTempFilePath({
            canvas,
            success: function (res) {
              watermarkImg.path = res.tempFilePath
            },
          })
          hasWatermark.value = true
        }, 400)
      }
      img.src = uploadImg.self.path
    })
    .exec()
}

// 删除上传图片
const handleClearUploadImg = () => {
  hasWatermark.value = false
}

// 上传图片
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

// 提取图片URL
function getImgUrl(str) {
  const regex = /"imgUrl":"(.*?)"/
  const match = str.match(regex)
  return match ? match[1] : null
}

// 上传提交信息
const handleSubmit = async () => {
  if (state.value === 7 && remark.value === '') {
    return uniShowToast('急修未完成，请填写备注')
  }

  if (isNullOrUndefined(watermarkImg.path)) {
    watermarkImg.path = null
    return uniShowToast('请上传图片')
  }

  if (signInDistance.value > 500) {
    return uniShowToast('距离签到位置太远')
  }

  // const elapsedMinutes = (Date.now() - signInTime.value) / (1000 * 60)
  // if (elapsedMinutes < 20) {
  //   const remainingTime = Math.ceil(20 - elapsedMinutes)
  //   return uniShowToast(`签到后未满 20 分钟，还需 ${remainingTime} 分钟才能提交`)
  // }

  // 如果签名图片为空，则尝试保存
  if (isNullOrUndefined(signatureValue.value)) {
    const saveRes = (await save()) as { isEmpty: boolean }
    if (saveRes.isEmpty) {
      signatureValue.value = null
      return uniShowToast('请签名')
    }
  }

  const watermarkImgRes = await uploadImage(watermarkImg.path)
  const signatureImgRes = await uploadImage(signatureValue.value)
  http
    .post('/maint/fault_submit', {
      id: id.value,
      type: state.value,
      image: getImgUrl(signatureImgRes),
      clockin_img: getImgUrl(watermarkImgRes),
      suggestion: suggestion.value,
      is_replace: isReplace.value,
      remark: remark.value,
      content: remark.value,
    })
    .then((res) => {
      repairInfo.value.repairType = state.value
    })
    .catch((err) => {
      console.log('fault_submit err :>> ', err)
    })
}

onLoad((options) => {
  id.value = +options.id
})

onShow(() => {
  getForeWarningDetail(+id.value)
})
</script>

<style lang="scss" scoped>
$rpx-11: px2rpx(11);
$rpx-17: px2rpx(17);
$rpx-120: px2rpx(120);
$rpx-100: px2rpx(100);
$rpx-45: px2rpx(45);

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
  .container {
    @extend %flex-column;
    gap: $rpx-16;
    justify-content: flex-start;
    height: 100%;
    overflow: scroll;
    background: $color-white;
    border-radius: $rpx-20 $rpx-20 0 0;
    @extend %padding-base;

    :deep(.wd-radio) {
      .check-radio {
        background-color: $color-primary;
        border-color: $color-primary;
      }
    }
    .flex-row {
      display: flex;
      align-items: flex-start;
      justify-content: flex-start;
      .repair-state {
        @extend %flex-center;
        flex-shrink: 0;
        justify-content: flex-start;
        width: $rpx-100;
      }
      .state-group {
        flex-grow: 1;
      }
    }

    .width-100 {
      width: $rpx-100;
    }

    .sign-in {
      .btn-sign {
        @extend %btn-reset;
        @extend %flex-center;
        @extend %font-size-lg;
        width: 50%;
        aspect-ratio: 1 / 1;
        margin: 0 auto;
        margin-bottom: $rpx-10;
        border-radius: 50%;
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

      .signature-box {
        @extend %flex-center;
        width: 100%;
        height: 500rpx;
        overflow: hidden;
        background: #f5f5f5;
        border: 2px solid #cccccc;
        border-radius: 10rpx;
        cursor: pointer;
        transition: border-color 0.3s ease;

        .signature-img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }
      }

      .btn-submit {
        color: $color-white;
        background: $color-primary;
      }
    }

    .remark {
      width: 100%;
      padding: $rpx-10;
      margin-top: $rpx-10;
      border: $rpx-1 solid $color-primary;
      border-radius: $rpx-10;
    }
  }
}

/* 签名弹窗样式 */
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
</style>
