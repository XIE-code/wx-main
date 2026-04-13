import { watch } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '@/store'
import { reportMaintainerLocationOnce } from '@/utils/maintainer-location-report'

/** 每 15 分钟上报一次维保人员实时经纬度 */
const INTERVAL_MS = 15 * 60 * 1000

export function useMaintainerLocationReporter() {
  const userStore = useUserStore()
  let timer: ReturnType<typeof setInterval> | null = null

  const stop = () => {
    if (timer != null) {
      clearInterval(timer)
      timer = null
    }
  }

  const startInterval = () => {
    stop()
    const { token, userId } = userStore.userInfo
    if (!token || !userId) return

    timer = setInterval(() => {
      reportMaintainerLocationOnce(userId).catch(() => {})
    }, INTERVAL_MS)
  }

  /** 进入小程序 / 从后台回到前台时立即上报一次 */
  onShow(() => {
    const { token, userId } = userStore.userInfo
    if (token && userId) {
      reportMaintainerLocationOnce(userId).catch(() => {})
    }
  })

  watch(
    () => [userStore.userInfo.token, userStore.userInfo.userId] as const,
    ([token, userId], prev) => {
      if (token && userId) {
        startInterval()
        // 冷启动由 onShow 上报；此处仅处理会话中途登录
        if (Array.isArray(prev) && (!prev[0] || !prev[1])) {
          reportMaintainerLocationOnce(userId).catch(() => {})
        }
      } else stop()
    },
    { immediate: true },
  )
}
