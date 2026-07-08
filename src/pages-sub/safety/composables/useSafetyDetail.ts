import { ref } from 'vue'
import { useUserStore } from '@/store'
import { maintenanceImgUploadApi } from '@/common/api'
import { getEnvBaseUrl } from '@/utils'
import type { ISafetyDetailResponse, ISafetySubmitParams } from '@/service/safety/type'

type DetailFetcher = (params: { id: number }) => Promise<ISafetyDetailResponse>
type SubmitFn = (params: ISafetySubmitParams) => Promise<unknown>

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
        try {
          const data = JSON.parse(res.data as string)
          if (data.code === '1') {
            const imgUrl =
              typeof data.data === 'string'
                ? data.data.match(/"imgUrl":"(.*?)"/)?.[1] || data.data
                : data.data?.imgUrl || data.data?.url || ''
            resolve(imgUrl)
          } else {
            reject(new Error(data.msg || '上传失败'))
          }
        } catch (e) {
          reject(e)
        }
      },
      fail: reject,
    })
  })
}

export function useSafetyDetail(fetchDetail: DetailFetcher, submitDetail: SubmitFn) {
  const id = ref(0)
  const detail = ref<ISafetyDetailResponse | null>(null)
  const remark = ref('')
  const checkItems = ref<{ name: string; desc?: string; result: string; remark: string }[]>([])
  const signatureImg = ref('')
  const submitting = ref(false)
  const loading = ref(false)

  const loadDetail = async () => {
    if (!id.value) return
    loading.value = true
    try {
      const res = await fetchDetail({ id: id.value })
      detail.value = res
      remark.value = res.remark || ''
      signatureImg.value = res.signatureImg || ''
      checkItems.value = (res.checkItems || []).map((item) => ({
        name: item.name,
        desc: item.desc,
        result: item.result || '',
        remark: item.remark || '',
      }))
    } catch {
      uni.showToast({ title: '加载详情失败', icon: 'none' })
    } finally {
      loading.value = false
    }
  }

  const handleSubmit = async (getSignaturePath: () => Promise<string>) => {
    if (detail.value?.status === 1) {
      uni.showToast({ title: '该工单已完成', icon: 'none' })
      return
    }
    submitting.value = true
    try {
      let sigUrl = signatureImg.value
      if (!sigUrl) {
        const tempPath = await getSignaturePath()
        sigUrl = await uploadImage(tempPath)
      }
      await submitDetail({
        id: id.value,
        checkItems: checkItems.value,
        remark: remark.value,
        signatureImg: sigUrl,
      })
      uni.showToast({ title: '提交成功', icon: 'success' })
      setTimeout(() => uni.navigateBack(), 1500)
    } catch {
      uni.showToast({ title: '提交失败', icon: 'none' })
    } finally {
      submitting.value = false
    }
  }

  return {
    id,
    detail,
    remark,
    checkItems,
    signatureImg,
    submitting,
    loading,
    loadDetail,
    handleSubmit,
  }
}
