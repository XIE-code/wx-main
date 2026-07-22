<route lang="json5" type="page">
{
  layout: 'default',
  style: {
    navigationBarTitleText: '电梯维保申请',
  },
}
</route>

<template>
  <wrapper paddingType="top" :backgroundColor="COLOR_SECONDARY">
    <view class="navigation">
      <wd-icon name="arrow-left" @click="handleClickBack" />
      <view class="title">维保申请</view>
    </view>

    <view class="content">
      <view class="form-box">
        <view class="form-item">
          <view class="label">申请配件名称</view>
          <wd-input v-model="accessoryName" placeholder="请输入配件名称" />
        </view>

        <view class="form-item">
          <view class="label">申请原因</view>
          <view class="textarea-bordered">
            <wd-textarea v-model="applicationReason" placeholder="请填写申请原因..." />
          </view>
        </view>

        <view class="form-item">
          <view class="label">现场附图</view>
          <wd-upload
            v-model:file-list="fileList"
            :auto-upload="true"
            :action="uploadAction"
            :limit="1"
            image-mode="aspectFill"
            @change="handleChange"
          />
        </view>

        <view class="submit-btn" @click="handleSubmit">提交申请</view>
      </view>
    </view>
  </wrapper>
</template>

<script lang="ts" setup>
import { ref } from 'vue'
import wrapper from '@/layouts/wrapper.vue'
import { COLOR_SECONDARY } from '@/common/constant'
import { px2rpx } from '@/utils/tools'
import { getEnvBaseUrl } from '@/utils'
import { maintenanceImgUploadApi } from '@/common/api'
import { postLiftReport } from '@/pages-sub/service/lift/lift'
import { onLoad } from '@dcloudio/uni-app'

const id = ref<number>() // 电梯id
onLoad((options) => {
  id.value = Number(options.id)
  console.log('电梯id', id.value)
})

// 表单字段
const accessoryName = ref('')
const applicationReason = ref('')
const fileList = ref<any[]>([]) // wd-upload 选中的文件
const serverUrl = ref<string>('') // 上传成功后的单个 URL 字符串

const uploadAction = getEnvBaseUrl() + maintenanceImgUploadApi

// 选择文件时更新 fileList
function handleChange(e) {
  const { fileList: fl = [], tempFiles = [] } = e
  // 只保留第一个
  const list = fl.length ? fl : tempFiles
  if (list.length > 0) {
    fileList.value = [list[0]]
  } else {
    fileList.value = []
  }
  console.log('当前 fileList', fileList.value)
}

// 单张图片上传封装
async function uploadSingleImage(file: any): Promise<string> {
  console.log('开始上传文件', file, 'uploadAction=', uploadAction)
  return new Promise((resolve, reject) => {
    const filePath = file.tempFilePath || file.path || file.url
    if (!filePath) return reject(new Error('没有可上传的文件路径'))

    uni.uploadFile({
      url: uploadAction,
      name: 'image', // 注意这个 name 与后端约定
      filePath,
      header: { token: uni.getStorageSync('token') || '' }, // 如果后端需要 token
      success: (res) => {
        console.log('upload success raw', res)
        try {
          const parsed = JSON.parse(res.data)
          const imgUrl = parsed?.data?.imgUrl || parsed?.data || parsed
          if (imgUrl) resolve(imgUrl)
          else reject(new Error('后端返回格式不对：没有 imgUrl'))
        } catch (e) {
          reject(new Error('解析返回值失败: ' + e.message))
        }
      },
      fail: (err) => {
        console.error('upload fail', err)
        reject(err)
      },
      complete: (info) => {
        console.log('upload complete', info)
      },
    })
  })
}

// 提交申请
async function handleSubmit() {
  if (!applicationReason.value || !accessoryName.value) {
    return uni.showToast({ title: '请填写完整信息', icon: 'none' })
  }
  // 如果没有选图片，也可能只传空字符串或者报错，看后端需求
  if (fileList.value.length === 0) {
    return uni.showToast({ title: '请上传附图', icon: 'none' })
  }

  uni.showLoading({ title: '提交中...' })
  try {
    // 上传图片，取第一个
    const firstFile = fileList.value[0]
    const url = await uploadSingleImage(firstFile)
    console.log('上传成功的 URL', url)
    serverUrl.value = url

    // 提交申请接口
    const res = await postLiftReport({
      elevator_id: id.value,
      part_name: accessoryName.value,
      reason: applicationReason.value,
      part_img: serverUrl.value, // 单个字符串，不是数组
    })
    console.log('提交申请', res)

    uni.hideLoading()
    if (res) {
      uni.showToast({ title: '提交成功', icon: 'success' })
      accessoryName.value = ''
      applicationReason.value = ''
      fileList.value = []
      serverUrl.value = ''
      setTimeout(() => uni.navigateBack(), 1000)
    } else {
      uni.showToast({ title: res.msg || '提交失败', icon: 'none' })
    }
  } catch (err) {
    console.error('提交错误', err)
    uni.hideLoading()
    uni.showToast({ title: '提交失败', icon: 'none' })
  }
}

function handleClickBack() {
  uni.navigateBack()
}
</script>

<style lang="scss" scoped>
$rpx-17: px2rpx(17);
$rpx-60: px2rpx(60);
$rpx-24: px2rpx(24);
$rpx-16: px2rpx(16);
$rpx-12: px2rpx(12);
$rpx-14: px2rpx(14);
$rpx-26: px2rpx(26);
$rpx-32: px2rpx(32);
$rpx-120: px2rpx(120);

.navigation {
  display: flex;
  gap: $rpx-16;
  align-items: center;
  justify-content: flex-start;
  height: $rpx-24;
  padding: 0 $rpx-24;
  background: $color-secondary;

  .title {
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: px2rpx(18);
    line-height: $rpx-28;
    color: #fff;
  }
}

.content {
  flex-grow: 1;
  margin-top: $rpx-10;
  overflow: scroll;
  background: #f5f5f5;
  border-radius: $rpx-30;
}

.form-box {
  padding: $rpx-16;
  background: #ffffff;
  border-radius: $rpx-12;
  box-shadow: rgba(0, 0, 0, 0.05) 0px 2px 8px 0px;

  .form-item {
    margin-bottom: $rpx-16;
  }

  .label {
    margin-bottom: $rpx-8;
    font-size: px2rpx(14);
    color: #333;
  }

  .submit-btn {
    width: 100%;
    padding: $rpx-16;
    font-size: px2rpx(16);
    color: #fff;
    text-align: center;
    cursor: pointer;
    background: #07c160;
    border-radius: $rpx-8;
  }
}
.textarea-bordered {
  padding: 6rpx;
  background-color: #fff; /* 可选，让背景更明显 */
  border: 1rpx solid #dcdfe6; /* 灰色边框 */
  border-radius: 4rpx;
}
</style>
