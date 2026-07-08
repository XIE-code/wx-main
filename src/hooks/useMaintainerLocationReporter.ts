import { watch } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useUserStore } from '@/store'
import { isPropertySafetyOfficer } from '@/common/company-type'
import { reportMaintainerLocationOnce } from '@/utils/maintainer-location-report'

/** 每 2 分钟上报一次维保人员实时经纬度 */
const INTERVAL_MS = 2 * 60 * 1000

export function useMaintainerLocationReporter() {
  const userStore = useUserStore()
  let timer: ReturnType<typeof setInterval> | null = null

  const shouldReport = () => {
    const { token, userId, companyType } = userStore.userInfo
    return Boolean(token && userId && !isPropertySafetyOfficer(companyType))
  }

  const stop = () => {
    if (timer != null) {
      clearInterval(timer)
      timer = null
    }
  }

  const startInterval = () => {
    stop()
    if (!shouldReport()) return

    const { userId } = userStore.userInfo
    timer = setInterval(() => {
      reportMaintainerLocationOnce(userId).catch(() => {})
    }, INTERVAL_MS)
  }

  /** 进入小程序 / 从后台回到前台时立即上报一次 */
  onShow(() => {
    if (!shouldReport()) return
    reportMaintainerLocationOnce(userStore.userInfo.userId).catch(() => {})
  })

  watch(
    () =>
      [
        userStore.userInfo.token,
        userStore.userInfo.userId,
        userStore.userInfo.companyType,
      ] as const,
    ([token, userId], prev) => {
      if (token && userId && !isPropertySafetyOfficer(userStore.userInfo.companyType)) {
        startInterval()
        if (Array.isArray(prev) && (!prev[0] || !prev[1])) {
          reportMaintainerLocationOnce(userId).catch(() => {})
        }
      } else stop()
    },
    { immediate: true },
  )
}
